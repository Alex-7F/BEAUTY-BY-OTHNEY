import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronRight, Scissors, ShieldCheck, Star, Truck } from "lucide-react"

import { AddToCart } from "@/components/product/add-to-cart"
import { ProductCard } from "@/components/product/product-card"
import { formatFCFA } from "@/lib/format"
import {
  PRODUCTS,
  getProductBySlug,
  getProductsByUniverse,
  getUniverse,
} from "@/lib/constants"

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }))
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = getProductBySlug(slug)
  if (!product) return { title: "Produit introuvable" }
  return {
    title: product.name,
    description: product.description,
    openGraph: { images: product.images },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = getProductBySlug(slug)
  if (!product) notFound()

  const universe = getUniverse(product.universe)
  const related = getProductsByUniverse(product.universe)
    .filter((item) => item.id !== product.id)
    .slice(0, 4)

  const details: { icon: typeof Scissors; label: string }[] = [
    { icon: Scissors, label: product.is_customizable ? "Personnalisable" : "Prêt à porter" },
    { icon: ShieldCheck, label: "Paiement sécurisé Mobile Money" },
    { icon: Truck, label: "Livraison partout au Bénin" },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <nav
        aria-label="Fil d'ariane"
        className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground"
      >
        <Link href="/" className="hover:text-rose-deep">
          Accueil
        </Link>
        <ChevronRight className="size-3.5" />
        <Link
          href={`/univers/${product.universe}`}
          className="hover:text-rose-deep"
        >
          {universe?.shortLabel}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-14">
        {/* Visuel */}
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-muted">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {product.is_featured && (
            <span className="absolute left-4 top-4 rounded-full bg-champagne px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-espresso">
              Coup de cœur
            </span>
          )}
        </div>

        {/* Informations */}
        <div className="flex flex-col">
          <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-rose-deep">
            {universe?.label}
          </span>
          <h1 className="mt-2 font-heading text-3xl font-semibold leading-tight sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star key={index} className="size-4 fill-champagne text-champagne" />
            ))}
            <span className="ml-2 text-xs text-muted-foreground">
              Qualité premium
            </span>
          </div>

          <p className="mt-5 text-4xl font-semibold text-rose-deep sm:text-5xl">
            {formatFCFA(product.price_fcfa)}
          </p>

          <p className="mt-5 leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          {product.is_customizable && (
            <p className="mt-4 rounded-xl bg-primary/30 px-4 py-3 text-sm text-espresso">
              Cette pièce peut être personnalisée selon vos envies. Notre équipe
              vous accompagne pour une création unique.
            </p>
          )}

          <div className="mt-7">
            <AddToCart product={product} />
          </div>

          <ul className="mt-8 grid gap-3 border-t border-border pt-6 sm:grid-cols-3">
            {details.map((detail) => {
              const Icon = detail.icon
              return (
                <li
                  key={detail.label}
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <Icon className="size-4 text-rose-deep" />
                  {detail.label}
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {/* Suggestions */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
            Vous aimerez aussi
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
