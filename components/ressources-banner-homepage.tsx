import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { getArchivePageTitles, getResources, type HomePageACF } from "@/lib/wordpress"
import { ResourceCard } from "@/components/resource-card"
import type { SectionTexts } from "@/lib/home-sections"
import { linkTargetProps } from "@/lib/links"

/** Nombre de ressources mises en avant sur l'accueil */
const FEATURED_COUNT = 3

/** Identifiants du champ relation ACF « ressources_a_la_une », dans l'ordre choisi. */
function selectedIds(value: HomePageACF["ressources_a_la_une"]): number[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => (typeof item === "number" ? item : Number(item?.ID ?? item?.id)))
    .filter((id) => Number.isInteger(id) && id > 0)
}

/**
 * Accueil : les trois ressources choisies dans la page d'accueil de WordPress (champ
 * « Ressources à la une »), complétées par les plus récentes, et un lien vers toutes les ressources.
 */
export default async function RessourcesBannerHomepage({
  selection,
  texts,
}: {
  selection?: HomePageACF["ressources_a_la_une"]
  texts?: SectionTexts
}) {
  const [pageTitles, resources] = await Promise.all([getArchivePageTitles(), getResources()])

  // getResources() renvoie les ressources de la plus récente à la plus ancienne
  const byId = new Map(resources.map((r) => [r.id, r]))
  const chosen = selectedIds(selection)
    .map((id) => byId.get(id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
  const chosenIds = new Set(chosen.map((r) => r.id))
  const featured = [...chosen, ...resources.filter((r) => !chosenIds.has(r.id))].slice(0, FEATURED_COUNT)
  if (featured.length === 0) return null

  const title = texts?.title || pageTitles?.page_ressources_et_kits?.titre || "Ressources et kits"
  const subtitle = texts?.subtitle || "Les documents essentiels pour lancer la démarche dans votre commune."
  const button = texts?.button ?? { label: "Toutes les ressources", href: "/ressources" }

  return (
    <section className="py-12 lg:py-16 bg-white" aria-labelledby="ressources-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h2 id="ressources-title" className="text-3xl md:text-4xl uppercase font-black text-foreground">
              {title}
            </h2>
            <p className="mt-2 text-muted-foreground text-lg">{subtitle}</p>
          </div>
          <Link
            href={button.href}
            {...linkTargetProps(button)}
            className="inline-flex items-center gap-1 font-bold text-[#DE3224] hover:underline shrink-0"
          >
            {button.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      </div>
    </section>
  )
}
