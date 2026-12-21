import Link from "next/link"
import { Sparkles } from "lucide-react"

import type { SeasonalCampaign } from "@/types"

interface AnnouncementBarProps {
  campaign?: SeasonalCampaign & { banner_message?: string }
}

export function AnnouncementBar({ campaign }: AnnouncementBarProps) {
  const isActive = campaign?.is_active === true
  const standardMessage =
    "BEAUTY BY OTHNEY • Beauté, accessoires & packaging au Bénin • Commande directe ou WhatsApp"

  return (
    <div className="border-b border-[#f3b5e8] bg-[#FACBF1] py-2 font-medium text-[#1A1A1A] shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 text-center text-[0.7rem] font-medium tracking-wide sm:text-xs">
        {isActive && campaign ? (
          <Link
            href={`/campagnes/${campaign.slug}`}
            className="group inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 hover:text-[#7FB7BE]"
          >
            <Sparkles className="size-3.5 text-[#1A1A1A]" aria-hidden />
            <span className="uppercase tracking-[0.12em]">
              {campaign.banner_message || campaign.title}
            </span>
            {campaign.discount_label ? (
              <span className="rounded-full bg-[#1A1A1A] px-2 py-0.5 text-[0.65rem] font-semibold text-[#FACBF1]">
                {campaign.discount_label}
              </span>
            ) : null}
            <span className="underline-offset-4 group-hover:underline">
              Découvrir
            </span>
          </Link>
        ) : (
          <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 uppercase tracking-[0.12em]">
            {standardMessage}
          </span>
        )}
      </div>
    </div>
  )
}
