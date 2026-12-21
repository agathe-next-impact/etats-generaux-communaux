import type { HomePageACF } from "@/lib/wordpress"
import { toSiteLink, type SiteLink } from "@/lib/links"

/**
 * Sections de la page d'accueil, administrables depuis WordPress sous forme de blocs
 * (contenu flexible ACF « sections_accueil », import wordpress-integration/acf-sections-accueil.json).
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
 * Sections à afficher, dans l'ordre des blocs. Un bloc supprimé ou réglé « Afficher : Non »
 * est masqué ; liste vide (jamais renseignée) → toutes les sections, ordre par défaut.
 */
export function resolveHomeSections(rows: HomePageACF["sections_accueil"]): HomeSection[] {
  const list = Array.isArray(rows) ? rows : []
  const seen = new Set<HomeSectionId>()
  const sections: HomeSection[] = []

  for (const row of list) {
    // Bloc de contenu flexible : type dans acf_fc_layout ; ancienne ligne de répéteur : champ section
    const id = row?.acf_fc_layout ?? row?.section
    if (!isSectionId(id) || seen.has(id)) continue
    seen.add(id)
    // true_false ACF : true / 1 / "1" ; une case jamais enregistrée (null) vaut « afficher »
    const visible = row.afficher === undefined || row.afficher === null || row.afficher === true || row.afficher === 1 || row.afficher === "1"
    if (!visible) continue
    sections.push({
      id,
      title: row.titre?.trim() || undefined,
      subtitle: row.sous_titre?.trim() || undefined,
      button: toSiteLink(row.bouton),
    })
  }

  if (seen.size === 0) return HOME_SECTION_IDS.map((id) => ({ id }))
  return sections
}
