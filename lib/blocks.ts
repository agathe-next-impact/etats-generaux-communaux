/**
 * Blocs de contenu réutilisables, composés dans WordPress sur n'importe quelle page
 * (contenu flexible ACF « blocs », import wordpress-integration/acf-blocs.json).
 * Chaque bloc porte son type dans `acf_fc_layout` et tous ses contenus.
 */

/** Lien ACF (format tableau) */
export interface AcfLinkValue {
  url?: string
  title?: string
  target?: string
}

/** Image ACF (format tableau) */
export interface AcfImageValue {
  url?: string
  alt?: string
  width?: number
  height?: number
}

export interface BlockButton {
  libelle?: string
  lien?: AcfLinkValue | null | false | ""
  style?: "principal" | "secondaire"
}

export interface IconItem {
  icone?: string
  titre?: string
  texte?: string
}

export type BlockColor = "rouge" | "jaune" | "vert"

interface BaseBlock {
  afficher?: boolean | number | string | null
}

export interface EnteteBlock extends BaseBlock {
  acf_fc_layout: "entete"
  presentation?: "centree" | "encadree" | "surlignee" | "sobre" | "compacte"
  badge?: string
  titre?: string
  sous_titre?: string
  chapeau?: string
  boutons?: BlockButton[] | false | ""
  videos?: Array<{ titre?: string; video?: string }> | false | ""
  chaine_youtube?: string
  videos_titre?: string
  videos_sous_titre?: string
  videos_lien_libelle?: string
}

export interface TexteImageBlock extends BaseBlock {
  acf_fc_layout: "texte_image"
  titre?: string
  sous_titre?: string
  titre_centre?: boolean | number | string | null
  contenu?: string
  points?: IconItem[] | false | ""
  mise_en_avant?: string
  image?: AcfImageValue | false | null
  position_image?: "gauche" | "droite"
}

export interface EncadreBlock extends BaseBlock {
  acf_fc_layout: "encadre"
  titre?: string
  sous_titre?: string
  icone?: string
  titre_encadre?: string
  contenu?: string
  mise_en_avant?: string
  mise_en_avant_centree?: boolean | number | string | null
  couleur?: BlockColor
}

export interface CartesBlock extends BaseBlock {
  acf_fc_layout: "cartes"
  titre?: string
  sous_titre?: string
  colonnes?: "3" | "4"
  cartes?: IconItem[] | false | ""
  note_titre?: string
  note_texte?: string
}

export interface ColonnesBlock extends BaseBlock {
  acf_fc_layout: "colonnes"
  titre?: string
  colonnes?: Array<{ pastille?: string; titre?: string; texte?: string; couleur?: BlockColor }> | false | ""
}

export interface AideContactBlock extends BaseBlock {
  acf_fc_layout: "aide_contact"
  titre?: string
  contenu?: string
  site_url?: string
  site_texte?: string
  telephone?: string
  telephone_texte?: string
}

export interface AppelActionBlock extends BaseBlock {
  acf_fc_layout: "appel_action"
  titre?: string
  chapeau?: string
  texte?: string
  boutons?: BlockButton[] | false | ""
}

export interface TexteBlock extends BaseBlock {
  acf_fc_layout: "texte"
  titre?: string
  sous_titre?: string
  contenu?: string
}

export interface FriseBlock extends BaseBlock {
  acf_fc_layout: "frise"
  sens?: "horizontal" | "vertical"
  titre?: string
  sous_titre?: string
  etapes?: Array<{ libelle?: string; texte?: string; lien?: AcfLinkValue | null | false | ""; icone?: AcfImageValue | false | null }> | false | ""
}

export interface OrganisationsBlock extends BaseBlock {
  acf_fc_layout: "organisations"
  titre?: string
  sous_titre?: string
  grands_logos?: boolean | number | string | null
  dans_bandeau?: boolean | number | string | null
  organisations?: Array<{ nom?: string; descriptif?: string; logo?: AcfImageValue | false | null; lien?: string }> | false | ""
}

export interface ThemeBlock extends BaseBlock {
  acf_fc_layout: "theme"
  titre?: string
  chapeau?: string
  vignettes?: Array<{ titre?: string; texte?: string }> | false | ""
  encadre_titre?: string
  encadre_texte?: string
}

export interface DocumentsBlock extends BaseBlock {
  acf_fc_layout: "documents"
  titre?: string
  descriptif?: string
  image_gauche?: AcfImageValue | false | null
  lien_gauche?: AcfLinkValue | null | false | ""
  image_droite?: AcfImageValue | false | null
  lien_droite?: AcfLinkValue | null | false | ""
}

