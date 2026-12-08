import { Hero } from "@/components/home/hero"
import { UniversesSection } from "@/components/home/universes-section"
import { CampaignSection } from "@/components/home/campaign-section"
import { FeaturedProducts } from "@/components/home/featured-products"
import { Reassurance } from "@/components/home/reassurance"
import { getActiveCampaign, getFeaturedProducts } from "@/lib/constants"

export default function HomePage() {
  const campaign = getActiveCampaign()
  const featuredProducts = getFeaturedProducts()

  return (
    <>
      <Hero />
      <UniversesSection />
      {campaign ? <CampaignSection campaign={campaign} /> : null}
      <FeaturedProducts products={featuredProducts} />
      <Reassurance />
    </>
  )
}
