import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { Highlighter } from "@/components/ui/highlighter"
import { YouTubeGallery } from "@/components/youtube-gallery"
import { getPosts, decodeHtmlEntities, formatDate, type HomePageACF } from "@/lib/wordpress"
import { getYouTubeVideos, parseLinkedInEmbedUrl } from "@/lib/embeds"

/** Vidéo affichée si aucune vidéo n'est renseignée dans ACF (documentaire « Les Doléances ») */
const FALLBACK_VIDEO_ID = "75DPKvfnGac"

interface HeroMediaProps {
  acf: NonNullable<HomePageACF["section_hero"]>
}

/**
 * Hero de la page d'accueil.
 * Desktop : la section occupe la hauteur de l'écran sous l'en-tête (150 px) ; le H1 est posé
 * sur la ligne de flottaison, au-dessus une grille 1/3 (post LinkedIn + dernier article) / 2/3 (vidéo YouTube + vignettes).
 * Mobile : le H1 passe en tête puis les blocs s'empilent.
 */
export async function HeroMedia({ acf }: HeroMediaProps) {
  const linkedinEmbed = parseLinkedInEmbedUrl(acf.post_linkedin)

  const [{ posts }, fetchedVideos] = await Promise.all([
    getPosts({ per_page: 1, orderby: "date", order: "desc" }),
    getYouTubeVideos(acf.playlist_youtube, 3), // 3 vignettes dans la colonne de droite
  ])
  const videos =
    fetchedVideos.length > 0 ? fetchedVideos : [{ videoId: FALLBACK_VIDEO_ID, title: "Les Doléances - Documentaire" }]
  const latestPost = posts[0]

  return (
    <section className="bg-white" aria-labelledby="hero-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 lg:h-[calc(100svh-150px)] lg:min-h-[560px] lg:max-h-[900px]">
        {/* H1 en premier dans le DOM (plan du document, SEO), affiché en bas sur desktop */}
        <div className="lg:order-last shrink-0">
          <h1
            id="hero-title"
            className="text-3xl md:text-5xl xl:text-6xl uppercase leading-tight text-foreground font-black"
          >
            <Highlighter
              action="highlight"
              color="#F4E63C"
              strokeWidth={3}
              animationDuration={800}
              iterations={3}
              padding={8}
              isView={true}
            >
              {acf.titre}
            </Highlighter>
          </h1>
          {acf["sous-titre"] && (
            <p className="mt-3 text-lg md:text-xl text-foreground/80 font-medium">{acf["sous-titre"]}</p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:flex-1 lg:min-h-0">
          {/* 1/3 : deux vignettes empilées */}
          <div className="flex flex-col gap-6 lg:min-h-0">
            {linkedinEmbed ? (
              <div className="flex flex-col h-[420px] lg:h-auto lg:flex-1 lg:min-h-0 rounded-lg border border-border overflow-hidden bg-white shadow-sm">
                <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                  <p className="text-xs font-bold uppercase tracking-wider text-foreground">Sur LinkedIn</p>
                  {acf.page_linkedin && (
                    <a
                      href={acf.page_linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#E73628] hover:underline"
                    >
                      Nous suivre
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      <span className="sr-only">(nouvel onglet)</span>
                    </a>
                  )}
                </div>
                <iframe
                  src={linkedinEmbed}
                  title="Dernier post LinkedIn des États généraux communaux"
                  className="w-full flex-1 min-h-0"
                  allowFullScreen
                />
              </div>
            ) : (
              acf.page_linkedin && (
                <a
                  href={acf.page_linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-center gap-2 p-6 lg:flex-1 lg:min-h-0 rounded-lg border border-border bg-[#F4E63C]/30 hover:bg-[#F4E63C]/50 transition-colors"
                >
                  <span className="text-xs font-bold uppercase tracking-wider">Sur LinkedIn</span>
                  <span className="text-xl font-black uppercase leading-tight">
                    Suivez nos actualités
                    <ArrowUpRight className="inline ml-1 h-5 w-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
                  </span>
                  <span className="sr-only">(nouvel onglet)</span>
                </a>
              )
            )}

            {latestPost && <LatestArticleTile post={latestPost} />}
          </div>

          {/* 2/3 : lecteur principal + vignettes (lecteur chargé au clic) */}
          <YouTubeGallery videos={videos} className="lg:col-span-2 lg:h-full lg:min-h-0" />
        </div>
      </div>
    </section>
  )
}

function LatestArticleTile({ post }: { post: Awaited<ReturnType<typeof getPosts>>["posts"][number] }) {
  const image = post._embedded?.["wp:featuredmedia"]?.[0]
  const category = post._embedded?.["wp:term"]?.[0]?.[0]
  const title = decodeHtmlEntities(post.title.rendered)

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group relative flex flex-col justify-end h-64 lg:h-auto lg:flex-1 lg:min-h-0 rounded-lg overflow-hidden border border-[#E73628] bg-foreground"
    >
      {image?.source_url && (
        <Image
          src={image.source_url}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />

      <div className="relative p-4 space-y-2 text-white">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded bg-[#F4E63C] text-black font-bold uppercase tracking-wide">
            {category?.name ?? "Dernier article"}
          </span>
          <time dateTime={post.date} className="text-white/90">
            {formatDate(post.date)}
          </time>
        </div>
        <p
          className="text-lg font-black uppercase leading-tight line-clamp-3 group-hover:underline"
          style={{ fontFamily: "Raleway, sans-serif" }}
        >
          {title}
        </p>
      </div>
    </Link>
  )
}
