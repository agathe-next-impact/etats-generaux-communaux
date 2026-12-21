export const revalidate = 60

import Link from "next/link"
import type { Metadata } from "next"
import { ArrowUpRight } from "lucide-react"
import { decodeHtmlEntities, getHomePageData, getPageBySlug } from "@/lib/wordpress"
import { getSelectedYouTubeVideos, getYouTubeVideos, type YouTubeVideo } from "@/lib/embeds"
import { YouTubeFacade } from "@/components/youtube-facade"
import { BlockPage, getPageBlocks } from "@/components/blocks/block-page"

export const metadata: Metadata = {
  title: "Toutes nos vidéos",
  description:
    "Webinaires, témoignages et éclairages des États généraux communaux pour faire vivre la démocratie communale.",
  alternates: { canonical: "/videos" },
}

/** Le flux public de YouTube ne donne que les 15 dernières vidéos de la chaîne. */
const CHANNEL_LIMIT = 15

/** Champs ACF de la page WordPress « videos » (import wordpress-integration/acf-videotheque.json). */
interface VideothequeACF {
  introduction?: string
  videos?: Array<{ titre?: string; rubrique?: string; video?: string }> | false
  afficher_chaine?: boolean | number | string | null
}

interface VideoGroup {
  title: string
  videos: YouTubeVideo[]
}

export default async function VideosPage() {
  // Page composée de blocs dans WordPress ; sinon, ancien rendu à partir des champs historiques
  const blocks = await getPageBlocks("videos")
  if (blocks.length > 0) return <BlockPage blocks={blocks} pageTitle="Toutes nos vidéos" />

  const [page, home] = await Promise.all([getPageBySlug("videos"), getHomePageData()])
  const acf = (page?.acf || {}) as VideothequeACF
  const homeVideos = home?.acf?.section_videos

  // Vidéos de la page, regroupées par rubrique (dans l'ordre d'apparition) ; sinon la sélection de l'accueil
  const groups: VideoGroup[] = []
  const pageItems = Array.isArray(acf.videos) ? acf.videos : []
  if (pageItems.length > 0) {
    for (const item of pageItems) {
      const [video] = getSelectedYouTubeVideos([item])
      if (!video) continue
      const title = item.rubrique?.trim() || "Notre sélection"
      let group = groups.find((g) => g.title === title)
      if (!group) groups.push((group = { title, videos: [] }))
      group.videos.push(video)
    }
  } else {
    const selected = getSelectedYouTubeVideos(homeVideos?.videos)
    if (selected.length > 0) groups.push({ title: "Notre sélection", videos: selected })
  }

  // Dernières vidéos de la chaîne, sans doublon (activé par défaut)
  const showChannel = acf.afficher_chaine === undefined || acf.afficher_chaine === null || [true, 1, "1"].includes(acf.afficher_chaine)
  if (showChannel) {
    const listed = new Set(groups.flatMap((g) => g.videos.map((v) => v.videoId)))
    const channel = await getYouTubeVideos(home?.acf?.section_hero?.playlist_youtube, CHANNEL_LIMIT)
    const others = channel.filter((v) => !listed.has(v.videoId))
    if (others.length > 0) groups.push({ title: "Dernières vidéos de la chaîne", videos: others })
  }

  const title = page?.title?.rendered ? decodeHtmlEntities(page.title.rendered) : "Toutes nos vidéos"
  const introduction =
    acf.introduction?.trim() ||
    homeVideos?.["sous-titre"] ||
    "Webinaires, témoignages et éclairages pour faire vivre la démocratie communale."
  const channelUrl = homeVideos?.cta?.lien?.url

  return (
    <div className="min-h-screen pt-[150px] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-10 max-w-3xl">
          <h1 className="text-4xl md:text-5xl uppercase font-black text-foreground">{title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{introduction}</p>
        </header>

        {groups.map((group) => (
          <VideoGrid key={group.title} title={group.title} videos={group.videos} />
        ))}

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

function VideoGrid({ title, videos }: VideoGroup) {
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
