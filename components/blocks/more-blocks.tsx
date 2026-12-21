import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Highlighter } from "@/components/ui/highlighter"
import { BandeauSynthese } from "@/components/bandeau-synthese"
import { YouTubeFacade } from "@/components/youtube-facade"
import { ParticiperForm } from "@/app/participer/participer-form"
import { NewsletterForm } from "@/app/newsletter/newsletter-form"
import { getSelectedYouTubeVideos, getYouTubeVideos, type YouTubeVideo } from "@/lib/embeds"
import {
  CYCLE_COLORS,
  isChecked,
  list,
  picto,
  type DocumentsBlock,
  type FormulaireBlock,
  type OrganisationsBlock,
  type ThemeBlock,
  type VideothequeBlock,
} from "@/lib/blocks"
import { RichText, SectionTitle } from "./block-ui"

/** Liste d'organisations (fondateurs, partenaires…) en cartes, avec logo ou initiales */
export function OrganisationsBlockView({ block }: { block: OrganisationsBlock }) {
  const organisations = list(block.organisations).filter((o) => o.nom?.trim() || o.logo)
  if (organisations.length === 0) return null
  const bigLogos = isChecked(block.grands_logos, false)
  // Décalage des pictogrammes, comme sur l'ancienne page À propos
  const pictoOffset = bigLogos ? 3 : 0

  return (
    <section className={bigLogos ? "py-16 lg:py-24 bg-white" : "py-16 bg-white"}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle title={block.titre} subtitle={block.sous_titre} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {organisations.map((organisation, index) => {
            const color = CYCLE_COLORS[index % CYCLE_COLORS.length]
            const logo = organisation.logo && typeof organisation.logo === "object" ? organisation.logo : null
            const card = (
              <Card
                className="h-full text-center hover:shadow-lg transition-all duration-300 border relative overflow-visible"
                style={{ borderColor: color }}
              >
                <Image
                  src={picto(index + pictoOffset)}
                  alt=""
                  width={32}
                  height={32}
                  className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
                />
                <CardContent className="p-6">
                  {logo?.url ? (
                    <div className={`${bigLogos ? "w-32 h-32" : "w-24 h-24"} mx-auto mb-4 relative`}>
                      <Image src={logo.url} alt={logo.alt || organisation.nom || "Logo"} fill sizes="128px" className="object-contain" />
                    </div>
                  ) : (
                    <div
                      className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                      style={{ backgroundColor: `${color}10` }}
                    >
                      <span className="text-2xl font-semibold" style={{ color }}>
                        {organisation.nom?.substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                  )}
                  {organisation.nom && <h3 className="font-black text-foreground mb-2 uppercase text-lg">{organisation.nom}</h3>}
                  {organisation.descriptif && (
                    <p className="text-sm text-muted-foreground leading-relaxed">{organisation.descriptif}</p>
                  )}
                </CardContent>
              </Card>
            )
            return organisation.lien?.trim() ? (
              <Link
                key={index}
                href={organisation.lien}
                target="_blank"
                rel="noopener noreferrer"
                className="block transition-transform hover:scale-105"
              >
                {card}
              </Link>
            ) : (
              <div key={index}>{card}</div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/** Thème (ex. axe des doléances) : titre, chapeau, vignettes rouges et encadré jaune « Comment agir » */
export function ThemeBlockView({ block }: { block: ThemeBlock }) {
  const vignettes = list(block.vignettes).filter((v) => v.titre?.trim() || v.texte?.trim())
  const hasEncadre = Boolean(block.encadre_titre?.trim() || block.encadre_texte?.trim())

  return (
    <section className="py-16 bg-white border-t-2 border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          {block.titre && (
            <h2 className="text-3xl md:text-4xl font-black uppercase font-[family-name:var(--font-raleway)] mb-4">
              <Highlighter action="underline" color="#E73628" strokeWidth={4} animationDuration={600} iterations={1} isView={true}>
                {block.titre}
              </Highlighter>
            </h2>
          )}
          <RichText html={block.chapeau} className="text-muted-foreground text-lg leading-relaxed prose prose-lg max-w-none" />
        </div>

        {vignettes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {vignettes.map((item, itemIndex) => (
              <Card key={itemIndex} className="border border-[#E73628] hover:shadow-lg transition-all duration-300 bg-white relative overflow-visible">
                <CardContent className="p-6">
                  {item.titre && (
                    <h3 className="text-xl font-black text-foreground mb-4 uppercase">
                      <Highlighter action="underline" color="#E73628" strokeWidth={2} animationDuration={600} iterations={1} isView={true}>
                        {item.titre}
                      </Highlighter>
                    </h3>
                  )}
                  <RichText html={item.texte} className="text-muted-foreground leading-relaxed prose prose-sm" />
                </CardContent>
                <div className="absolute -top-6 -right-6 z-10">
                  <Image src={picto(itemIndex % 4)} alt="" width={48} height={48} className="w-12 h-12 object-contain" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {hasEncadre && (
          <div className="relative border-4 border-[#F4E63C] p-8 rounded-lg max-w-4xl mx-auto bg-white">
            {block.encadre_titre && (
              <h3 className="text-2xl md:text-3xl font-black text-foreground mb-6 uppercase text-center">{block.encadre_titre}</h3>
            )}
            <RichText html={block.encadre_texte} className="text-foreground leading-relaxed prose prose-lg max-w-none font-semibold" />
            <div className="absolute -bottom-8 -right-8 flex gap-2">
              <Image src="/images/design-mode/picto200.png" alt="" width={64} height={64} className="w-16 h-16 object-contain" />
              <Image src="/images/design-mode/picto205.png" alt="" width={64} height={64} className="w-16 h-16 object-contain" />
              <Image src="/images/design-mode/picto204.png" alt="" width={64} height={64} className="w-16 h-16 object-contain" />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

/** Deux documents à télécharger (version couleur et noir et blanc d'une synthèse, par exemple) */
export function DocumentsBlockView({ block }: { block: DocumentsBlock }) {
  const image = (value: DocumentsBlock["image_gauche"]) =>
    value && typeof value === "object" && value.url
      ? { url: value.url, alt: value.alt || "", width: value.width || 0, height: value.height || 0 }
      : undefined
  const link = (value: DocumentsBlock["lien_gauche"]) =>
    value && typeof value === "object" && value.url ? { url: value.url, title: value.title || "", target: value.target || "" } : undefined

  return (
    <BandeauSynthese
      data={{
        titre: block.titre,
        descriptif: block.descriptif,
        image_couleur: image(block.image_gauche),
        lien_couleur: link(block.lien_gauche),
        image_noir_et_blanc: image(block.image_droite),
        lien_noir_et_blanc: link(block.lien_droite),
      }}
    />
  )
}

/** Formulaire du site : contact (« participer ») ou inscription à la lettre d'information */
export function FormulaireBlockView({ block }: { block: FormulaireBlock }) {
  if (block.formulaire === "newsletter") {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <NewsletterForm />
          <div className="mt-12 text-center text-sm text-gray-600">
            <p>
              En vous inscrivant, vous acceptez de recevoir nos communications par email. Vous pouvez vous désinscrire à
              tout moment.
            </p>
          </div>
        </div>
      </section>
    )
  }
  return (
    <section className="pb-12 bg-white">
      <div className="container mx-auto px-4 max-w-4xl">
        <ParticiperForm />
      </div>
    </section>
  )
}

/** Le flux public de YouTube ne donne que les 15 dernières vidéos de la chaîne. */
const CHANNEL_LIMIT = 15

/** Vidéothèque : vidéos choisies, regroupées par rubrique, puis dernières vidéos de la chaîne */
export async function VideothequeBlockView({ block }: { block: VideothequeBlock }) {
  const groups: Array<{ title: string; videos: YouTubeVideo[] }> = []
  for (const item of list(block.videos)) {
    const [video] = getSelectedYouTubeVideos([item])
    if (!video) continue
    const title = item.rubrique?.trim() || "Notre sélection"
    let group = groups.find((g) => g.title === title)
    if (!group) groups.push((group = { title, videos: [] }))
    group.videos.push(video)
  }

  if (isChecked(block.afficher_chaine, true) && block.chaine_youtube?.trim()) {
    const listed = new Set(groups.flatMap((g) => g.videos.map((v) => v.videoId)))
    const channel = await getYouTubeVideos(block.chaine_youtube, CHANNEL_LIMIT)
    const others = channel.filter((v) => !listed.has(v.videoId))
    if (others.length > 0) groups.push({ title: "Dernières vidéos de la chaîne", videos: others })
  }

  const channelLink = block.lien_chaine && typeof block.lien_chaine === "object" ? block.lien_chaine : null
  if (groups.length === 0 && !channelLink?.url) return null

  return (
    <section className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        {groups.map((group) => (
          <div key={group.title} className="mb-12">
            <h2 className="mb-6 text-2xl md:text-3xl uppercase font-black text-foreground">{group.title}</h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {group.videos.map((video) => (
                <li key={video.videoId}>
                  <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-black shadow-sm">
                    <YouTubeFacade
                      videoId={video.videoId}
                      title={video.title || "Vidéo des États généraux communaux"}
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    />
                  </div>
                  {video.title && <p className="mt-3 font-bold text-foreground">{video.title}</p>}
                </li>
              ))}
            </ul>
          </div>
        ))}

        {channelLink?.url && (
          <div className="mt-12 text-center">
            <Link
              href={channelLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-[#DE3224] px-6 py-3 text-lg font-bold uppercase text-white hover:bg-[#c92c20] transition-colors"
            >
              {channelLink.title?.trim() || "Notre chaîne YouTube"}
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">(nouvel onglet)</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
