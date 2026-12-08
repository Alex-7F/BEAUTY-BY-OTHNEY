import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronRight } from "lucide-react"

import { ProductCard } from "@/components/product/product-card"
import {
  UNIVERSES,
  getProductsByUniverse,
  getUniverse,
} from "@/lib/constants"

interface UniversePageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return UNIVERSES.map((universe) => ({ slug: universe.slug }))
}

export async function generateMetadata({
  params,
}: UniversePageProps): Promise<Metadata> {
  const { slug } = await params
  const universe = getUniverse(slug)
  if (!universe) return { title: "Univers introuvable" }
  return { title: universe.label, description: universe.description }
}

export default async function UniversePage({ params }: UniversePageProps) {
  const { slug } = await params
  const universe = getUniverse(slug)
  if (!universe) notFound()

  const products = getProductsByUniverse(universe.slug)

  return (
    <div>
      {/* Bannière */}
      <div className="relative isolate flex min-h-[300px] items-end overflow-hidden sm:min-h-[380px]">
        <Image
          src={universe.image}
          alt={universe.label}
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso/95 via-espresso/50 to-espresso/10" />
        <div className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 sm:pb-14">
          <nav
            aria-label="Fil d'ariane"
            className="flex items-center gap-1 text-xs text-cream/70"
          >
            <Link href="/" className="hover:text-champagne">
              Accueil
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="text-cream">{universe.shortLabel}</span>
          </nav>
          <h1 className="mt-3 font-heading text-3xl font-semibold text-cream sm:text-5xl">
            {universe.label}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-cream/80 sm:text-base">
            {universe.description}
          </p>
        </div>
      </div>

      {/* Produits */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="mb-8 text-sm text-muted-foreground">
          {products.length} création{products.length > 1 ? "s" : ""} disponible
          {products.length > 1 ? "s" : ""}
        </p>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-16 text-center">
            <p className="font-heading text-lg">
              Aucune création disponible pour le moment.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Revenez bientôt ou contactez-nous pour une commande sur-mesure.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
