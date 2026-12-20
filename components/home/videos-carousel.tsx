"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react"
import { YouTubeFacade } from "@/components/youtube-facade"
import type { YouTubeVideo } from "@/lib/embeds"

interface VideosCarouselProps {
  videos: YouTubeVideo[]
  title: string
  subtitle?: string
  allVideosHref: string
  allVideosLabel?: string
}

/**
 * Carrousel des vidéos sélectionnées dans WordPress. Pas de défilement automatique :
 * on change de vidéo avec les flèches ou les pastilles ; le lecteur YouTube ne se charge qu'au clic.
 */
export function VideosCarousel({ videos, title, subtitle, allVideosHref, allVideosLabel = "Voir toutes nos vidéos" }: VideosCarouselProps) {
  const [index, setIndex] = useState(0)
  const count = videos.length
  const active = videos[index] ?? videos[0]
  const activeTitle = active.title || `Vidéo ${index + 1}`

  const go = (delta: number) => setIndex((i) => (i + delta + count) % count)

  return (
    <section
      aria-roledescription="carrousel"
      aria-labelledby="videos-title"
      className="h-full flex flex-col rounded-2xl border border-border bg-white p-5 md:p-6 shadow-sm"
    >
      <h2 id="videos-title" className="text-xl md:text-2xl font-black uppercase text-foreground">
        {title}
      </h2>
      {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}

      <div
        className="mt-4 relative aspect-video w-full overflow-hidden rounded-lg bg-black"
        role="group"
        aria-roledescription="diapositive"
        aria-label={`${index + 1} sur ${count} : ${activeTitle}`}
      >
        <YouTubeFacade
          key={active.videoId}
          videoId={active.videoId}
          title={activeTitle}
          sizes="(min-width: 1024px) 40vw, 100vw"
          priority={index === 0}
        />
      </div>

      <p className="mt-3 font-bold text-foreground line-clamp-2 min-h-[3rem]" aria-live="polite">
        {activeTitle}
      </p>

      {count > 1 && (
        <div className="mt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-[#F6F6F1] text-foreground hover:bg-[#ebebe4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E73628]"
            aria-label="Vidéo précédente"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <ul className="flex items-center" aria-label="Choisir une vidéo">
            {videos.map((video, i) => (
              <li key={video.videoId}>
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-current={i === index ? "true" : undefined}
                  aria-label={`Vidéo ${i + 1} : ${video.title || ""}`.trim()}
                  className="flex h-6 w-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E73628]"
                >
                  <span
                    className={`block h-2.5 w-2.5 rounded-full transition-colors ${
                      i === index ? "bg-[#1a1a1a]" : "bg-[#c4c4c4]"
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => go(1)}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-[#F6F6F1] text-foreground hover:bg-[#ebebe4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E73628]"
            aria-label="Vidéo suivante"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}

      <Link
        href={allVideosHref}
        className="mt-auto pt-4 inline-flex items-center justify-center gap-1 self-center font-bold text-[#DE3224] hover:underline"
      >
        {allVideosLabel}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  )
}
