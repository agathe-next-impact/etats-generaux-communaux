export const revalidate = 60


import { getDemanderDoleancesPageData } from "@/lib/wordpress"
import { DemanderDoleancesClient } from "./demander-doleances-client"
import type { Metadata } from "next"
import { BlockPage, getPageBlocks } from "@/components/blocks/block-page"

export const metadata: Metadata = {
  title: "Demander les doléances",
  description:
    "Demandez l'accès aux doléances citoyennes recueillies dans votre commune grâce à notre formulaire en ligne.",
  alternates: { canonical: "/demander-les-doleances" },
}

export default async function DemanderDoleancesPage() {
  // Page composée de blocs dans WordPress ; sinon, ancien rendu à partir des champs historiques
  const blocks = await getPageBlocks("demander-les-doleances")
  if (blocks.length > 0) return <BlockPage blocks={blocks} pageTitle="Demander les doléances" />

  const pageData = await getDemanderDoleancesPageData()

  return <DemanderDoleancesClient acf={pageData?.acf || null} />
}
