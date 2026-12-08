import type { Metadata } from "next"

import { CartPage } from "@/components/cart/cart-page"

export const metadata: Metadata = {
  title: "Mon panier",
  description:
    "Retrouvez vos articles, personnalisations et options de livraison au Bénin.",
}

export default function PanierPage() {
  return <CartPage />
}
