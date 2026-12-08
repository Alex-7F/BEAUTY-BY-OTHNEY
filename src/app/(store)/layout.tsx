import { AnnouncementBar } from "@/components/layout/announcement-bar"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { CartDrawer } from "@/components/cart/cart-drawer"
import { getActiveCampaign } from "@/lib/constants"

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const campaign = getActiveCampaign()

  return (
    <div className="flex min-h-svh flex-col">
      <AnnouncementBar campaign={campaign} />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
