import { MessageCircle, Scissors, ShieldCheck, Truck } from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface Pillar {
  icon: LucideIcon
  title: string
  description: string
}

const PILLARS: Pillar[] = [
  {
    icon: Scissors,
    title: "Confection sur-mesure",
    description:
      "Chaque pièce est réalisée selon vos envies, vos mesures et votre style.",
  },
  {
    icon: ShieldCheck,
    title: "Paiement sécurisé Mobile Money",
    description:
      "Réglez en toute confiance via MTN MoMo, Celtiis Cash ou carte bancaire.",
  },
  {
    icon: MessageCircle,
    title: "Service client réactif",
    description:
      "Une équipe disponible sur WhatsApp pour vous conseiller avant et après.",
  },
  {
    icon: Truck,
    title: "Livraison partout au Bénin",
    description:
      "Cotonou et toutes les villes du pays, avec un suivi soigné de commande.",
  },
]

export function Reassurance() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <div className="rounded-3xl border border-border/70 bg-primary/20 px-6 py-10 sm:px-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon
            return (
              <div key={pillar.title} className="flex flex-col items-start">
                <div className="flex size-11 items-center justify-center rounded-full bg-espresso text-champagne">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-3 font-heading text-lg font-semibold">
                  {pillar.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {pillar.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
