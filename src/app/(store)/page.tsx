import { Hero } from "@/components/home/hero"
import { UniversesSection } from "@/components/home/universes-section"
import { CampaignSection } from "@/components/home/campaign-section"
import { FeaturedProducts } from "@/components/home/featured-products"
import { Reassurance } from "@/components/home/reassurance"
import {
  getStorefrontActiveCampaign,
  getStorefrontProducts,
} from "@/lib/data"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const [campaign, products] = await Promise.all([
    getStorefrontActiveCampaign(),
    getStorefrontProducts(),
  ])
  const featuredProducts = products.filter((product) => product.is_featured)

  return (
    <>
      <Hero />
      <UniversesSection />
      {campaign?.is_active ? <CampaignSection campaign={campaign} /> : null}
      <FeaturedProducts products={featuredProducts} />
      <Reassurance />
    </>
  )
}
