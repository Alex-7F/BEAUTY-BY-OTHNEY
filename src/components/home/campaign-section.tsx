import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"

import type { SeasonalCampaign } from "@/types"

interface CampaignSectionProps {
  campaign: SeasonalCampaign
}

export function CampaignSection({ campaign }: CampaignSectionProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="relative isolate flex min-h-[340px] items-center overflow-hidden rounded-3xl sm:min-h-[420px]">
        <Image
          src={campaign.banner_image}
          alt={campaign.title}
          fill
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso/95 via-espresso/70 to-espresso/20" />

        <div className="max-w-lg px-6 py-10 text-cream sm:px-12 sm:py-14">
          <span className="inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-primary">
            <Sparkles className="size-3.5" />
            Édition éphémère
          </span>
          <h2 className="mt-3 font-heading text-3xl font-semibold leading-tight sm:text-4xl">
            {campaign.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-cream/80 sm:text-base">
            {campaign.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link
              href={`/campagnes/${campaign.slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-espresso transition-colors hover:bg-primary/85"
            >
              Découvrir la collection
              <ArrowRight className="size-4" />
            </Link>
            {campaign.discount_label ? (
              <span className="rounded-full border border-accent/50 bg-background/20 px-3 py-1 text-xs font-medium text-primary">
                {campaign.discount_label}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
