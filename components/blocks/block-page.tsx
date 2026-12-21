import { Fragment, type ReactNode } from "react"
import { getArchivePageTitles, getPageBySlug } from "@/lib/wordpress"
import { visibleBlocks, type PageBlock } from "@/lib/blocks"
import { EnteteBlockView } from "./entete-block"
import {
  AideContactBlockView,
  AppelActionBlockView,
  CartesBlockView,
  ColonnesBlockView,
  EncadreBlockView,
  FriseBlockView,
  TexteBlockView,
  TexteImageBlockView,
} from "./content-blocks"
import { DynamicBlockView } from "./dynamic-blocks"
import { ContactBlockView } from "./contact-block"
import {
  DocumentsBlockView,
  FormulaireBlockView,
  OrganisationsBlockView,
  ThemeBlockView,
  VideothequeBlockView,
} from "./more-blocks"

function renderBlock(block: PageBlock, index: number, h1Index: number, liste: ReactNode) {
  switch (block.acf_fc_layout) {
    case "entete":
      return <EnteteBlockView block={block} headingLevel={index === h1Index ? "h1" : "h2"} />
    case "texte_image":
      return <TexteImageBlockView block={block} />
    case "encadre":
      return <EncadreBlockView block={block} index={index} />
    case "cartes":
      return <CartesBlockView block={block} />
    case "colonnes":
      return <ColonnesBlockView block={block} />
    case "aide_contact":
      return <AideContactBlockView block={block} />
    case "appel_action":
      return <AppelActionBlockView block={block} />
    case "texte":
      return <TexteBlockView block={block} />
    case "frise":
      return <FriseBlockView block={block} />
    case "organisations":
      return <OrganisationsBlockView block={block} />
    case "theme":
      return <ThemeBlockView block={block} />
    case "documents":
      return <DocumentsBlockView block={block} />
    case "formulaire":
      return <FormulaireBlockView block={block} />
    case "videotheque":
      return <VideothequeBlockView block={block} />
    case "contact":
      return <ContactBlockView block={block} />
    case "liste":
      return liste ?? null
    default:
      return <DynamicBlockView block={block} />
  }
}

/** Blocs visibles d'une page WordPress (liste vide si la page n'est pas encore composée de blocs) */
export async function getPageBlocks(slug: string): Promise<PageBlock[]> {
  const page = await getPageBySlug(slug)
  return visibleBlocks(page?.acf?.blocs)
}

/**
 * Page composée de blocs WordPress. Le premier en-tête porte le titre principal (h1) ;
 * sans en-tête, le titre de la page sert de h1 pour les lecteurs d'écran.
 * `liste` : contenu propre à la page (articles, événements…), placé là où se trouve le bloc
 * « Liste de la page », sinon après les autres blocs : il ne disparaît jamais.
 */
export async function BlockPage({
  blocks,
  pageTitle,
  liste,
}: {
  blocks: PageBlock[]
  pageTitle: string
  liste?: ReactNode
}) {
  const archive = await getArchivePageTitles()
  // Le menu fixe mesure 66 px ; 150 px quand la barre supérieure est affichée
  const showTopbar = archive?.affichage_de_la_topbar === true
  const h1Index = blocks.findIndex((block) => block.acf_fc_layout === "entete" && block.titre?.trim())
  // Un seul emplacement pour la liste : le premier bloc « Liste de la page »
  const listeIndex = blocks.findIndex((block) => block.acf_fc_layout === "liste")

  return (
    <div className={`min-h-screen ${showTopbar ? "pt-[150px]" : "pt-[66px]"}`}>
      {h1Index === -1 && <h1 className="sr-only">{pageTitle}</h1>}
      {blocks.map((block, index) => (
        <Fragment key={index}>{renderBlock(block, index, h1Index, index === listeIndex ? liste : null)}</Fragment>
      ))}
      {listeIndex === -1 && liste}
    </div>
  )
}
