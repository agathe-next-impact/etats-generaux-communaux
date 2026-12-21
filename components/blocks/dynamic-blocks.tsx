import Link from "next/link"
import { Suspense } from "react"
import { Button } from "@/components/ui/button"
import { EventCard } from "@/components/event-card"
import { LocalGroupCard } from "@/components/local-group-card"
import { GoogleMap } from "@/components/google-map"
import { Highlighter } from "@/components/ui/highlighter"
import { LatestNews } from "@/components/latest-news"
import { LogosMarquee } from "@/components/logos-marquee"
import { SocialFollow } from "@/components/home/social-follow"
import RessourcesBannerHomepage from "@/components/ressources-banner-homepage"
import { getEvents, getLocalGroups, getPosts } from "@/lib/wordpress"
import { linkTargetProps, toSiteLink } from "@/lib/links"
import type { DynamicBlock } from "@/lib/blocks"
import type { SectionTexts } from "@/lib/home-sections"

/** Textes saisis dans le bloc ; vides, chaque section garde ses textes par défaut. */
export function blockTexts(block: DynamicBlock): SectionTexts {
  return {
    title: block.titre?.trim() || undefined,
    subtitle: block.sous_titre?.trim() || undefined,
    button: toSiteLink(block.bouton),
  }
}

export async function UpcomingEventsSection({ texts }: { texts?: SectionTexts }) {
  const events = await getEvents()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const upcomingEvents = events
    .filter((event) => {
      if (!event.acf?.date) return false
      const [day, month, year] = event.acf.date.split("/")
      const eventDate = new Date(Number.parseInt(year), Number.parseInt(month) - 1, Number.parseInt(day))
      return eventDate >= today
    })
    .slice(0, 3)

  if (upcomingEvents.length === 0) return null

  return (
    <section className="py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl text-foreground mb-4">
              <Highlighter action="underline" color="#E73628" strokeWidth={3} animationDuration={600} iterations={1} isView={true}>
                {texts?.title || "Événements à venir"}
              </Highlighter>
            </h2>
            <p className="text-muted-foreground text-lg">
              {texts?.subtitle || "Les prochains rendez-vous pour s'engager ensemble"}
            </p>
          </div>
          <Button asChild>
            {texts?.button ? (
              <Link href={texts.button.href} {...linkTargetProps(texts.button)}>
                {texts.button.label}
              </Link>
            ) : (
              <Link href="/evenements">Tous les événements</Link>
            )}
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {upcomingEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </div>
    </section>
  )
}

export async function MapSection({ texts }: { texts?: SectionTexts }) {
  const groups = await getLocalGroups()
  const displayGroups = groups.slice(0, 3)

  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="h-[500px] w-full overflow-hidden border shadow-lg">
              <GoogleMap groups={groups} />
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="mb-6">
              <h2 className="text-2xl md:text-3xl uppercase text-foreground mb-2">
                <Highlighter action="underline" color="#E73628" strokeWidth={3} animationDuration={600} iterations={1} isView={true}>
                  {texts?.title || "Les EGC près de chez vous"}
                </Highlighter>
              </h2>
              <p className="text-muted-foreground">
                {texts?.subtitle ||
                  "Rejoignez un collectif existant ou lancez une Assemblée citoyenne communale dans votre commune."}
              </p>
            </div>
            <div className="space-y-4">
              {displayGroups.map((group, index) => (
                <LocalGroupCard key={group.id} group={group} index={index} />
              ))}
            </div>
            <div className="mt-4 text-center">
              <Button size="sm" asChild>
                {texts?.button ? (
                  <Link href={texts.button.href} {...linkTargetProps(texts.button)}>
                    {texts.button.label}
                  </Link>
                ) : (
                  <Link href="/groupes-locaux">Tous les collectifs</Link>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

async function LatestNewsSection({ texts }: { texts?: SectionTexts }) {
  const { posts } = await getPosts({ per_page: 3, orderby: "date", order: "desc" })
  if (posts.length === 0) return null
  return <LatestNews posts={posts} title={texts?.title} subtitle={texts?.subtitle} button={texts?.button} />
}

const mapFallback = (
  <section className="py-16 lg:py-24 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 animate-pulse">
          <div className="h-[500px] bg-muted rounded" />
        </div>
        <div className="lg:col-span-1 animate-pulse">
          <div className="h-8 bg-muted rounded w-48 mb-6" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 bg-muted rounded" />
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
)

/** Sections dont le contenu vient du site : ressources, logos, carte, actualités, événements, réseaux. */
export function DynamicBlockView({ block }: { block: DynamicBlock }) {
  const texts = blockTexts(block)
  switch (block.acf_fc_layout) {
    case "ressources":
      return <RessourcesBannerHomepage selection={block.selection} texts={texts} />
    case "partenaires":
      return (
        <Suspense fallback={null}>
          <LogosMarquee title={texts.title} />
        </Suspense>
      )
    case "carte_groupes":
      return (
        <Suspense fallback={mapFallback}>
          <MapSection texts={texts} />
        </Suspense>
      )
    case "actualites":
      return (
        <Suspense fallback={null}>
          <LatestNewsSection texts={texts} />
        </Suspense>
      )
    case "evenements":
      return (
        <Suspense fallback={null}>
          <UpcomingEventsSection texts={texts} />
        </Suspense>
      )
    case "reseaux":
      return (
        <Suspense fallback={null}>
          <SocialFollow texts={texts} />
        </Suspense>
      )
    default:
      return null
  }
}
