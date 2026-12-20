import type { HomePageACF } from "@/lib/wordpress"
import { toSiteLink, type SiteLink } from "@/lib/links"

/**
 * Sections de la page d'accueil, administrables depuis WordPress (champ répéteur
 * « sections_accueil », import wordpress-integration/acf-sections-accueil.json).
 */

export const HOME_SECTION_IDS = [
  "presentation",
  "ressources",
  "partenaires",
  "carte",
  "actualites",
  "evenements",
  "reseaux",
] as const

export type HomeSectionId = (typeof HOME_SECTION_IDS)[number]

/** Textes d'une section saisis dans WordPress ; vides, le composant garde ses textes par défaut. */
export interface SectionTexts {
  title?: string
  subtitle?: string
  button?: SiteLink
}

export interface HomeSection extends SectionTexts {
  id: HomeSectionId
}

function isSectionId(value: unknown): value is HomeSectionId {
  return typeof value === "string" && (HOME_SECTION_IDS as readonly string[]).includes(value)
}

/**
 * Sections à afficher, dans l'ordre choisi. Une section absente de la liste s'affiche à la fin
 * (ordre par défaut), une section décochée est masquée ; liste vide → ordre par défaut.
 */
export function resolveHomeSections(rows: HomePageACF["sections_accueil"]): HomeSection[] {
  const list = Array.isArray(rows) ? rows : []
  const seen = new Set<HomeSectionId>()
  const sections: HomeSection[] = []

  for (const row of list) {
    if (!row || !isSectionId(row.section) || seen.has(row.section)) continue
    seen.add(row.section)
    // true_false ACF : true / 1 / "1" ; une case jamais enregistrée (null) vaut « afficher »
    const visible = row.afficher === undefined || row.afficher === null || row.afficher === true || row.afficher === 1 || row.afficher === "1"
    if (!visible) continue
    sections.push({
      id: row.section,
      title: row.titre?.trim() || undefined,
      subtitle: row.sous_titre?.trim() || undefined,
      button: toSiteLink(row.bouton),
    })
  }

  for (const id of HOME_SECTION_IDS) {
    if (!seen.has(id)) sections.push({ id })
  }
  return sections
}
