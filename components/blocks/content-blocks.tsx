import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { HorizontalTimeline } from "@/components/horizontal-timeline"
import { VerticalTimeline } from "@/components/vertical-timeline"
import {
  BLOCK_COLORS,
  CYCLE_COLORS,
  isChecked,
  list,
  picto,
  type AideContactBlock,
  type AppelActionBlock,
  type CartesBlock,
  type ColonnesBlock,
  type EncadreBlock,
  type FriseBlock,
  type TexteBlock,
  type TexteImageBlock,
} from "@/lib/blocks"
import { BlockButtons, BlockIcon, BlockSection, RichText, SectionTitle, resolveButtons } from "./block-ui"

/** Texte (et points à icônes, mise en avant) à côté d'une image. */
export function TexteImageBlockView({ block }: { block: TexteImageBlock }) {
  const centered = isChecked(block.titre_centre)
  const imageLeft = block.position_image === "gauche"
  const points = list(block.points)
  const image = block.image && block.image.url ? block.image : null

  return (
    <BlockSection>
      {centered && <SectionTitle title={block.titre} subtitle={block.sous_titre} />}
      <div className={`grid grid-cols-1 ${image ? "lg:grid-cols-2" : ""} gap-12 items-center`}>
        <div className={`space-y-6 ${imageLeft ? "order-1 lg:order-2" : ""}`}>
          {!centered && <SectionTitle title={block.titre} subtitle={block.sous_titre} centered={false} />}
          <RichText html={block.contenu} className="space-y-4 text-lg text-muted-foreground leading-relaxed" />
          {points.map((point, index) => (
            <div key={index} className="flex items-start gap-4">
              <BlockIcon name={point.icone} className="h-8 w-8 flex-shrink-0 mt-1" color={CYCLE_COLORS[index % 3]} />
              <div>
                {point.titre && <h3 className="text-xl font-black mb-2 uppercase">{point.titre}</h3>}
                {point.texte && <p className="text-muted-foreground">{point.texte}</p>}
              </div>
            </div>
          ))}
          {block.mise_en_avant && (
            <div className="p-6 rounded-lg relative" style={{ backgroundColor: "#4AAD3310" }}>
              <p className="text-foreground font-medium">{block.mise_en_avant}</p>
              <div className="absolute -bottom-4 -right-4">
                <Image src={picto(2)} alt="" width={48} height={48} className="w-12 h-12 object-contain" />
              </div>
            </div>
          )}
        </div>
        {image && (
          <div className={`relative ${imageLeft ? "order-2 lg:order-1" : ""}`}>
            <Image
              src={image.url!}
              alt={image.alt || ""}
              width={image.width || 600}
              height={image.height || 400}
              sizes="(min-width: 1024px) 600px, 100vw"
              className="rounded-lg shadow-lg w-full h-auto"
            />
          </div>
        )}
      </div>
    </BlockSection>
  )
}

/** Texte encadré, avec titre intérieur à icône et phrase mise en avant. */
export function EncadreBlockView({ block, index }: { block: EncadreBlock; index: number }) {
  const color = BLOCK_COLORS[block.couleur ?? "rouge"] ?? BLOCK_COLORS.rouge
  // Sans titre de section, le titre de l'encadré est le titre de la section (h2)
  const InnerHeading = block.titre ? "h3" : "h2"
  return (
    <BlockSection>
      <SectionTitle title={block.titre} subtitle={block.sous_titre} />
      <Card className="max-w-4xl mx-auto border relative overflow-visible" style={{ borderColor: color }}>
        <CardContent className="p-8 space-y-6">
          {block.titre_encadre ? (
            <div className="flex items-start gap-4">
              {block.icone && <BlockIcon name={block.icone} className="h-8 w-8 flex-shrink-0 mt-1" color={color} />}
              <div>
                <InnerHeading className="text-xl md:text-2xl font-black mb-2 uppercase">{block.titre_encadre}</InnerHeading>
                <RichText html={block.contenu} className="text-muted-foreground leading-relaxed" />
              </div>
            </div>
          ) : (
            <RichText html={block.contenu} className="text-lg text-muted-foreground leading-relaxed" />
          )}
          {block.mise_en_avant && (
            <div className="p-6 rounded-lg" style={{ backgroundColor: `${color}10` }}>
              <p className={`text-foreground font-medium ${isChecked(block.mise_en_avant_centree) ? "text-center" : ""}`}>
                {block.mise_en_avant}
              </p>
            </div>
          )}
        </CardContent>
        <div className="absolute -top-6 -right-6 z-10">
          <Image src={picto(index + 4)} alt="" width={64} height={64} className="w-16 h-16 object-contain" />
        </div>
      </Card>
    </BlockSection>
  )
}

