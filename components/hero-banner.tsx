import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { Highlighter } from "@/components/ui/highlighter"
import type { HomePageACF } from "@/lib/wordpress"

interface HeroBannerProps {
  acf: NonNullable<HomePageACF["section_hero"]>
}

/**
 * Bannière de présentation sous la bande de logos : titre, sous-titre, chapeau et CTA
 * (champs ACF de section_hero). Le titre est un H2 : le H1 de la page est dans le hero.
 */
export function HeroBanner({ acf }: HeroBannerProps) {
  const left = acf.cta_de_gauche
  const right = acf.cta_de_droite
  const hasCtas = Boolean(left?.libelle_de_gauche || right?.libelle_de_droite)

  if (!acf.titre && !acf["sous-titre"] && !acf.chapeau && !hasCtas) return null

  return (
    <section className="py-12 lg:py-16 bg-white" aria-labelledby="banniere-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl px-6 py-12 md:px-12 lg:py-16 text-center">
          {/* Pictos décoratifs */}
          <Image
            src="/images/design-mode/picto202.png"
            alt=""
            width={180}
            height={180}
            className="pointer-events-none absolute left-0 top-0 opacity-40 hidden md:block"
          />
          <Image
            src="/images/design-mode/picto205.png"
            alt=""
            width={160}
            height={160}
            className="pointer-events-none absolute right-0 bottom-0 opacity-40 hidden md:block"
          />

          <div className="relative max-w-3xl mx-auto space-y-6">
            {acf.titre && (
              <h2
                id="banniere-title"
                className="text-3xl md:text-5xl uppercase leading-tight text-foreground font-black"
              >
                {acf.titre}
              </h2>
            )}

            {acf["sous-titre"] && (
              <p className="text-xl md:text-2xl text-foreground font-semibold">
                <Highlighter
                  action="underline"
                  color="#E73628"
                  strokeWidth={3}
                  animationDuration={600}
                  iterations={1}
                  isView={true}
                >
                  {acf["sous-titre"]}
                </Highlighter>
              </p>
            )}

            {acf.chapeau && (
              <p className="text-base md:text-lg text-foreground/85 leading-relaxed">{acf.chapeau}</p>
            )}

            {hasCtas && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                {left?.libelle_de_gauche && (
                  <Link
                    href={left.lien_de_gauche?.url || "#"}
                    target={left.lien_de_gauche?.target || undefined}
                    className="group inline-flex items-center justify-center gap-2 rounded-md bg-[#E73628] px-6 py-3 text-lg font-bold uppercase text-white shadow-sm hover:bg-[#c92c20] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
                  >
                    {left.libelle_de_gauche}
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                  </Link>
                )}
                {right?.libelle_de_droite && (
                  <Link
                    href={right.lien_de_droite?.url || "#"}
                    target={right.lien_de_droite?.target || undefined}
                    className="group inline-flex items-center justify-center gap-2 rounded-md border-2 border-foreground bg-white px-6 py-3 text-lg font-bold uppercase text-foreground hover:bg-foreground hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E73628] focus-visible:ring-offset-2"
                  >
                    {right.libelle_de_droite}
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
