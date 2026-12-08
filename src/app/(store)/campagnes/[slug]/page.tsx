import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronRight, Sparkles } from "lucide-react"

import { ProductCard } from "@/components/product/product-card"
import {
  getStorefrontCampaignBySlug,
  getStorefrontProducts,
} from "@/lib/data"

interface CampaignPageProps {
  params: Promise<{ slug: string }>
}

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: CampaignPageProps): Promise<Metadata> {
  const { slug } = await params
  const campaign = await getStorefrontCampaignBySlug(slug)
  if (!campaign) return { title: "Collection introuvable" }
  return { title: campaign.title, description: campaign.subtitle }
}

export default async function CampaignPage({ params }: CampaignPageProps) {
  const { slug } = await params
  const campaign = await getStorefrontCampaignBySlug(slug)
  if (!campaign) notFound()

  const allProducts = await getStorefrontProducts()
  const byId = new Map(allProducts.map((product) => [product.id, product]))
  const products =
    campaign.product_ids.length > 0
      ? campaign.product_ids.flatMap((id) => {
          const product = byId.get(id)
          return product ? [product] : []
        })
      : allProducts.filter((product) => product.is_featured)

  return (
    <div>
      <div className="relative isolate flex min-h-[320px] items-end overflow-hidden sm:min-h-[420px]">
        <Image
          src={campaign.banner_image}
          alt={campaign.title}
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
            <span className="text-cream">Collections</span>
          </nav>
          <span className="mt-3 inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-champagne">
            <Sparkles className="size-3.5" />
            Édition éphémère
            {campaign.discount_label ? ` · ${campaign.discount_label}` : ""}
          </span>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-cream sm:text-5xl">
            {campaign.title}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-cream/80 sm:text-base">
            {campaign.subtitle}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
          Les pièces de la collection
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  )
}