/** Grille de cartes à icônes, avec une note encadrée facultative en dessous. */
export function CartesBlockView({ block }: { block: CartesBlock }) {
  const cards = list(block.cartes)
  const four = block.colonnes === "4"
  return (
    <BlockSection>
      <SectionTitle title={block.titre} subtitle={block.sous_titre} />
      <div className={`grid grid-cols-1 ${four ? "md:grid-cols-2 lg:grid-cols-4 gap-6" : "md:grid-cols-3 gap-8"}`}>
        {cards.map((card, index) => {
          const color = CYCLE_COLORS[index % 3]
          return (
            <Card key={index} className="text-center border relative overflow-visible" style={{ borderColor: color }}>
              <CardContent className="p-6">
                <BlockIcon name={card.icone} className={`${four ? "h-10 w-10 mb-3" : "h-12 w-12 mb-4"} mx-auto`} color={color} />
                {card.titre && <h3 className={`${four ? "" : "text-xl mb-3"} font-black mb-2 uppercase`}>{card.titre}</h3>}
                {card.texte && <p className={`${four ? "text-sm" : ""} text-muted-foreground`}>{card.texte}</p>}
              </CardContent>
              <div className="absolute -top-6 -right-6 z-10">
                <Image src={picto(index * 2)} alt="" width={48} height={48} className="w-12 h-12 object-contain" />
              </div>
            </Card>
          )
        })}
      </div>
      {(block.note_titre || block.note_texte) && (
        <Card className="mt-12 max-w-4xl mx-auto border relative overflow-visible" style={{ borderColor: BLOCK_COLORS.vert }}>
          <CardContent className="p-8 text-center">
            {block.note_titre && <h3 className="text-xl font-black mb-4 uppercase">{block.note_titre}</h3>}
            {block.note_texte && <p className="text-lg text-muted-foreground leading-relaxed">{block.note_texte}</p>}
          </CardContent>
          <div className="absolute -top-6 -right-6 z-10">
            <Image src={picto(5)} alt="" width={64} height={64} className="w-16 h-16 object-contain" />
          </div>
        </Card>
      )}
    </BlockSection>
  )
}

/** Colonnes de texte côte à côte, chacune avec une pastille de couleur. */
export function ColonnesBlockView({ block }: { block: ColonnesBlock }) {
  const columns = list(block.colonnes)
  return (
    <BlockSection>
      <SectionTitle title={block.titre} />
      <div className={`grid grid-cols-1 ${columns.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"} gap-8`}>
        {columns.map((column, index) => {
          const color = BLOCK_COLORS[column.couleur ?? "vert"] ?? CYCLE_COLORS[index % 3]
          return (
            <Card key={index} className="border relative overflow-visible" style={{ borderColor: color }}>
              <CardContent className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  {column.pastille && (
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    >
                      <span className="text-white font-bold text-sm">{column.pastille}</span>
                    </div>
                  )}
                  {column.titre && <h3 className="text-xl font-black uppercase">{column.titre}</h3>}
                </div>
                {column.texte && <p className="text-muted-foreground leading-relaxed">{column.texte}</p>}
              </CardContent>
              <div className="absolute -top-6 -right-6 z-10">
                <Image src={picto(index * 3)} alt="" width={48} height={48} className="w-12 h-12 object-contain" />
              </div>
            </Card>
          )
        })}
      </div>
    </BlockSection>
  )
}

