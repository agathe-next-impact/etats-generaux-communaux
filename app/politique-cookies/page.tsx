export const revalidate = 60

export const metadata = {
  title: "Politique de cookies",
  description: "Les cookies utilisés sur le site des États généraux communaux et comment gérer vos choix.",
  alternates: { canonical: "/politique-cookies" },
}

interface PageProps {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{
        preview?: string;
        id?: string;
    }>;
}

import { getLegalNoticePageData } from "@/lib/wordpress"
import { sanitizeHtml } from "@/lib/sanitize"
import { BlockPage, getPageBlocks } from "@/components/blocks/block-page"


export default async function LegalNoticePage() {
  // Page composée de blocs dans WordPress ; sinon, ancien rendu à partir des champs historiques
  const blocks = await getPageBlocks("politique-cookies")
  if (blocks.length > 0) return <BlockPage blocks={blocks} pageTitle="Politique de cookies" />

    const legalNoticePageData = await getLegalNoticePageData("politique-cookies")
    const acf = legalNoticePageData?.acf?.contenu
    const title = legalNoticePageData?.title.rendered || "Politique de cookies"

    return (
        <div className="min-h-screen bg-background pt-32 pb-12">
            <div className="container mx-auto px-4">
                <h1 className="text-4xl font-bold mb-8">{title}</h1>
                <div className="prose max-w-none">
                    {acf && <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(acf) }} />}
                </div>
            </div>
        </div>
    )
}
