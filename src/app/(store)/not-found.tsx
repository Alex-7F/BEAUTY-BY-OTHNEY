import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="font-heading text-6xl font-semibold text-rose-deep">
        404
      </span>
      <h1 className="mt-4 font-heading text-2xl font-semibold sm:text-3xl">
        Cette page n&apos;existe pas
      </h1>
      <p className="mt-2 text-muted-foreground">
        La création que vous cherchez a peut-être été déplacée ou n&apos;est
        plus disponible.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-espresso/90"
      >
        <ArrowLeft className="size-4" />
        Retour à l&apos;accueil
      </Link>
    </div>
  )
}