export interface FormulaireBlock extends BaseBlock {
  acf_fc_layout: "formulaire"
  formulaire?: "participer" | "newsletter"
}

export interface VideothequeBlock extends BaseBlock {
  acf_fc_layout: "videotheque"
  videos?: Array<{ titre?: string; rubrique?: string; video?: string }> | false | ""
  afficher_chaine?: boolean | number | string | null
  chaine_youtube?: string
  lien_chaine?: AcfLinkValue | null | false | ""
}

/** Coordonnées de contact : adresse e-mail mise en avant, logo animé et encarts facultatifs */
export interface ContactBlock extends BaseBlock {
  acf_fc_layout: "contact"
  logo?: boolean | number | string | null
  titre?: string
  chapeau?: string
  email?: string
  note?: string
  encarts?: Array<{ titre?: string; texte?: string }> | false | ""
}

/**
 * Place de la liste propre à la page (articles, événements, groupes locaux, ressources, avec leurs filtres).
 * Sans effet sur une page qui n'a pas de liste ; sans ce bloc, la liste suit les autres blocs.
 */
export interface ListeBlock extends BaseBlock {
  acf_fc_layout: "liste"
}

/** Blocs dynamiques : le contenu vient du site (ressources, articles, événements…) */
export interface DynamicBlock extends BaseBlock {
  acf_fc_layout: "ressources" | "partenaires" | "carte_groupes" | "actualites" | "evenements" | "reseaux"
  titre?: string
  sous_titre?: string
  bouton?: AcfLinkValue | null | false | ""
  selection?: Array<number | { ID?: number; id?: number }> | false | ""
}

export type PageBlock =
  | EnteteBlock
  | TexteImageBlock
  | EncadreBlock
  | CartesBlock
  | ColonnesBlock
  | AideContactBlock
  | AppelActionBlock
  | TexteBlock
  | FriseBlock
  | OrganisationsBlock
  | ThemeBlock
  | DocumentsBlock
  | FormulaireBlock
  | VideothequeBlock
  | ContactBlock
  | ListeBlock
  | DynamicBlock

export const BLOCK_TYPES = [
  "entete",
  "texte_image",
  "encadre",
  "cartes",
  "colonnes",
  "aide_contact",
  "appel_action",
  "texte",
  "frise",
  "organisations",
  "theme",
  "documents",
  "formulaire",
  "videotheque",
  "contact",
  "liste",
  "ressources",
  "partenaires",
  "carte_groupes",
  "actualites",
  "evenements",
  "reseaux",
] as const

/** Case ACF true/false ; jamais enregistrée (null/undefined) → valeur par défaut */
export function isChecked(value: unknown, fallback = false): boolean {
  if (value === undefined || value === null || value === "") return fallback
  return value === true || value === 1 || value === "1"
}

/** Liste ACF (répéteur, relation…) : tableau ou valeur vide (false, "") */
export function list<T>(value: T[] | false | "" | null | undefined): T[] {
  return Array.isArray(value) ? value : []
}

/** Blocs à afficher, dans l'ordre : types connus, non masqués. */
export function visibleBlocks(rows: unknown): PageBlock[] {
  if (!Array.isArray(rows)) return []
  return rows.filter(
    (row): row is PageBlock =>
      !!row &&
      typeof row === "object" &&
      (BLOCK_TYPES as readonly string[]).includes((row as PageBlock).acf_fc_layout) &&
      isChecked((row as PageBlock).afficher, true),
  )
}

export const BLOCK_COLORS: Record<BlockColor, string> = {
  rouge: "#E73628",
  jaune: "#F4E63C",
  vert: "#4AAD33",
}

export const CYCLE_COLORS = [BLOCK_COLORS.rouge, BLOCK_COLORS.jaune, BLOCK_COLORS.vert]

/** Pictogrammes décoratifs de la charte */
export const PICTOS = [
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/picto%201-YFeeOd4CBQ2S2bGA4pPLgNc6hMYIPd.png",
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/picto%202-XT3JEJBM0RTr1nZ4p7W1zXmIKbvoE1.png",
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/picto%203-iph3iRcbh4GzoswUQo87W7giQs9vrW.png",
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/picto%204-ac6W7GEoGBcgE6fyqHJLr2EBOsnw7u.png",
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/picto%205-1otn1kQK9Cg25uM98EKKPTXzxXhRq2.png",
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/picto%207-ortOMnxOuv7texPH3RxLJTGkLhXhuQ.png",
]

export function picto(index: number): string {
  return PICTOS[((index % PICTOS.length) + PICTOS.length) % PICTOS.length]
}
