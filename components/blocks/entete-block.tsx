import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Highlighter } from "@/components/ui/highlighter"
import { VideosCarousel } from "@/components/home/videos-carousel"
import { getSelectedYouTubeVideos, getYouTubeVideos } from "@/lib/embeds"
import { list, picto, type EnteteBlock } from "@/lib/blocks"
import { BlockButtons, RichText, isHtml, resolveButtons } from "./block-ui"

/** Vidéos du bloc : la sélection, sinon les dernières vidéos de la chaîne indiquée. */
async function blockVideos(block: EnteteBlock) {
  const selected = getSelectedYouTubeVideos(list(block.videos))
  if (selected.length > 0) return selected
  if (block.chaine_youtube?.trim()) return getYouTubeVideos(block.chaine_youtube, 5)
  return []
}

/** Chapeau : texte simple, ou HTML pour les contenus repris d'anciens champs riches */
function Chapeau({ text, className }: { text?: string; className: string }) {
  if (!text?.trim()) return null
  return isHtml(text) ? <RichText html={text} className={className} /> : <p className={className}>{text}</p>
}

/**
 * En-tête de page. « Encadrée » : titre dans un cadre jaune, boutons, carrousel de vidéos
 * à côté (premier écran de l'accueil). « Centrée » : badge, titre souligné, chapeau.
 */
