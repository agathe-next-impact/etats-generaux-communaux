import Link from "next/link"
import { ArrowRight, Calendar, FileText, Handshake, Heart, Home, Lightbulb, MapPin, Megaphone, Scale, Target, Users, type LucideIcon } from "lucide-react"
import { Highlighter } from "@/components/ui/highlighter"
import { linkTargetProps, toSiteLink, type SiteLink } from "@/lib/links"
import { list, type BlockButton } from "@/lib/blocks"
import { sanitizeHtml } from "@/lib/sanitize"
import { transformWordPressUrls } from "@/lib/wordpress-format"

/** Icônes proposées dans WordPress (champ « Icône » des cartes et des points) */
const ICONS: Record<string, LucideIcon> = {
  Users,
  Target,
  MapPin,
  Heart,
  FileText,
  Calendar,
  Lightbulb,
  Megaphone,
  Handshake,
  Home,
  Scale,
}

export function BlockIcon({ name, className, color }: { name?: string; className?: string; color?: string }) {
  const Icon = (name && ICONS[name]) || Users
  return <Icon className={className} style={color ? { color } : undefined} aria-hidden="true" />
}

/** Titre de section souligné, centré par défaut. */
export function SectionTitle({
  title,
  subtitle,
  centered = true,
  as: Tag = "h2",
}: {
  title?: string
  subtitle?: string
  centered?: boolean
  as?: "h1" | "h2"
}) {
  if (!title && !subtitle) return null
  return (
    <div className={centered ? "text-center mb-12" : "mb-6"}>
      {title && (
        <Tag className="text-3xl md:text-4xl uppercase text-foreground mb-4 font-black">
          <Highlighter action="underline" color="#E73628" strokeWidth={3} animationDuration={600} iterations={1} isView={true}>
            {title}
          </Highlighter>
        </Tag>
      )}
      {subtitle && <p className={`text-lg text-muted-foreground ${centered ? "max-w-3xl mx-auto" : ""}`}>{subtitle}</p>}
    </div>
  )
}

/** Contenu riche saisi dans WordPress (éditeur visuel) ; les liens vers WordPress pointent vers le site. */
export function RichText({ html, className }: { html?: string; className?: string }) {
  if (!html?.trim()) return null
  return <div className={className} dangerouslySetInnerHTML={{ __html: sanitizeHtml(transformWordPressUrls(html)) }} />
}

/** Texte saisi en clair ou en HTML (certains anciens champs contiennent du HTML) */
export function isHtml(text?: string): boolean {
  return Boolean(text && /<[a-z][\s\S]*>/i.test(text))
}

/** Boutons d'un bloc : libellé explicite ou titre du lien. */
export function resolveButtons(buttons?: BlockButton[] | false | ""): Array<SiteLink & { primary: boolean }> {
  return list(buttons)
    .map((button, index) => {
      const link = toSiteLink(button.lien, button.libelle)
      if (!link) return undefined
      const primary = button.style ? button.style === "principal" : index === 0
      return { ...link, primary }
    })
    .filter((b): b is SiteLink & { primary: boolean } => Boolean(b))
}

const PRIMARY_CLASS =
  "group inline-flex items-center justify-center gap-2 rounded-md bg-[#DE3224] px-6 py-3 text-base font-bold uppercase text-white shadow-sm hover:bg-[#c92c20] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
const SECONDARY_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-md border-2 border-foreground bg-white px-6 py-3 text-base font-bold uppercase text-foreground hover:bg-foreground hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E73628] focus-visible:ring-offset-2"

export function BlockButtons({
  buttons,
  className = "flex flex-col sm:flex-row gap-3 sm:gap-4",
}: {
  buttons: Array<SiteLink & { primary: boolean }>
  className?: string
}) {
  if (buttons.length === 0) return null
  return (
    <div className={className}>
      {buttons.map((button, index) => (
        <Link
          key={index}
          href={button.href}
          {...linkTargetProps(button)}
          className={button.primary ? PRIMARY_CLASS : SECONDARY_CLASS}
        >
          {button.label}
          {button.primary && (
            <ArrowRight className="h-4 w-4 shrink-0 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          )}
        </Link>
      ))}
    </div>
  )
}

/** Conteneur standard d'une section */
export function BlockSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`py-16 lg:py-24 bg-white ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  )
}
