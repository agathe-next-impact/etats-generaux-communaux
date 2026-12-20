"use client"

import Link from "next/link"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

/**
 * Affichée si le contenu WordPress est momentanément injoignable
 * lors d'une première visite (sinon la version en cache est servie).
 */
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="min-h-[70vh] flex items-center justify-center px-4 pt-32 pb-16">
      <div className="max-w-xl text-center space-y-6">
        <h1 className="text-3xl md:text-4xl font-black uppercase">Page momentanément indisponible</h1>
        <p className="text-muted-foreground text-lg">
          Le contenu n&apos;a pas pu être chargé. Réessayez dans quelques instants.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" onClick={() => reset()}>
            <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
            Réessayer
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">Retour à l&apos;accueil</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
