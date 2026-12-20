import Link from "next/link"
import { ArrowRight } from "lucide-react"
import type { HomePageACF } from "@/lib/wordpress"
import { VideosCarousel } from "@/components/home/videos-carousel"
import type { YouTubeVideo } from "@/lib/embeds"

interface HomeIntroProps {
  hero?: HomePageACF["section_hero"]
  videosSection?: HomePageACF["section_videos"]
  videos: YouTubeVideo[]
}

interface Cta {
  label: string
  href: string
  target?: string
}

/** Boutons affichés si les champs « CTA de gauche » / « CTA de droite » du hero sont vides dans WordPress. */
const DEFAULT_PRIMARY: Cta = { label: "Organiser une Assemblée citoyenne communale", href: "/contact" }
const DEFAULT_SECONDARY: Cta = { label: "Notre ambition", href: "/les-egc" }

/** Les liens vers le site lui-même deviennent relatifs (utile en prévisualisation). */
function toHref(url?: string): string | undefined {
  if (!url?.trim()) return undefined
  try {
    const parsed = new URL(url)
    if (/(^|\.)lesetatsgenerauxcommunaux\.org$/.test(parsed.hostname) && !parsed.hostname.startsWith("admin.")) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}` || "/"
    }
    return url
  } catch {
    return url
  }
}

function toCta(label: string | undefined, link: { url: string; target: string } | undefined, fallback: Cta): Cta {
  const href = toHref(link?.url)
  if (label?.trim() && href) return { label: label.trim(), href, target: link?.target || undefined }
  return fallback
}

function ctaProps(cta: Cta) {
  return cta.target === "_blank" ? { target: "_blank", rel: "noopener noreferrer" } : {}
}

/**
 * Premier écran de l'accueil : la démarche (titre unique de la page, chapeau, deux boutons)
 * et, à côté, le carrousel « Les EGC en vidéos ».
 */
export function HomeIntro({ hero, videosSection, videos }: HomeIntroProps) {
  const title = hero?.titre || "Faire commune pour refaire République"
  const primary = toCta(hero?.cta_de_gauche?.libelle_de_gauche, hero?.cta_de_gauche?.lien_de_gauche, DEFAULT_PRIMARY)
  const secondary = toCta(hero?.cta_de_droite?.libelle_de_droite, hero?.cta_de_droite?.lien_de_droite, DEFAULT_SECONDARY)

  return (
    <section className="bg-white" aria-labelledby="hero-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 items-stretch">
          {/* Présentation de la démarche */}
          <div className="lg:col-span-3 flex flex-col justify-center rounded-2xl bg-white border-2 border-[#F4E63C] px-6 py-8 md:px-10 md:py-10">
            <div className="border-l-[6px] border-[#F4E63C] pl-5 md:pl-6">
              <h1
                id="hero-title"
                className="text-3xl md:text-5xl uppercase leading-[1.05] text-foreground font-black"
              >
                {title}
              </h1>
              {hero?.["sous-titre"] && (
                <p className="mt-3 text-lg md:text-xl text-foreground font-semibold">{hero["sous-titre"]}</p>
              )}
            </div>

            {hero?.chapeau && (
              <p className="mt-6 text-base md:text-lg text-foreground/85 leading-relaxed max-w-2xl">{hero.chapeau}</p>
            )}

            <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Link
                href={primary.href}
                {...ctaProps(primary)}
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-[#DE3224] px-6 py-3 text-base font-bold uppercase text-white shadow-sm hover:bg-[#c92c20] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
              >
                {primary.label}
                <ArrowRight className="h-4 w-4 shrink-0 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </Link>
              <Link
                href={secondary.href}
                {...ctaProps(secondary)}
                className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-foreground bg-white px-6 py-3 text-base font-bold uppercase text-foreground hover:bg-foreground hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E73628] focus-visible:ring-offset-2"
              >
                {secondary.label}
              </Link>
            </div>
          </div>

          {/* Les EGC en vidéos */}
          {videos.length > 0 && (
            <div className="lg:col-span-2">
              <VideosCarousel
                videos={videos}
                title={videosSection?.titre || "Les EGC en vidéos"}
                subtitle={videosSection?.["sous-titre"]}
                allVideosHref="/videos"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
