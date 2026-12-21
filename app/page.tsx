export const revalidate = 60

export const metadata = {
  alternates: { canonical: "/" },
}


import { Fragment, Suspense } from "react"
import { Button } from "@/components/ui/button"
import { EventCard } from "@/components/event-card"
import { LocalGroupCard } from "@/components/local-group-card"
import { GoogleMap } from "@/components/google-map"
import { getPosts, getEvents, getLocalGroups, getHomePageData, getArchivePageTitles } from "@/lib/wordpress"
import type { HomePageACF } from "@/lib/wordpress"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Highlighter } from "@/components/ui/highlighter"
import { LatestNews } from "@/components/latest-news"
import { LogosMarquee } from "@/components/logos-marquee"
import { HomeIntro } from "@/components/home/home-intro"
import { SocialFollow } from "@/components/home/social-follow"
import { getSelectedYouTubeVideos, getYouTubeVideos } from "@/lib/embeds"
import { resolveHomeSections, type HomeSection, type SectionTexts } from "@/lib/home-sections"
import { linkTargetProps } from "@/lib/links"
import RessourcesBannerHomepage from "@/components/ressources-banner-homepage"
import { BlockPage, getPageBlocks } from "@/components/blocks/block-page"
import { visibleBlocks } from "@/lib/blocks"

async function UpcomingEvents({ texts }: { texts?: SectionTexts }) {
  const events = await getEvents()

  // Filter for upcoming events (events with future dates)
  const upcomingEvents = events
    .filter((event) => {
      if (!event.acf?.date) return false

      const [day, month, year] = event.acf.date.split("/")
      const eventDate = new Date(Number.parseInt(year), Number.parseInt(month) - 1, Number.parseInt(day))
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      return eventDate >= today
    })
    .slice(0, 3) // Limit to 3 upcoming events

  // Don't render the section if no upcoming events
  if (upcomingEvents.length === 0) {
    return null
  }

  return (
    <section className="py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl text-foreground mb-4">
              <Highlighter
                action="underline"
                color="#E73628"
                strokeWidth={3}
                animationDuration={600}
                iterations={1}
                isView={true}
              >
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

async function MapAndEventsSection({
  acfData,
  texts,
}: {
  acfData?: HomePageACF["section_groupes_evenements"]
  texts?: SectionTexts
}) {
  const groups = await getLocalGroups()

  // Limit to 3 groups
  const displayGroups = groups.slice(0, 3)

  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Map (2/3) */}
          <div className="lg:col-span-2">
            <div className="h-[500px] w-full overflow-hidden border shadow-lg">
              <GoogleMap groups={groups} />
            </div>
          </div>

          {/* Right Column - Local Groups (1/3) */}
          <div className="lg:col-span-1">
            <div className="mb-6">
              <h2 className="text-2xl md:text-3xl uppercase text-foreground mb-2">
                <Highlighter
                  action="underline"
                  color="#E73628"
                  strokeWidth={3}
                  animationDuration={600}
                  iterations={1}
                  isView={true}
                >
                  {texts?.title || acfData?.titre_groupes_locaux || "Les EGC près de chez vous"}
                </Highlighter>
              </h2>
              <p className="text-muted-foreground">
                {texts?.subtitle ||
                  acfData?.soustitre_groupes_locaux ||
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

  if (posts.length === 0) {
    return null
  }

  return <LatestNews posts={posts} title={texts?.title} subtitle={texts?.subtitle} button={texts?.button} />
}

/** Vidéos du carrousel : la sélection faite dans WordPress, sinon les dernières vidéos de la chaîne. */
async function getCarouselVideos(acf?: HomePageACF) {
  const selected = getSelectedYouTubeVideos(acf?.section_videos?.videos)
  if (selected.length > 0) return selected
  return getYouTubeVideos(acf?.section_hero?.playlist_youtube, 5)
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

/**
 * Accueil. L'ordre, la visibilité et les textes des sections se règlent dans WordPress
 * (page Accueil, « Organisation des sections »). Ordre par défaut (note du 19 décembre 2026) :
 * présentation et vidéos, ressources, partenaires, carte des collectifs, actualités,
 * événements à venir, réseaux sociaux.
 */
export default async function HomePage() {
  // Blocs lus en premier : si WordPress est injoignable, l'erreur garde la dernière version publiée
  const homeBlocks = await getPageBlocks("accueil")
  if (homeBlocks.length > 0) return <BlockPage blocks={homeBlocks} pageTitle="Les états généraux communaux" />

  const [homePageData, archiveOptions] = await Promise.all([getHomePageData(), getArchivePageTitles()])
  const acf = homePageData?.acf
  // Page composée de blocs dans WordPress ; sinon, ancien rendu à partir des champs historiques
  const blocks = visibleBlocks(acf?.blocs)
  if (blocks.length > 0) return <BlockPage blocks={blocks} pageTitle="Les états généraux communaux" />

  const sections = resolveHomeSections(acf?.sections_accueil)
  const videos = sections.some((s) => s.id === "presentation") ? await getCarouselVideos(acf) : []
  // Le menu fixe mesure 66 px ; 150 px quand la barre supérieure est affichée
  const showTopbar = archiveOptions?.affichage_de_la_topbar === true

  const renderSection = (section: HomeSection) => {
    switch (section.id) {
      case "presentation":
        return <HomeIntro hero={acf?.section_hero} videosSection={acf?.section_videos} videos={videos} />
      case "ressources":
        return <RessourcesBannerHomepage selection={acf?.ressources_a_la_une} texts={section} />
      case "partenaires":
        return (
          <Suspense fallback={null}>
            <LogosMarquee title={section.title} />
          </Suspense>
        )
      case "carte":
        return (
          <Suspense fallback={mapFallback}>
            <MapAndEventsSection acfData={acf?.section_groupes_evenements} texts={section} />
          </Suspense>
        )
      case "actualites":
        return (
          <Suspense fallback={null}>
            <LatestNewsSection texts={section} />
          </Suspense>
        )
      case "evenements":
        return (
          <Suspense fallback={null}>
            <UpcomingEvents texts={section} />
          </Suspense>
        )
      case "reseaux":
        return (
          <Suspense fallback={null}>
            <SocialFollow texts={section} />
          </Suspense>
        )
    }
  }

  return (
    <div className={`min-h-screen ${showTopbar ? "pt-[150px]" : "pt-[66px]"}`}>
      {sections.map((section) => (
        <Fragment key={section.id}>{renderSection(section)}</Fragment>
      ))}
    </div>
  )
}
