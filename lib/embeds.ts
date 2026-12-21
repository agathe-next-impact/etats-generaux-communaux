/**
 * Utilitaires d'intégration (YouTube, LinkedIn) pour le hero de la page d'accueil.
 * Les valeurs viennent d'ACF et peuvent être saisies sous plusieurs formes : on normalise ici.
 */

/**
 * Extrait l'identifiant de playlist YouTube.
 * Accepte : URL contenant `list=…`, ID de playlist (PL…, UU…), ou ID de chaîne (UC…)
 * — dans ce dernier cas on renvoie la playlist « uploads » (UU…) qui liste toutes les vidéos.
 */
export function parseYouTubePlaylistId(input?: string | null): string | null {
  if (!input) return null
  const value = input.trim()

  try {
    const url = new URL(value)
    const list = url.searchParams.get("list")
    if (list) return list
    const channel = url.pathname.match(/\/channel\/(UC[\w-]{22})/)
    if (channel) return `UU${channel[1].slice(2)}`
    return null
  } catch {
    // pas une URL : ID brut
  }

  if (/^UC[\w-]{22}$/.test(value)) return `UU${value.slice(2)}`
  if (/^(PL|UU|OL|FL)[\w-]{10,}$/.test(value)) return value
  return null
}

/**
 * Extrait l'ID d'une vidéo YouTube seule (youtu.be/…, watch?v=…, /shorts/…, /embed/…, /live/…).
 */
export function parseYouTubeVideoId(input?: string | null): string | null {
  if (!input) return null
  if (/^[\w-]{11}$/.test(input.trim())) return input.trim()
  try {
    const url = new URL(input.trim())
    if (url.hostname.endsWith("youtu.be")) return url.pathname.slice(1).match(/^[\w-]{11}/)?.[0] ?? null
    const v = url.searchParams.get("v")
    if (v && /^[\w-]{11}$/.test(v)) return v
    return url.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1] ?? null
  } catch {
    return null
  }
}

export interface YouTubeVideo {
  videoId: string
  title: string
}

function decodeXml(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
}

/** Nombre maximal de vidéos d'une chaîne à afficher quand on veut « toutes » ses vidéos. */
export const ALL_VIDEOS_LIMIT = 500

/** Vidéos d'une playlist, et si la liste est complète (API) ou limitée aux 15 dernières (flux public). */
export interface PlaylistVideos {
  videos: YouTubeVideo[]
  complete: boolean
}

/**
 * Liste complète via l'extension WordPress « EGC – Vidéos YouTube » (API YouTube Data v3).
 * Active seulement si une clé API est saisie dans WordPress (Réglages > Vidéos YouTube) ;
 * la clé reste dans WordPress. null : pas de clé, extension absente ou échec.
 */
async function getPlaylistVideosFromWordPress(playlistId: string, limit: number): Promise<YouTubeVideo[] | null> {
  const base = (process.env.NEXT_PUBLIC_WORDPRESS_API_URL || "").replace(/\/wp-json\/wp\/v2\/?$/, "")
  if (!base) return null
  try {
    const params = new URLSearchParams({ playlist: playlistId, limit: String(limit) })
    const res = await fetch(`${base}/wp-json/egc/v1/youtube-playlist?${params}`, { next: { revalidate: 3600 } })
    if (!res.ok) return null
    const data = (await res.json()) as { enabled?: boolean; error?: boolean; videos?: YouTubeVideo[] }
    if (!data.enabled || data.error || !Array.isArray(data.videos) || data.videos.length === 0) return null
    return data.videos.filter((v) => /^[\w-]{11}$/.test(v.videoId)).slice(0, limit)
  } catch {
    return null
  }
}

/**
 * Flux RSS public de YouTube (15 dernières vidéos). Il répond souvent 503 par intermittence :
 * plusieurs tentatives, chacune sur une adresse distincte (Next.js ne met en cache que les réponses 200).
 */
async function getPlaylistVideosFromFeed(playlistId: string, limit: number): Promise<YouTubeVideo[]> {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const retry = attempt > 0 ? `&_essai=${attempt}` : ""
      const res = await fetch(
        `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}${retry}`,
        { next: { revalidate: 3600 } },
      )
      if (res.ok) {
        const xml = await res.text()
        return xml
          .split("<entry>")
          .slice(1)
          .map((entry) => ({
            videoId: entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1] ?? "",
            title: decodeXml(entry.match(/<title>([^<]*)<\/title>/)?.[1] ?? ""),
          }))
          .filter((v) => v.videoId)
          .slice(0, limit)
      }
    } catch {
      // nouvelle tentative
    }
    await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)))
  }
  return []
}

