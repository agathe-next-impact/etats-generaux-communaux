export const revalidate = 60


import { getDoleancesPageData } from "@/lib/wordpress"
import { DoleancesClient } from "./doleances-client"
import { BlockPage, getPageBlocks } from "@/components/blocks/block-page"

export default async function DoleancesPage() {
  // Page composée de blocs dans WordPress ; sinon, ancien rendu à partir des champs historiques
  const blocks = await getPageBlocks("les-doleances")
  if (blocks.length > 0) return <BlockPage blocks={blocks} pageTitle="Les Doléances" />

  const doleancesPageData = await getDoleancesPageData()
  const acf = doleancesPageData?.acf ?? null

  return <DoleancesClient acf={acf} />
}

export const metadata = {
  title: "Les Doléances",
  description:
    "Découvrez les axes de réflexion et les propositions citoyennes pour construire ensemble un avenir durable et solidaire.",
  alternates: { canonical: "/les-doleances" },
}
