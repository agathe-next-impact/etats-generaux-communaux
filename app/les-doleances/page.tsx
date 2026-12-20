export const revalidate = 60


import { getDoleancesPageData } from "@/lib/wordpress"
import { DoleancesClient } from "./doleances-client"

export default async function DoleancesPage() {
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