export async function EnteteBlockView({ block, headingLevel }: { block: EnteteBlock; headingLevel: "h1" | "h2" }) {
  const Heading = headingLevel
  const buttons = resolveButtons(block.boutons)

  if (block.presentation === "encadree") {
    const videos = await blockVideos(block)
    return (
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 items-stretch">
            <div
              className={`${videos.length > 0 ? "lg:col-span-3" : "lg:col-span-5"} flex flex-col justify-center rounded-2xl bg-white border-2 border-[#F4E63C] px-6 py-8 md:px-10 md:py-10`}
            >
              <div className="border-l-[6px] border-[#F4E63C] pl-5 md:pl-6">
                {block.badge && <p className="mb-3 text-sm font-bold uppercase tracking-wider text-foreground/70">{block.badge}</p>}
                <Heading className="text-3xl md:text-5xl uppercase leading-[1.05] text-foreground font-black">
                  {block.titre}
                </Heading>
                {block.sous_titre && (
                  <p className="mt-3 text-lg md:text-xl text-foreground font-semibold">{block.sous_titre}</p>
                )}
              </div>
              <Chapeau text={block.chapeau} className="mt-6 text-base md:text-lg text-foreground/85 leading-relaxed max-w-2xl" />
              <BlockButtons buttons={buttons} className="mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4" />
            </div>

            {videos.length > 0 && (
              <div className="lg:col-span-2">
                <VideosCarousel
                  videos={videos}
                  title={block.videos_titre || "Les EGC en vidéos"}
                  subtitle={block.videos_sous_titre}
                  allVideosHref="/videos"
                  allVideosLabel={block.videos_lien_libelle?.trim() || undefined}
                />
              </div>
            )}
          </div>
        </div>
      </section>
    )
  }

  if (block.presentation === "sobre") {
    return (
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-4">
          <header className="max-w-3xl">
            {block.badge && <p className="mb-3 text-sm font-bold uppercase tracking-wider text-foreground/70">{block.badge}</p>}
            <Heading className="text-4xl md:text-5xl uppercase font-black text-foreground">{block.titre}</Heading>
            {block.sous_titre && <p className="mt-3 text-xl text-foreground font-semibold">{block.sous_titre}</p>}
            <Chapeau text={block.chapeau} className="mt-3 text-lg text-muted-foreground" />
            <BlockButtons buttons={buttons} className="mt-6 flex flex-col sm:flex-row gap-3 sm:gap-4" />
          </header>
        </div>
      </section>
    )
  }

  if (block.presentation === "compacte") {
    return (
      <section className="relative bg-white">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10 text-center">
          <Image
            src={picto(0)}
            alt=""
            width={80}
            height={80}
            className="absolute left-[5%] top-[15%] opacity-20 -rotate-12 pointer-events-none"
          />
          <Image
            src={picto(4)}
            alt=""
            width={60}
            height={60}
            className="absolute right-[8%] bottom-[10%] opacity-15 rotate-6 pointer-events-none"
          />
          {block.badge && <p className="mb-3 text-sm font-bold uppercase tracking-wider text-foreground/70">{block.badge}</p>}
          <Heading className="relative text-4xl md:text-5xl uppercase font-black text-foreground mb-4">
            <Highlighter action="underline" color="#E73628" strokeWidth={4} animationDuration={600} iterations={1} padding={8} isView={true}>
              {block.titre}
            </Highlighter>
          </Heading>
          {block.sous_titre && (
            <p className="relative text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">{block.sous_titre}</p>
          )}
          <Chapeau text={block.chapeau} className="relative mt-4 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed" />
          <BlockButtons buttons={buttons} className="relative mt-6 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center" />
        </div>
      </section>
    )
  }

  if (block.presentation === "surlignee") {
    return (
      <section className="relative py-20 lg:py-32 overflow-hidden bg-white">
        {[
          { src: "picto202", size: 200, className: "left-[15%] top-12 opacity-20 rotate-12" },
          { src: "picto203", size: 150, className: "right-[10%] top-24 opacity-15 -rotate-6" },
          { src: "picto204", size: 180, className: "left-[8%] bottom-32 opacity-25 rotate-45" },
          { src: "picto205", size: 160, className: "right-[20%] bottom-20 opacity-20 -rotate-12" },
          { src: "picto207", size: 140, className: "left-[25%] top-[60%] opacity-10 -rotate-30" },
        ].map((p) => (
          <Image
            key={p.src}
            src={`/images/design-mode/${p.src}.png`}
            alt=""
            width={p.size}
            height={p.size}
            className={`absolute z-0 pointer-events-none ${p.className}`}
          />
        ))}
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10 space-y-8">
          <Heading className="text-4xl md:text-6xl lg:text-7xl uppercase text-foreground leading-tight font-black">
            <Highlighter action="highlight" color="#F4E63C" strokeWidth={3} animationDuration={800} iterations={3} padding={8} isView={true}>
              {block.titre}
            </Highlighter>
          </Heading>
          {block.sous_titre && <p className="text-xl md:text-2xl text-foreground font-semibold">{block.sous_titre}</p>}
          <Chapeau text={block.chapeau} className="text-xl md:text-2xl text-foreground/90 leading-relaxed font-medium max-w-3xl mx-auto" />
          <BlockButtons buttons={buttons} className="flex flex-col sm:flex-row gap-4 justify-center pt-4" />
        </div>
      </section>
    )
  }

  return (
    <section className="relative py-20 lg:py-32 overflow-hidden bg-white">
      <Image
        src={picto(1)}
        alt=""
        width={128}
        height={128}
        className="absolute top-[10%] left-[5%] w-32 h-32 object-contain opacity-20 pointer-events-none"
      />
      <Image
        src={picto(5)}
        alt=""
        width={96}
        height={96}
        className="absolute top-[20%] right-[8%] w-24 h-24 object-contain opacity-20 pointer-events-none"
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            {block.badge && (
              <Badge variant="secondary" className="mb-4">
                {block.badge}
              </Badge>
            )}
            <Heading className="text-4xl md:text-5xl lg:text-6xl uppercase text-foreground leading-tight font-black">
              <Highlighter action="underline" color="#E73628" strokeWidth={3} animationDuration={600} iterations={1} isView={true}>
                {block.titre}
              </Highlighter>
            </Heading>
            {block.sous_titre && (
              <p className="text-xl md:text-2xl text-foreground/90 leading-relaxed font-medium">
                <Highlighter action="underline" color="#F4E63C" strokeWidth={2} animationDuration={600} iterations={1} isView={true}>
                  {block.sous_titre}
                </Highlighter>
              </p>
            )}
          </div>
          <Chapeau text={block.chapeau} className="max-w-4xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed" />
          <BlockButtons buttons={buttons} className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center" />
        </div>
      </div>
    </section>
  )
}
