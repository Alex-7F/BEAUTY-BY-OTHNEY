import Image from "next/image"
import Link from "next/link"
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react"

import { buildWhatsAppLink } from "@/lib/whatsapp"

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80"
const HERO_IMAGE_ALT =
  "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=600&q=80"

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Halos décoratifs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-0 size-72 rounded-full bg-primary/70 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-0 size-80 rounded-full bg-accent/15 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 bg-gradient-to-b from-[#FACBF1]/40 via-[#EFE6D2]/25 to-background px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#f3b5e8] bg-[#FACBF1] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#1A1A1A]">
            <Sparkles className="size-3.5 text-[#1A1A1A]" />
            Maison de beauté · Cotonou, Bénin
          </span>

          <h1 className="mt-5 font-heading text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            L&apos;élégance <span className="text-rose-deep">sur-mesure</span>,
            pensée au Bénin.
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
            Perruques d&apos;exception, accessoires raffinés, packaging personnalisé
            et box cadeaux : chaque création est confectionnée avec soin pour
            révéler votre éclat.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="#univers"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FACBF1] px-6 py-3 text-sm font-bold text-[#1A1A1A] shadow-md transition-transform hover:scale-105 hover:bg-[#f7b6ec]"
            >
              Explorer les Univers
              <ArrowRight className="size-4" />
            </Link>
            <a
              href={buildWhatsAppLink(
                "Bonjour BEAUTY BY OTHNEY, je souhaite passer commande.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-espresso/10 bg-background px-6 py-3 text-sm font-semibold text-espresso transition-colors hover:bg-secondary"
            >
              <MessageCircle className="size-4" />
              Commander via WhatsApp
            </a>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-6">
            <div>
              <dt className="font-heading text-xl font-semibold">100 %</dt>
              <dd className="text-xs text-muted-foreground">Sur-mesure</dd>
            </div>
            <div>
              <dt className="font-heading text-xl font-semibold">+200</dt>
              <dd className="text-xs text-muted-foreground">Clientes ravies</dd>
            </div>
            <div>
              <dt className="font-heading text-xl font-semibold">Bénin</dt>
              <dd className="text-xs text-muted-foreground">Livraison</dd>
            </div>
          </dl>
        </div>

        {/* Visuel */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border-4 border-[#FACBF1] shadow-2xl">
            <Image
              src={HERO_IMAGE}
              alt="Univers beauté BEAUTY BY OTHNEY"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 45vw"
              className="object-cover"
            />
          </div>

          <div className="absolute -bottom-6 -left-4 hidden w-40 -rotate-[4deg] overflow-hidden rounded-2xl border-4 border-[#FACBF1] shadow-lg sm:block">
            <div className="relative aspect-square">
              <Image
                src={HERO_IMAGE_ALT}
                alt="Détail d'une création capillaire"
                fill
                sizes="160px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="absolute -right-2 top-6 rounded-2xl border border-[#f3b5e8] bg-[#FACBF1]/95 px-4 py-3 text-espresso shadow-lg backdrop-blur">
            <p className="font-heading text-sm font-semibold">Sur-mesure</p>
            <p className="text-[0.7rem] text-muted-foreground">à votre image</p>
          </div>
        </div>
      </div>
    </section>
  )
}
