import { cookies, draftMode } from "next/headers"

/**
 * Prévisualisation des contenus WordPress non publiés.
 *
 * /api/preview active le mode brouillon de Next.js et note le contenu prévisualisé dans le
 * cookie PREVIEW_COOKIE (« type:id »). Les fonctions de lib/wordpress.ts appellent ensuite
 * getPreviewContent() : si le contenu demandé est celui qu'on prévisualise, elles renvoient
 * la version non publiée fournie par l'extension WordPress « EGC – Prévisualisation ».
 */

export const PREVIEW_COOKIE = "egc_preview"

export interface PreviewTarget {
  type: string
  id: number
}

export interface PreviewContent {
  id: number
  type: string
  status: string
  slug: string
  date: string
  modified: string
  title: { rendered: string }
  content: { rendered: string }
  excerpt: { rendered: string }
  featured_media: number
  acf: Record<string, unknown>
  _embedded: Record<string, unknown>
}

const WP_JSON_URL = (process.env.NEXT_PUBLIC_WORDPRESS_API_URL || "https://admin.lesetatsgenerauxcommunaux.org/wp-json/wp/v2").replace(
  /\/wp\/v2\/?$/,
  "",
)

export function parsePreviewTarget(value?: string | null): PreviewTarget | null {
  const match = value?.match(/^([a-z0-9_-]{1,40}):(\d{1,10})$/)
  return match ? { type: match[1], id: Number(match[2]) } : null
}

/**
 * Contenu prévisualisé, ou null hors prévisualisation.
 * draftMode() ne rend pas la page dynamique ; cookies() n'est lu qu'en mode brouillon.
 */
export async function getPreviewTarget(): Promise<PreviewTarget | null> {
  try {
    const draft = await draftMode()
    if (!draft.isEnabled) return null
    const store = await cookies()
    return parsePreviewTarget(store.get(PREVIEW_COOKIE)?.value)
  } catch {
    // Appel hors requête (génération statique, sitemap…)
    return null
  }
}

/** Version non publiée d'un contenu, lue sans cache. */
export async function fetchPreviewContent(id: number): Promise<PreviewContent | null> {
  const secret = process.env.WP_PREVIEW_SECRET
  if (!secret) return null
  try {
    const response = await fetch(`${WP_JSON_URL}/egc/v1/preview/${id}`, {
      headers: { Accept: "application/json", "X-Preview-Secret": secret },
      cache: "no-store",
    })
    if (!response.ok) {
      console.error(`[preview] Contenu ${id} indisponible : ${response.status}`)
      return null
    }
    return (await response.json()) as PreviewContent
  } catch (error) {
    console.error("[preview] Erreur de lecture :", error)
    return null
  }
}

/**
 * Si l'on prévisualise un contenu du type donné qui correspond (identifiant ou slug),
 * renvoie sa version non publiée ; sinon null.
 */
export async function getPreviewContent(
  types: string | string[],
  match?: { id?: number | string; slug?: string },
): Promise<PreviewContent | null> {
  const target = await getPreviewTarget()
  if (!target) return null
  const accepted = Array.isArray(types) ? types : [types]
  if (!accepted.includes(target.type)) return null

  const content = await fetchPreviewContent(target.id)
  if (!content) return null
  if (!match) return content
  const sameId = match.id !== undefined && String(match.id) === String(target.id)
  const sameSlug = match.slug !== undefined && decodeURIComponent(match.slug) === content.slug
  return sameId || sameSlug ? content : null
}

/** Adresse publique d'un contenu prévisualisé. */
export function previewPath(type: string, content: { id: number; slug: string }): string {
  switch (type) {
    case "page":
      if (content.slug === "accueil") return "/"
      if (content.slug === "actualites") return "/blog"
      return `/${content.slug}`
    case "post":
      return `/blog/${content.slug}`
    case "ressource":
      return `/ressources/${content.id}`
    case "evenement":
      return `/evenements/${content.slug}`
    case "groupe-locaux":
      return "/groupes-locaux"
    default:
      return "/"
  }
}
