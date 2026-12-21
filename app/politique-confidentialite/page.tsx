export const revalidate = 60

export const metadata = {
  title: "Politique de confidentialité",
  description: "Comment les États généraux communaux collectent et protègent vos données personnelles.",
  alternates: { canonical: "/politique-confidentialite" },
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
  const blocks = await getPageBlocks("politique-confidentialite")
  if (blocks.length > 0) return <BlockPage blocks={blocks} pageTitle="Politique de confidentialité" />

    const legalNoticePageData = await getLegalNoticePageData("politique-confidentialite")
    const acf = legalNoticePageData?.acf?.contenu
    const title = legalNoticePageData?.title.rendered || "Politique de confidentialité"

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
