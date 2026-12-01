"use client"

import { useState } from "react"
import Image from "next/image"
import { Play } from "lucide-react"
import { YouTubeFacade } from "@/components/youtube-facade"
import type { YouTubeVideo } from "@/lib/embeds"

interface YouTubeGalleryProps {
  videos: YouTubeVideo[]
  /** Classe du conteneur (hauteur imposée par le parent sur desktop) */
  className?: string
}

/**
 * Lecteur principal + colonne de vignettes à droite (en dessous sur mobile) : la grande vidéo est une façade (rien n'est chargé depuis
 * YouTube avant le clic) ; un clic sur une vignette remplace la vidéo et lance la lecture.
 */
export function YouTubeGallery({ videos, className = "" }: YouTubeGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [started, setStarted] = useState(false)

  if (videos.length === 0) return null
  const active = videos[activeIndex] ?? videos[0]
  const activeTitle = active.title || "Vidéo des États généraux communaux"

  return (
    <div className={`flex flex-col lg:flex-row gap-3 ${className}`}>
      <div className="relative aspect-video lg:aspect-auto lg:flex-1 lg:min-w-0 rounded-lg overflow-hidden border border-border bg-black shadow-lg">
        <YouTubeFacade
          key={active.videoId}
          videoId={active.videoId}
          title={activeTitle}
          autoStart={started}
          sizes="(min-width: 1024px) 50vw, 100vw"
          priority={activeIndex === 0}
        />
      </div>

      {videos.length > 1 && (
        // Desktop : colonne à droite, chaque vignette prend une part égale de la hauteur du lecteur
        <ul className="grid grid-cols-3 lg:grid-cols-1 lg:auto-rows-fr gap-3 lg:w-[30%] lg:shrink-0" aria-label="Autres vidéos">
          {videos.map((video, index) => {
            const isActive = index === activeIndex
            const title = video.title || `Vidéo ${index + 1}`
            return (
              <li key={video.videoId} className="min-h-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveIndex(index)
                    setStarted(true)
                  }}
                  aria-current={isActive ? "true" : undefined}
                  aria-label={`Lire la vidéo : ${title}`}
                  className={`group relative block w-full aspect-video lg:aspect-auto lg:h-full text-left rounded-md overflow-hidden border-2 transition-colors bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E73628] focus-visible:ring-offset-2 ${
                    isActive ? "border-[#E73628]" : "border-transparent hover:border-foreground/30"
                  }`}
                >
                  <Image
                    src={`https://i.ytimg.com/vi/${video.videoId}/mqdefault.jpg`}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 240px, 33vw"
                    className="object-cover"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  {!isActive && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <Play className="h-6 w-6 text-white fill-current drop-shadow group-hover:scale-110 transition-transform" aria-hidden="true" />
                    </span>
                  )}
                  <span
                    className={`absolute inset-x-0 bottom-0 p-2 text-xs leading-snug text-white line-clamp-2 ${isActive ? "font-bold" : ""}`}
                  >
                    {isActive && <span className="sr-only">En cours : </span>}
                    {title}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
