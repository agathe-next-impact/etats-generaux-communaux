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

/** Lien du bouton principal : la page Contact, en attendant un formulaire dédié aux ACC. */
const ORGANISER_ACC_HREF = "/contact"
const NOTRE_AMBITION_HREF = "/les-egc"

/**
 * Premier écran de l'accueil : la démarche (titre unique de la page, chapeau, deux boutons)
 * et, à côté, le carrousel « Les EGC en vidéos ».
 */
export function HomeIntro({ hero, videosSection, videos }: HomeIntroProps) {
  const title = hero?.titre || "Faire commune pour refaire République"

  return (
    <section className="bg-white" aria-labelledby="hero-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 items-stretch">
          {/* Présentation de la démarche */}
          <div className="lg:col-span-3 flex flex-col justify-center rounded-2xl bg-[#F6F6F1] border border-border px-6 py-8 md:px-10 md:py-10">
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
                href={ORGANISER_ACC_HREF}
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-[#DE3224] px-6 py-3 text-base font-bold uppercase text-white shadow-sm hover:bg-[#c92c20] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
              >
                Organiser une Assemblée citoyenne communale
                <ArrowRight className="h-4 w-4 shrink-0 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </Link>
              <Link
                href={NOTRE_AMBITION_HREF}
                className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-foreground bg-white px-6 py-3 text-base font-bold uppercase whitespace-nowrap text-foreground hover:bg-foreground hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E73628] focus-visible:ring-offset-2"
              >
                Notre ambition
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