/** Vidéos d'une playlist (ou des uploads d'une chaîne) : liste complète si possible, sinon les 15 dernières. */
export async function getPlaylistVideosWithSource(playlistId: string, limit = 8): Promise<PlaylistVideos> {
  // L'API ne sert que si l'on demande plus que ce que donne le flux public
  if (limit > 15) {
    const videos = await getPlaylistVideosFromWordPress(playlistId, limit)
    if (videos) return { videos, complete: true }
  }
  return { videos: await getPlaylistVideosFromFeed(playlistId, limit), complete: false }
}

export async function getPlaylistVideos(playlistId: string, limit = 8): Promise<YouTubeVideo[]> {
  return (await getPlaylistVideosWithSource(playlistId, limit)).videos
}

/** Titre d'une vidéo via l'oEmbed public de YouTube (chaîne vide si indisponible). */
async function getVideoTitle(videoId: string): Promise<string> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}`,
      { next: { revalidate: 86400 } },
    )
    if (!res.ok) return ""
    const data = (await res.json()) as { title?: string }
    return data.title ?? ""
  } catch {
    return ""
  }
}

/**
 * Liste des vidéos à partir du champ ACF :
 * - playlist ou chaîne (list=…, PL…, UC…) → vidéos du flux RSS ;
 * - sinon, une ou plusieurs URL de vidéos (séparées par des retours à la ligne, espaces ou virgules).
 */
export async function getYouTubeVideos(input?: string | null, limit = 8): Promise<YouTubeVideo[]> {
  return (await getYouTubeVideosWithSource(input, limit)).videos
}

/** Comme getYouTubeVideos, en indiquant si la liste de la chaîne est complète (voir getPlaylistVideosWithSource). */
export async function getYouTubeVideosWithSource(input?: string | null, limit = 8): Promise<PlaylistVideos> {
  if (!input?.trim()) return { videos: [], complete: false }

  const playlistId = parseYouTubePlaylistId(input)
  if (playlistId) {
    const result = await getPlaylistVideosWithSource(playlistId, limit)
    if (result.videos.length > 0) return result
  }

  const ids = [
    ...new Set(
      input
        .split(/[\s,;]+/)
        .map((part) => parseYouTubeVideoId(part))
        .filter((id): id is string => Boolean(id)),
    ),
  ].slice(0, limit)

  const videos = await Promise.all(ids.map(async (videoId) => ({ videoId, title: await getVideoTitle(videoId) })))
  return { videos, complete: true }
}

/**
 * URL d'embed d'un post LinkedIn.
 * Accepte : URL d'embed, URN (urn:li:activity|share|ugcPost:…), URL /feed/update/urn:…,
 * ou URL publique de post (/posts/…-activity-1234567890-xxxx).
 */
export function parseLinkedInEmbedUrl(input?: string | null): string | null {
  if (!input) return null
  const value = input.trim()

  const urn = value.match(/urn:li:(activity|share|ugcPost):(\d+)/)
  if (urn) return `https://www.linkedin.com/embed/feed/update/urn:li:${urn[1]}:${urn[2]}`

  const activity = value.match(/activity-(\d{15,})/)
  if (activity) return `https://www.linkedin.com/embed/feed/update/urn:li:activity:${activity[1]}`

  return null
}

/**
 * Vidéos YouTube choisies dans le répéteur ACF « section_videos.videos » (HTML oEmbed ou URL),
 * dans l'ordre de saisie. Les vidéos non YouTube sont ignorées.
 */
export function getSelectedYouTubeVideos(
  items?: Array<{ titre?: string; video?: string }> | null,
): YouTubeVideo[] {
  const seen = new Set<string>()
  const videos: YouTubeVideo[] = []
  for (const item of items ?? []) {
    const raw = item?.video?.trim()
    if (!raw) continue
    const src = raw.includes("<iframe") ? raw.match(/src="([^"]+)"/)?.[1] : raw
    const videoId = parseYouTubeVideoId(src ? src.replace(/&amp;/g, "&") : null)
    if (!videoId || seen.has(videoId)) continue
    seen.add(videoId)
    const iframeTitle = raw.match(/title="([^"]*)"/)?.[1]
    videos.push({ videoId, title: item.titre?.trim() || (iframeTitle ? decodeXml(iframeTitle) : "") })
  }
  return videos
}

/** Titre de la rubrique automatique de la vidéothèque, selon que la liste de la chaîne est complète ou non. */
export function channelSectionTitle(complete: boolean): string {
  return complete ? "Toutes les vidéos de la chaîne" : "Dernières vidéos de la chaîne"
}
