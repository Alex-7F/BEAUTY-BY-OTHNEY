import type { SeasonalCampaign } from "@/types"

interface AnnouncementBarProps {
  campaign?: SeasonalCampaign & { banner_message?: string }
}

export function AnnouncementBar(_props: AnnouncementBarProps) {
  const message =
    "BEAUTY BY OTHNEY • Beauté, accessoires & packaging au Bénin • Commande directe ou WhatsApp"

  return (
    <div className="bg-espresso text-cream">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-[0.7rem] font-medium tracking-wide sm:text-xs">
        <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 uppercase tracking-[0.12em]">
          {message}
        </span>
      </div>
    </div>
  )
}
