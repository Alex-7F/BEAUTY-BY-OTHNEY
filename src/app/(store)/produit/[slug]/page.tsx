import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ChevronDown,
  ChevronRight,
  Scissors,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react"

import { ProductConfigurator } from "@/components/product/product-configurator"
import { ProductGallery } from "@/components/product/product-gallery"
import { ProductCard } from "@/components/product/product-card"
import { formatFCFA } from "@/lib/format"
import {
  getStorefrontProductBySlug,
  getStorefrontProducts,
} from "@/lib/data"
import { getUniverse } from "@/lib/constants"

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getStorefrontProductBySlug(slug)
  if (!product) return { title: "Produit introuvable" }
  return {
    title: product.name,
    description: product.description,
    openGraph: { images: product.images },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getStorefrontProductBySlug(slug)
  if (!product) notFound()

  const universe = getUniverse(product.universe)
  const related = (await getStorefrontProducts())
    .filter(
      (item) =>
        item.universe === product.universe && item.id !== product.id,
    )
    .slice(0, 4)

  const careAdvice =
    product.care_advice ??
    "Nettoyage doux recommandé, à conserver dans son emballage d'origine pour préserver sa qualité."
  const deliveryTimeline =
    product.delivery_timeline ??
    "Expédition sous 48 h. Livraison à Cotonou en 24 h et partout au Bénin en 2 à 4 jours."

  const trust: { icon: typeof Scissors; label: string }[] = [
    {
      icon: Scissors,
      label: product.is_customizable ? "Personnalisable" : "Prêt à porter",
    },
    { icon: ShieldCheck, label: "Paiement Mobile Money" },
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
        <ProductGallery images={product.images} name={product.name} />

        <div className="flex flex-col">
          <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-rose-deep">
            {universe?.label}
          </span>
          <h1 className="mt-2 font-heading text-3xl font-semibold leading-tight sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                className="size-4 fill-champagne text-champagne"
              />
            ))}
            <span className="ml-2 text-xs text-muted-foreground">
              Qualité premium
            </span>
          </div>

          <p className="mt-5 font-heading text-4xl font-semibold text-rose-deep sm:text-5xl">
            {formatFCFA(product.price_fcfa)}
          </p>

          <p className="mt-4 leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          <div className="mt-7">
            <ProductConfigurator product={product} />
          </div>

          <ul className="mt-8 grid gap-3 border-t border-border pt-6 sm:grid-cols-3">
            {trust.map((item) => {
              const Icon = item.icon
              return (
                <li
                  key={item.label}
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <Icon className="size-4 text-rose-deep" />
                  {item.label}
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {/* Accordéons */}
      <div className="mt-12 grid gap-3 sm:grid-cols-2">
        <details className="group rounded-2xl border border-border bg-card p-0">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 px-5 py-3 text-sm font-semibold">
            <span className="flex items-center gap-2">
              <Scissors className="size-4 text-rose-deep" />
              Conseils d&apos;entretien & détails de confection
            </span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          <p className="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted-foreground">
            {careAdvice}
          </p>
        </details>

        <details className="group rounded-2xl border border-border bg-card p-0">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 px-5 py-3 text-sm font-semibold">
            <span className="flex items-center gap-2">
              <Truck className="size-4 text-rose-deep" />
              Délais de livraison au Bénin
            </span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          <p className="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted-foreground">
            {deliveryTimeline}
          </p>
        </details>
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
