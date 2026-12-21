export const revalidate = 60

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BlockPage } from "@/components/blocks/block-page"
import { visibleBlocks, type EnteteBlock } from "@/lib/blocks"
import { getPageBySlug } from "@/lib/wordpress"
import { stripHtml } from "@/lib/wordpress-format"
import { DEFAULT_OG_IMAGE } from "@/lib/seo"

/**
 * Page WordPress composée de blocs, publiée à son adresse (/slug) sans développement.
 * Les pages qui ont leur propre route (accueil, à propos, contact…) ne passent pas par ici.
 */

/** Pages WordPress servies ailleurs : jamais en double à /slug */
const RESERVED = new Set(["accueil", "actualites"])

interface Props {
  params: Promise<{ slug: string }>
}

async function loadPage(slug: string) {
  if (RESERVED.has(slug) || !/^[a-z0-9-]+$/.test(slug)) return null
  const page = await getPageBySlug(slug)
  const blocks = visibleBlocks(page?.acf?.blocs)
  if (!page || blocks.length === 0) return null
  return { page, blocks }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await loadPage(slug)
  if (!data) notFound()
  const title = stripHtml(data.page.title?.rendered || "")
  const hero = data.blocks.find((b): b is EnteteBlock => b.acf_fc_layout === "entete")
  const description = (hero?.chapeau || stripHtml(data.page.excerpt?.rendered || "")).slice(0, 160) || undefined
  return {
    title,
    description,
    alternates: { canonical: `/${slug}` },
    openGraph: { title, description, type: "website", images: [DEFAULT_OG_IMAGE] },
  }
}

export default async function WordPressBlockPage({ params }: Props) {
  const { slug } = await params
  const data = await loadPage(slug)
  if (!data) notFound()
  return <BlockPage blocks={data.blocks} pageTitle={stripHtml(data.page.title?.rendered || "")} />
}
