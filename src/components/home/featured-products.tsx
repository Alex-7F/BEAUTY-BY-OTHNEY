import { ProductCard } from "@/components/product/product-card"
import type { Product } from "@/types"

interface FeaturedProductsProps {
  products: Product[]
}

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-rose-deep">
            Sélection de la maison
          </span>
          <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Coups de cœur & Nouveautés
          </h2>
          <p className="mt-3 text-muted-foreground">
            Les pièces les plus désirées du moment, à shopper avant rupture de
            stock.
          </p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
