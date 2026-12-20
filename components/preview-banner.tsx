import { draftMode } from "next/headers"

/** Bandeau affiché en mode prévisualisation (bouton « Prévisualiser » de WordPress). */
export async function PreviewBanner() {
  const draft = await draftMode()
  if (!draft.isEnabled) return null

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 z-[60] -translate-x-1/2 flex items-center gap-4 rounded-full bg-[#1a1a1a] px-5 py-2.5 text-sm text-white shadow-lg"
    >
      <span className="font-bold">Prévisualisation : contenu non publié</span>
      <a
        href="/api/preview/exit"
        className="rounded-full bg-[#F4E63C] px-3 py-1 font-bold text-black hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        Quitter
      </a>
    </div>
  )
}
