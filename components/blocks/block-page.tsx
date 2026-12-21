import { Fragment } from "react"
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
import {
  DocumentsBlockView,
  FormulaireBlockView,
  OrganisationsBlockView,
  ThemeBlockView,
  VideothequeBlockView,
} from "./more-blocks"

function renderBlock(block: PageBlock, index: number, h1Index: number) {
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
 */
export async function BlockPage({ blocks, pageTitle }: { blocks: PageBlock[]; pageTitle: string }) {
  const archive = await getArchivePageTitles()
  // Le menu fixe mesure 66 px ; 150 px quand la barre supérieure est affichée
  const showTopbar = archive?.affichage_de_la_topbar === true
  const h1Index = blocks.findIndex((block) => block.acf_fc_layout === "entete" && block.titre?.trim())

  return (
    <div className={`min-h-screen ${showTopbar ? "pt-[150px]" : "pt-[66px]"}`}>
      {h1Index === -1 && <h1 className="sr-only">{pageTitle}</h1>}
      {blocks.map((block, index) => (
        <Fragment key={index}>{renderBlock(block, index, h1Index)}</Fragment>
      ))}
    </div>
  )
}
