import Image from "next/image"
import { getAboutPageData } from "@/lib/wordpress"
import { isChecked, list, visibleBlocks, type OrganisationsBlock } from "@/lib/blocks"

/** Nombre minimal de logos par moitié de piste, pour que la bande reste pleine sur grand écran */
const MIN_ITEMS_PER_HALF = 8

interface MarqueeLogo {
  nom?: string
  lien?: string
  logo: { url: string; alt?: string; width?: number; height?: number }
}

/**
 * Logos du bandeau : blocs « Organisations » de la page À propos cochés « Dans le bandeau des partenaires » ;
 * à défaut, l'ancien champ ACF « partenaires » de cette page.
 */
async function getMarqueeLogos(): Promise<MarqueeLogo[]> {
  const about = await getAboutPageData()
  const blocks = visibleBlocks(about?.acf?.blocs).filter(
    (block): block is OrganisationsBlock => block.acf_fc_layout === "organisations",
  )
  const source = blocks.length > 0
    ? blocks.filter((block) => isChecked(block.dans_bandeau, false)).flatMap((block) => list(block.organisations))
    : (about?.acf?.partenaires ?? [])
  return source.flatMap((item) =>
    item.logo && typeof item.logo === "object" && item.logo.url
      ? [{ nom: item.nom, lien: item.lien, logo: { ...item.logo, url: item.logo.url } }]
      : [],
  )
}

/**
 * Bande défilante des logos partenaires (voir getMarqueeLogos).
 * Animation 100 % CSS, en pause au survol / focus, désactivée si l'utilisateur réduit les animations.
 */
export async function LogosMarquee({ title = "Nos partenaires" }: { title?: string }) {
  const logos = await getMarqueeLogos()
  if (logos.length === 0) return null

  // Piste = logos répétés jusqu'à remplir une moitié, puis dupliquée pour un défilement sans couture
  const half = Array.from(
    { length: Math.max(1, Math.ceil(MIN_ITEMS_PER_HALF / logos.length)) },
    () => logos,
  ).flat()

  return (
    <section className="py-10 bg-white border-y border-border" aria-labelledby="partenaires-title">
      <h2
        id="partenaires-title"
        className="mb-6 text-center text-xs font-bold uppercase tracking-[0.2em] text-foreground/70"
      >
        {title}
      </h2>

      <div className="logos-marquee group relative overflow-hidden">
        {/* Fondus sur les bords */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-32 z-10 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-32 z-10 bg-gradient-to-l from-white to-transparent" />

        <div className="logos-marquee-track flex w-max">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              className="flex shrink-0 items-center"
              aria-hidden={copy === 1 || undefined}
            >
              {half.map((partenaire, index) => {
                // Seule la première occurrence de chaque logo est accessible (lecteur d'écran, tabulation)
                const isDuplicate = copy === 1 || index >= logos.length
                const logo = (
                  <Image
                    src={partenaire.logo.url}
                    alt={isDuplicate ? "" : partenaire.logo.alt || partenaire.nom || "Partenaire"}
                    width={partenaire.logo.width || 200}
                    height={partenaire.logo.height || 100}
                    sizes="160px"
                    className="h-12 md:h-16 w-auto max-w-[160px] object-contain grayscale opacity-70 transition duration-300 hover:grayscale-0 hover:opacity-100"
                  />
                )
                return (
                  <li key={`${copy}-${index}`} className="mx-8 md:mx-12 shrink-0">
                    {partenaire.lien ? (
                      <a
                        href={partenaire.lien}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isDuplicate ? -1 : undefined}
                        aria-hidden={isDuplicate || undefined}
                        className="block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E73628] focus-visible:ring-offset-4"
                      >
                        {logo}
                        {!isDuplicate && <span className="sr-only"> (nouvel onglet)</span>}
                      </a>
                    ) : (
                      logo
                    )}
                  </li>
                )
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
