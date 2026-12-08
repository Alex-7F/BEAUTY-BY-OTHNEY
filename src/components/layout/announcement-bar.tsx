import Link from "next/link"
import { Sparkles } from "lucide-react"

import type { SeasonalCampaign } from "@/types"

interface AnnouncementBarProps {
  /** Campagne saisonnière active, si elle existe. */
  campaign?: SeasonalCampaign & { banner_message?: string }
}

export function AnnouncementBar({ campaign }: AnnouncementBarProps) {
  const message = campaign
    ? (campaign.banner_message ?? campaign.title)
    : undefined

  return (
    <div className="bg-espresso text-cream">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-[0.7rem] font-medium tracking-wide sm:text-xs">
        {campaign ? (
          <Link
            href={`/campagnes/${campaign.slug}`}
            className="group inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 hover:text-champagne"
          >
            <Sparkles className="size-3.5 text-champagne" />
            <span className="uppercase tracking-[0.15em]">
              {message}
            </span>
            {campaign.discount_label ? (
              <span className="rounded-full bg-champagne px-2 py-0.5 text-[0.65rem] font-semibold text-espresso">
                {campaign.discount_label}
              </span>
            ) : null}
            <span className="underline-offset-4 group-hover:underline">
              Découvrir
            </span>
          </Link>
        ) : (
          <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
            <Sparkles className="size-3.5 text-champagne" aria-hidden />
            Livraison à Cotonou et partout au Bénin · Commande directe ou
            WhatsApp
          </span>
        )}
      </div>
    </div>
  )
}
