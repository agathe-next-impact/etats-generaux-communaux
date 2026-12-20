"use client"

import { useEffect, useRef, useState } from "react"
import type { WordPressLocalGroup } from "@/lib/wordpress"
import { getGoogleMapsApiKey } from "@/app/actions/maps"
import { escapeHtml, validateUrl } from "@/lib/sanitize"

interface GoogleMapProps {
  groups: WordPressLocalGroup[]
}

declare global {
  interface Window {
    google: any
    initMap: () => void
  }
}

const MAPS_CONSENT_KEY = "egc-maps-consent"

/**
 * Google Maps dépose des cookies et transmet des données à Google : la carte
 * ne se charge qu'après un clic de l'internaute (choix mémorisé sur l'appareil).
 * Une fois autorisée, l'API (~150 Ko de JS) n'est chargée que lorsque la carte
 * approche de l'écran.
 */
export function GoogleMap({ groups }: GoogleMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [allowed, setAllowed] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    try {
      if (window.localStorage.getItem(MAPS_CONSENT_KEY) === "1") setAllowed(true)
    } catch {
      // stockage indisponible : on attend le clic
    }
  }, [])

  useEffect(() => {
    const node = containerRef.current
    if (!allowed || !node) return
    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: "300px" },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [allowed])

  const allow = () => {
    try {
      window.localStorage.setItem(MAPS_CONSENT_KEY, "1")
    } catch {
      // le choix vaut pour la page en cours
    }
    setAllowed(true)
    setIsVisible(true)
  }

  return (
    // Le conteneur garde toujours la taille de son parent : rien ne bouge
    // entre l'espace réservé, le chargement et la carte (pas de décalage CLS).
    <div ref={containerRef} className="relative h-full w-full">
      {allowed && isVisible ? (
        <GoogleMapInner groups={groups} />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[#F6F6F1] rounded-lg p-6">
          <div className="max-w-sm text-center space-y-4">
            <p className="font-bold text-foreground">
              Carte {groups.length > 1 ? `des ${groups.length} groupes locaux` : "du groupe local"}
            </p>
            {!allowed && (
              <>
                <p className="text-sm text-muted-foreground">
                  La carte est fournie par Google Maps, qui dépose des cookies et reçoit des données de
                  navigation. Elle ne s&apos;affiche qu&apos;avec votre accord.
                </p>
                <button
                  type="button"
                  onClick={allow}
                  className="rounded-md border-2 border-gray-900 bg-gray-900 px-4 py-2 text-sm font-bold text-white hover:bg-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E73628]"
                >
                  Afficher la carte
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function GoogleMapInner({ groups }: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mapInstance, setMapInstance] = useState<any>(null)
  const mapInitializedRef = useRef(false)

  useEffect(() => {
    let isMounted = true
    let scriptAdded = false

    const loadAndInitialize = async () => {
      try {
        // Step 1: Fetch API key
        const apiKey = await getGoogleMapsApiKey()

        if (!isMounted) return

        if (!apiKey) {
          setError("Clé API Google Maps non configurée")
          return
        }


        // Step 2: Check if Google Maps is already loaded
        if (typeof window !== "undefined" && window.google?.maps?.Map) {
          setIsLoaded(true)
          return
        }

        // Step 3: Load Google Maps script
        const existingScript = document.querySelector('script[src*="maps.googleapis.com"]')

        if (existingScript) {
          // Wait for existing script to load
          await new Promise<void>((resolve) => {
            const checkLoaded = () => {
              if (window.google?.maps?.Map) {
                resolve()
              } else {
                setTimeout(checkLoaded, 100)
              }
            }
            checkLoaded()
          })
        } else {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script")
            script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&loading=async`
            script.async = true
            script.defer = true

            script.onload = () => {
              scriptAdded = true
              const checkApiReady = () => {
                if (window.google?.maps?.Map) {
                  resolve()
                } else {
                  setTimeout(checkApiReady, 50)
                }
              }
              checkApiReady()
            }

            script.onerror = () => {
              console.error("[v0] Failed to load Google Maps script")
              reject(new Error("Failed to load Google Maps script"))
            }

            document.head.appendChild(script)
          })
        }

        if (!isMounted) return

        setIsLoaded(true)
      } catch (err) {
        console.error("[v0] Error loading Google Maps:", err)
        if (isMounted) {
          setError("Erreur lors du chargement de Google Maps")
        }
      }
    }

    loadAndInitialize()

    return () => {
      isMounted = false
    }
  }, []) // Only run once on mount

  useEffect(() => {
    if (!isLoaded || error || groups.length === 0 || mapInitializedRef.current) {
      return
    }


    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      initializeMap()
    }, 100)

    return () => clearTimeout(timer)
  }, [isLoaded, error, groups])

  const initializeMap = () => {
    if (mapInitializedRef.current) {
      return
    }

    if (!mapRef.current) {
      console.error("[v0] Map container ref is null")
      return
    }

    if (!window.google?.maps?.Map) {
      console.error("[v0] Google Maps API not available")
      return
    }

    if (mapRef.current.offsetWidth === 0 || mapRef.current.offsetHeight === 0) {
      console.error("[v0] Map container has no dimensions, retrying...")
      setTimeout(() => {
        initializeMap()
      }, 100)
      return
    }

    mapInitializedRef.current = true

    try {
      const map = new window.google.maps.Map(mapRef.current, {
        zoom: 6,
        center: { lat: 46.603354, lng: 1.888334 },
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }],
          },
        ],
      })

      setMapInstance(map)

      let markersAdded = 0
      groups.forEach((group, index) => {
        if (group.acf?.localisation?.lat && group.acf?.localisation?.lng) {

          const marker = new window.google.maps.Marker({
            position: {
              lat: Number(group.acf.localisation.lat),
              lng: Number(group.acf.localisation.lng),
            },
            map: map,
            title: group.acf?.nom_de_groupe || group.title.rendered,
            icon: {
              url:
                "data:image/svg+xml;charset=UTF-8," +
                encodeURIComponent(`
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="16" cy="16" r="12" fill="#3b82f6" stroke="white" strokeWidth="2"/>
                  <circle cx="16" cy="16" r="4" fill="white"/>
                </svg>
              `),
              scaledSize: new window.google.maps.Size(32, 32),
              anchor: new window.google.maps.Point(16, 16),
            },
          })

          markersAdded++

          const infoWindow = new window.google.maps.InfoWindow({
            content: buildInfoWindowContent(group),
          })

          marker.addListener("click", () => {
            infoWindow.open(map, marker)
          })
        }
      })


      if (markersAdded > 0) {
        const bounds = new window.google.maps.LatLngBounds()
        groups.forEach((group) => {
          if (group.acf?.localisation?.lat && group.acf?.localisation?.lng) {
            bounds.extend({
              lat: Number(group.acf.localisation.lat),
              lng: Number(group.acf.localisation.lng),
            })
          }
        })
        map.fitBounds(bounds)

        const listener = window.google.maps.event.addListener(map, "idle", () => {
          if (map.getZoom() > 10) map.setZoom(10)
          window.google.maps.event.removeListener(listener)
        })
      }
    } catch (error) {
      console.error("[v0] Error initializing map:", error)
      setError("Erreur lors de l'initialisation de la carte")
      mapInitializedRef.current = false
    }
  }

  if (error) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-muted rounded-lg">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <p className="text-muted-foreground font-medium">Erreur de configuration</p>
            <p className="text-sm text-muted-foreground">
              {error.includes("Clé API")
                ? "Configurez votre clé API Google Maps pour voir la carte interactive"
                : "Vérifiez les restrictions de domaine de votre clé API Google Maps"}
            </p>
          </div>
          <div className="text-xs text-muted-foreground bg-muted-foreground/10 rounded p-2">
            {groups.length} groupe{groups.length > 1 ? "s" : ""} local{groups.length > 1 ? "aux" : ""} disponible
            {groups.length > 1 ? "s" : ""}
          </div>
        </div>
      </div>
    )
  }

  if (!isLoaded) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-muted rounded-lg animate-pulse">
        <p className="text-muted-foreground">Chargement de la carte...</p>
      </div>
    )
  }

  return (
    <div className="absolute inset-0">
      <div ref={mapRef} className="h-full w-full rounded-lg" />
    </div>
  )
}

/** Contenu de l'infobulle : les champs WordPress sont échappés avant d'être injectés en HTML. */
function buildInfoWindowContent(group: WordPressLocalGroup): string {
  const acf = group.acf || ({} as WordPressLocalGroup["acf"])
  const name = escapeHtml(acf?.nom_de_groupe || decodeEntities(group.title.rendered))
  const description = escapeHtml(acf?.descriptif || "Description du groupe local")
  const address = escapeHtml(acf?.localisation?.address || "Adresse non définie")
  const contact = acf?.nom_de_contact ? escapeHtml(acf.nom_de_contact) : ""
  const email = acf?.email_de_contact ? escapeHtml(acf.email_de_contact) : ""
  const website = acf?.site_web ? validateUrl(acf.site_web) : null

  return `
    <div style="padding: 12px; max-width: 300px;">
      <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: 600; color: #1f2937;">${name}</h3>
      <p style="margin: 0 0 8px 0; font-size: 14px; color: #6b7280; line-height: 1.4;">${description}</p>
      <div style="font-size: 12px; color: #9ca3af;">
        <div style="margin-bottom: 4px;">📍 ${address}</div>
        ${contact ? `<div style="margin-bottom: 4px;">👤 ${contact}</div>` : ""}
        ${email ? `<div style="margin-bottom: 4px;">✉️ <a href="mailto:${email}" style="color: #3b82f6; text-decoration: none;">${email}</a></div>` : ""}
        ${website ? `<div>🌐 <a href="${escapeHtml(website)}" target="_blank" rel="noopener noreferrer" style="color: #3b82f6; text-decoration: none;">Site web</a></div>` : ""}
      </div>
    </div>
  `
}

/** Décode les entités HTML que WordPress place dans title.rendered (&#8217;, &amp;…). */
function decodeEntities(text: string): string {
  return (text || "")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
}
