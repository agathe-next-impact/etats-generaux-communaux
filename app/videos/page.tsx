export const revalidate = 3600

import Link from "next/link"
import type { Metadata } from "next"
import { ArrowUpRight } from "lucide-react"
import { getHomePageData } from "@/lib/wordpress"
import { getSelectedYouTubeVideos, getYouTubeVideos, type YouTubeVideo } from "@/lib/embeds"
import { YouTubeFacade } from "@/components/youtube-facade"

export const metadata: Metadata = {
  title: "Toutes nos vidéos",
  description:
    "Webinaires, témoignages et éclairages des États généraux communaux pour faire vivre la démocratie communale.",
  alternates: { canonical: "/videos" },
}

/** Le flux public de YouTube ne donne que les 15 dernières vidéos de la chaîne. */
const CHANNEL_LIMIT = 15

export default async function VideosPage() {
  const acf = (await getHomePageData())?.acf
  const selected = getSelectedYouTubeVideos(acf?.section_videos?.videos)
  const channel = await getYouTubeVideos(acf?.section_hero?.playlist_youtube, CHANNEL_LIMIT)

  // Sélection de l'accueil d'abord, puis les autres vidéos de la chaîne
  const selectedIds = new Set(selected.map((v) => v.videoId))
  const others = channel.filter((v) => !selectedIds.has(v.videoId))

  const channelUrl = acf?.section_videos?.cta?.lien?.url

  return (
    <div className="min-h-screen pt-[150px] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-10 max-w-3xl">
          <h1 className="text-4xl md:text-5xl uppercase font-black text-foreground">Toutes nos vidéos</h1>
          <p className="mt-3 text-lg text-muted-foreground">
            {acf?.section_videos?.["sous-titre"] ||
              "Webinaires, témoignages et éclairages pour faire vivre la démocratie communale."}
          </p>
        </header>

        {selected.length > 0 && <VideoGrid title="Notre sélection" videos={selected} />}
        {others.length > 0 && <VideoGrid title="Dernières vidéos de la chaîne" videos={others} />}

        {channelUrl && (
          <div className="mt-12 text-center">
            <Link
              href={channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-[#DE3224] px-6 py-3 text-lg font-bold uppercase text-white hover:bg-[#c92c20] transition-colors"
            >
              Notre chaîne YouTube
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">(nouvel onglet)</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function VideoGrid({ title, videos }: { title: string; videos: YouTubeVideo[] }) {
  return (
    <section className="mb-12">
      <h2 className="mb-6 text-2xl md:text-3xl uppercase font-black text-foreground">{title}</h2>
      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((video) => (
          <li key={video.videoId}>
            <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-black shadow-sm">
              <YouTubeFacade
                videoId={video.videoId}
                title={video.title || "Vidéo des États généraux communaux"}
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              />
            </div>
            {video.title && <p className="mt-3 font-bold text-foreground">{video.title}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
