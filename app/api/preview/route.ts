import { NextRequest, NextResponse } from "next/server"
import { draftMode } from "next/headers"
import { safeCompareSecret } from "@/lib/secrets"
import { PREVIEW_COOKIE, fetchPreviewContent, previewPath } from "@/lib/preview"

/**
 * Bouton « Prévisualiser » de WordPress : /api/preview?secret=…&id=…&postType=…
 * Vérifie le secret, active le mode brouillon, note le contenu prévisualisé dans un cookie,
 * puis redirige vers la page publique correspondante.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")
  const postType = searchParams.get("postType") || searchParams.get("post_type") || "post"

  if (!safeCompareSecret(searchParams.get("secret"), process.env.WP_PREVIEW_SECRET)) {
    return NextResponse.json({ message: "Secret de prévisualisation invalide" }, { status: 401 })
  }
  if (!id || !/^\d{1,10}$/.test(id) || !/^[a-z0-9_-]{1,40}$/.test(postType)) {
    return NextResponse.json({ message: "Paramètres de prévisualisation invalides" }, { status: 400 })
  }

  const content = await fetchPreviewContent(Number(id))
  if (!content) {
    return NextResponse.json(
      {
        message:
          "Contenu introuvable. Vérifiez que l'extension WordPress « EGC – Prévisualisation » est activée et que le secret est identique des deux côtés.",
      },
      { status: 404 },
    )
  }

  const draft = await draftMode()
  draft.enable()

  const response = NextResponse.redirect(new URL(previewPath(content.type, content), request.url))
  response.cookies.set(PREVIEW_COOKIE, `${content.type}:${content.id}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60, // une heure
  })
  return response
}
