export const revalidate = 60
import {
  PreviewProvider,
  PreviewBanner,
  PreviewContent,
  PreviewTitle,
  PreviewBody,
  PreviewMeta,
  PreviewFeaturedImage,
} from '@/components/preview';
import { fetchPreviewPost, fetchDraftPost, type WPPost } from '@/lib/wordpress-api';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ 
    preview?: string;
    id?: string;
  }>;
}

import { Suspense } from "react"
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
// import { ElectionsMunicipalesSection } from "@/components/elections-municipales-section" // section masquée
import RessourcesBannerHomepage from "@/components/ressources-banner-homepage"

async function UpcomingEvents() {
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
                Événements à venir
              </Highlighter>
            </h2>
            <p className="text-muted-foreground text-lg">Les prochains rendez-vous pour s'engager ensemble</p>
          </div>
          <Button asChild>
            <Link href="/evenements">Tous les événements</Link>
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

async function MapAndEventsSection({ acfData }: { acfData?: HomePageACF["section_groupes_evenements"] }) {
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
                  {acfData?.titre_groupes_locaux || "Les EGC près de chez vous"}
                </Highlighter>
              </h2>
              <p className="text-muted-foreground">
                {acfData?.soustitre_groupes_locaux ||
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
                <Link href="/groupes-locaux">Tous les collectifs</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

async function LatestNewsSection() {
  const { posts } = await getPosts({ per_page: 3, orderby: "date", order: "desc" })

  if (posts.length === 0) {
    return null
  }

  return <LatestNews posts={posts} />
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
 * Ordre de l'accueil (note du 19 décembre 2026) :
 * 1. la démarche et le bouton pour organiser une ACC, avec les vidéos ;
 * 2. les ressources essentielles ;
 * 3. les partenaires, puis la carte des collectifs ;
 * 4. les actualités, les prochains rendez-vous et les réseaux sociaux.
 */
export default async function HomePage() {
  const [homePageData, archiveOptions] = await Promise.all([getHomePageData(), getArchivePageTitles()])
  const acf = homePageData?.acf
  const videos = await getCarouselVideos(acf)
  // Le menu fixe mesure 66 px ; 150 px quand la barre supérieure est affichée
  const showTopbar = archiveOptions?.affichage_de_la_topbar === true

  return (
    <div className={`min-h-screen ${showTopbar ? "pt-[150px]" : "pt-[66px]"}`}>
      <HomeIntro hero={acf?.section_hero} videosSection={acf?.section_videos} videos={videos} />

      <RessourcesBannerHomepage selection={acf?.ressources_a_la_une} />

      {/* Section élections municipales : masquée. Pour la réafficher, importer ElectionsMunicipalesSection et décommenter.
      {acf?.section_municipales && (
        <Suspense>
          <ElectionsMunicipalesSection acfData={acf.section_municipales} />
        </Suspense>
      )}
      */}

      <Suspense fallback={null}>
        <LogosMarquee />
      </Suspense>

      <Suspense fallback={mapFallback}>
        <MapAndEventsSection acfData={acf?.section_groupes_evenements} />
      </Suspense>

      <Suspense fallback={null}>
        <LatestNewsSection />
      </Suspense>

      <Suspense fallback={null}>
        <UpcomingEvents />
      </Suspense>

      <Suspense fallback={null}>
        <SocialFollow />
      </Suspense>
    </div>
  )
}
