import Image from "next/image"
import { Mail } from "lucide-react"
import { Highlighter } from "@/components/ui/highlighter"
import { AnimatedContactHero } from "@/components/animated-contact-hero"
import { isChecked, list, type ContactBlock } from "@/lib/blocks"
import { isHtml, RichText } from "./block-ui"

/** Pictogrammes qui flottent autour du bloc, comme sur l'ancienne page Contact */
const FLOATING = [
  { src: "picto202", size: 64, className: "left-[5%] top-[10%] opacity-20", delay: "0s" },
  { src: "picto200", size: 80, className: "right-[8%] top-[15%] opacity-15", delay: "1s" },
  { src: "picto204", size: 96, className: "left-[10%] bottom-[20%] opacity-10", delay: "2s" },
  { src: "picto205", size: 64, className: "right-[5%] bottom-[15%] opacity-20", delay: "1.5s" },
  { src: "picto203", size: 48, className: "left-[50%] top-[5%] opacity-15", delay: "0.5s" },
]

/** Couleurs des encarts, dans l'ordre : jaune, rouge, vert */
const ENCARTS = [
  { background: "#FFF9E6", border: "#FFD700", picto: "picto202" },
  { background: "#FFE6E6", border: "#E73628", picto: "picto204" },
  { background: "#EDF7EA", border: "#4AAD33", picto: "picto205" },
]

/** Coordonnées : logo animé, titre souligné, adresse e-mail mise en avant, encarts d'information. */
export function ContactBlockView({ block }: { block: ContactBlock }) {
  const email = block.email?.trim()
  const encarts = list(block.encarts).filter((e) => e.titre?.trim() || e.texte?.trim())

  return (
    <section className="relative overflow-hidden bg-background pt-16 pb-12">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {FLOATING.map((p) => (
          <Image
            key={p.src}
            src={`/images/design-mode/${p.src}.png`}
            alt=""
            width={p.size}
            height={p.size}
            className={`absolute object-contain animate-float ${p.className}`}
            style={{ width: p.size, height: p.size, animationDelay: p.delay }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 max-w-5xl relative z-10">
        {isChecked(block.logo, true) && <AnimatedContactHero />}

        <div className={`${isChecked(block.logo, true) ? "mt-16" : ""} text-center`}>
          {block.titre?.trim() && (
            <h2 className="text-3xl md:text-4xl font-black uppercase mb-8 font-[family-name:var(--font-raleway)]">
              <Highlighter action="underline" color="#E73628" strokeWidth={4} animationDuration={600} iterations={1} isView={true}>
                {block.titre}
              </Highlighter>
            </h2>
          )}

          <div className="max-w-2xl mx-auto">
            {block.chapeau?.trim() &&
              (isHtml(block.chapeau) ? (
                <RichText html={block.chapeau} className="text-lg md:text-xl text-muted-foreground mb-8" />
              ) : (
                <p className="text-lg md:text-xl text-muted-foreground mb-8">{block.chapeau}</p>
              ))}

            {email && (
              <div className="bg-white border border-[#4AAD33] rounded-lg p-8 shadow-lg relative overflow-hidden">
                <div className="absolute -top-4 -right-4 z-10">
                  <Image src="/images/design-mode/picto200.png" alt="" width={64} height={64} className="w-16 h-16 object-contain" />
                </div>
                <div className="flex items-center justify-center gap-4 mb-4">
                  <Mail className="w-8 h-8 text-[#DE3224]" aria-hidden="true" />
                  <h3 className="text-2xl font-bold uppercase font-[family-name:var(--font-raleway)]">Email</h3>
                </div>
                <a
                  href={`mailto:${email}`}
                  className="text-xl md:text-2xl font-semibold text-[#2F7D20] hover:text-[#DE3224] transition-colors duration-300 break-all"
                >
                  {email}
                </a>
                {block.note?.trim() && <p className="mt-6 text-sm text-muted-foreground">{block.note}</p>}
              </div>
            )}

            {encarts.length > 0 && (
              <div className={`mt-12 grid gap-6 ${encarts.length > 1 ? "md:grid-cols-2" : ""}`}>
                {encarts.map((encart, index) => {
                  const style = ENCARTS[index % ENCARTS.length]
                  return (
                    <div
                      key={index}
                      className="rounded-lg p-6 border"
                      style={{ backgroundColor: style.background, borderColor: style.border }}
                    >
                      <Image
                        src={`/images/design-mode/${style.picto}.png`}
                        alt=""
                        width={48}
                        height={48}
                        className="w-12 h-12 object-contain mx-auto mb-4"
                      />
                      {encart.titre?.trim() && (
                        <h3 className="font-bold text-lg mb-2 uppercase font-[family-name:var(--font-raleway)]">{encart.titre}</h3>
                      )}
                      {encart.texte?.trim() && <p className="text-sm text-muted-foreground">{encart.texte}</p>}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
