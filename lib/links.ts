/** Lien saisi dans un champ ACF « Lien ». */
export interface AcfLink {
  url?: string
  title?: string
  target?: string
}

export interface SiteLink {
  label: string
  href: string
  /** "_blank" pour un nouvel onglet */
  target?: string
}

/** Les liens vers le site public deviennent relatifs (utile en prévisualisation et sur les déploiements de test). */
export function toSiteHref(url?: string): string | undefined {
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

/** Lien ACF → lien du site, avec un libellé explicite prioritaire sur le titre du lien. */
export function toSiteLink(link?: AcfLink | null | false | "", label?: string): SiteLink | undefined {
  if (!link) return undefined
  const href = toSiteHref(link.url)
  const text = label?.trim() || link.title?.trim()
  if (!href || !text) return undefined
  return { label: text, href, target: link.target || undefined }
}

/** Attributs d'ouverture dans un nouvel onglet. */
export function linkTargetProps(link: SiteLink) {
  return link.target === "_blank" ? { target: "_blank", rel: "noopener noreferrer" } : {}
}
