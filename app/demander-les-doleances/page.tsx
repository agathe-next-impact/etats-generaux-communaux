export const revalidate = 60


import { getDemanderDoleancesPageData } from "@/lib/wordpress"
import { DemanderDoleancesClient } from "./demander-doleances-client"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Demander les doléances",
  description:
    "Demandez l'accès aux doléances citoyennes recueillies dans votre commune grâce à notre formulaire en ligne.",
  alternates: { canonical: "/demander-les-doleances" },
}

export default async function DemanderDoleancesPage() {
  const pageData = await getDemanderDoleancesPageData()

  return <DemanderDoleancesClient acf={pageData?.acf || null} />
}