/** « Comment se faire aider ? » : texte et boutons de contact. */
export function AideContactBlockView({ block }: { block: AideContactBlock }) {
  const website = block.site_url?.trim()
  // Bouton téléphone seulement si le champ contient un vrai numéro
  const phone = block.telephone?.replace(/[^\d+]/g, "")
  const hasPhone = Boolean(phone && phone.replace(/\D/g, "").length >= 6)
  return (
    <BlockSection>
      <SectionTitle title={block.titre} />
      <Card className="max-w-4xl mx-auto border-2 relative overflow-visible" style={{ borderColor: BLOCK_COLORS.jaune }}>
        <CardContent className="p-8 space-y-6">
          <RichText html={block.contenu} className="text-lg text-muted-foreground leading-relaxed space-y-4" />
          <div className="bg-background p-6 rounded-lg border">
            <h3 className="text-xl font-black mb-4 text-center uppercase">Informations et contact</h3>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button asChild>
                <Link href="/contact">Nous écrire</Link>
              </Button>
              {website && (
                <Button asChild variant="outline">
                  <Link href={website}>{block.site_texte || "Visiter le site"}</Link>
                </Button>
              )}
              {hasPhone && (
                <Button asChild variant="outline">
                  <a href={`tel:${phone}`}>{block.telephone_texte || "Nous appeler"}</a>
                </Button>
              )}
            </div>
          </div>
        </CardContent>
        <div className="absolute -bottom-8 -right-8">
          <Image src={picto(1)} alt="" width={64} height={64} className="w-16 h-16 object-contain" />
        </div>
      </Card>
    </BlockSection>
  )
}

/** Appel à l'action : titre, texte et boutons centrés. */
export function AppelActionBlockView({ block }: { block: AppelActionBlock }) {
  return (
    <section className="py-16 lg:py-24 bg-white relative">
      <Image
        src={picto(4)}
        alt=""
        width={96}
        height={96}
        className="absolute bottom-[10%] left-[5%] w-24 h-24 object-contain opacity-20 pointer-events-none"
      />
      <Image
        src={picto(2)}
        alt=""
        width={128}
        height={128}
        className="absolute bottom-[15%] right-[8%] w-32 h-32 object-contain opacity-20 pointer-events-none"
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative space-y-8">
        <SectionTitle title={block.titre} />
        {block.chapeau && <p className="text-lg text-muted-foreground leading-relaxed font-medium">{block.chapeau}</p>}
        <RichText html={block.texte} className="text-lg text-muted-foreground leading-relaxed space-y-4" />
        <BlockButtons buttons={resolveButtons(block.boutons)} className="flex flex-col sm:flex-row gap-4 justify-center" />
      </div>
    </section>
  )
}

/** Texte libre mis en forme (pages légales, explications…). */
export function TexteBlockView({ block }: { block: TexteBlock }) {
  return (
    <section className={`${block.titre || block.sous_titre ? "py-12 lg:py-16" : "pt-4 pb-12"} bg-white`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle title={block.titre} subtitle={block.sous_titre} centered={false} />
        <RichText html={block.contenu} className="prose max-w-none" />
      </div>
    </section>
  )
}

/** Frise chronologique horizontale ou verticale. */
export function FriseBlockView({ block }: { block: FriseBlock }) {
  const steps = list(block.etapes).map((step) => ({
    libelle: step.libelle,
    texte: step.texte,
    lien: step.lien && step.lien.url ? { url: step.lien.url, title: step.lien.title ?? "", target: step.lien.target ?? "" } : undefined,
    icone:
      step.icone && step.icone.url
        ? { url: step.icone.url, alt: step.icone.alt ?? "", width: step.icone.width ?? 64, height: step.icone.height ?? 64 }
        : undefined,
  }))
  if (steps.length === 0) return null
  return block.sens === "vertical" ? (
    <VerticalTimeline links={steps} title={block.titre} subtitle={block.sous_titre} />
  ) : (
    <HorizontalTimeline links={steps} title={block.titre} subtitle={block.sous_titre} />
  )
}
