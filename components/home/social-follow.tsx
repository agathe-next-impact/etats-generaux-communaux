import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { getArchivePageTitles } from "@/lib/wordpress"
import type { SectionTexts } from "@/lib/home-sections"

/** Nom lisible d'un réseau social, déduit de son URL. */
function networkName(url: string): string {
  const host = (() => {
    try {
      return new URL(url).hostname.replace(/^www\./, "")
    } catch {
      return ""
    }
  })()
  if (host.includes("linkedin")) return "LinkedIn"
  if (host.includes("instagram")) return "Instagram"
  if (host.includes("youtube") || host === "youtu.be") return "YouTube"
  if (host.includes("facebook")) return "Facebook"
  if (host.includes("bsky")) return "Bluesky"
  if (host.includes("mastodon")) return "Mastodon"
  return host || "Réseau social"
}

/**
 * Liens vers les réseaux sociaux (champ ACF « reseaux_sociaux » des titres de pages d'archives).
 * Simples liens externes : aucun module tiers n'est chargé sur la page.
 */
export async function SocialFollow({ texts }: { texts?: SectionTexts }) {
  const titles = await getArchivePageTitles()
  const links = (titles?.reseaux_sociaux ?? []).filter((l) => l.reseau_social_url?.trim())
  if (links.length === 0) return null

  return (
    <section className="py-12 bg-white border-t border-border" aria-labelledby="reseaux-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h2 id="reseaux-title" className="text-2xl md:text-3xl uppercase font-black text-foreground">
            {texts?.title || "Suivez-nous"}
          </h2>
          <p className="mt-1 text-muted-foreground">
            {texts?.subtitle || "Actualités, rendez-vous et retours d'expérience au fil de l'eau."}
          </p>
        </div>
        <ul className="flex flex-wrap gap-3">
          {links.map((link) => {
            const url = link.reseau_social_url!
            const name = networkName(url)
            const icon = link.icone || undefined
            return (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border-2 border-foreground px-4 py-2 font-bold text-foreground hover:bg-foreground hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E73628] focus-visible:ring-offset-2"
                >
                  {icon?.url && (
                    <Image src={icon.url} alt="" width={20} height={20} className="h-5 w-5 object-contain" />
                  )}
                  {name}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">(nouvel onglet)</span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
