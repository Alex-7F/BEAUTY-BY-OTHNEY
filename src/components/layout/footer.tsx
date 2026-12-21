import Image from "next/image"
import Link from "next/link"
import { Mail, MapPin, MessageCircle, Music2, Phone } from "lucide-react"

import { SITE, UNIVERSES } from "@/lib/constants"
import { buildWhatsAppLink } from "@/lib/whatsapp"

const TIKTOK_URL = "https://www.tiktok.com/@beautybyothney"

export function Footer() {
  return (
    <footer className="mt-20 border-t-4 border-[#FACBF1] bg-espresso text-cream">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Marque */}
          <div className="flex flex-col items-start">
            <Link href="/" className="flex items-center gap-3">
              <Image
                src="/logo.jpeg"
                alt="Beauty by Othney"
                width={56}
                height={56}
                className="h-14 w-14 rounded-full border border-[#EFE6D2] object-cover shadow-sm"
              />
              <span className="flex flex-col leading-none">
                <span className="font-heading text-xl font-semibold tracking-[0.22em]">
                  BEAUTY
                </span>
                <span className="mt-1 text-[0.6rem] tracking-[0.5em] text-cream/60">
                  BY OTHNEY
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs font-heading text-base italic text-primary">
              Style pour tous, en toute occasion
            </p>
            <p className="mt-3 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#FACBF1]">
              GLOW • ÉLÉGANCE • STYLE
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">
              Des créations uniques, pensées pour révéler votre éclat et celui
              de vos proches.
            </p>
            <a
              href={buildWhatsAppLink(
                "Bonjour BEAUTY BY OTHNEY, je souhaite échanger avec vous.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#FACBF1] px-4 py-2 text-sm font-bold text-[#1A1A1A] shadow-md transition-transform hover:scale-105 hover:bg-[#f7b6ec]"
            >
              <MessageCircle className="size-4" />
              Discuter sur WhatsApp
            </a>
          </div>

          {/* Univers */}
          <nav aria-label="Nos univers" className="flex flex-col gap-3">
            <h3 className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#FACBF1]">
              Nos univers
            </h3>
            {UNIVERSES.map((universe) => (
              <Link
                key={universe.slug}
                href={`/univers/${universe.slug}`}
                className="text-sm text-cream/75 transition-colors hover:text-primary"
              >
                {universe.label}
              </Link>
            ))}
          </nav>

          {/* Informations */}
          <div className="flex flex-col gap-3">
            <h3 className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#FACBF1]">
              Contact
            </h3>
            <span className="flex items-start gap-2 text-sm text-cream/75">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              {SITE.location}
            </span>
            <a
              href={`tel:+${SITE.whatsappNumber}`}
              className="flex items-center gap-2 text-sm text-cream/75 transition-colors hover:text-primary"
            >
              <Phone className="size-4 shrink-0" />
              {SITE.phoneDisplay}
            </a>
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-cream/75 transition-colors hover:text-primary"
            >
              <Music2 className="size-4 shrink-0" />
              @beautybyothney
            </a>
            <span className="flex items-center gap-2 text-sm text-cream/75">
              <Mail className="size-4 shrink-0" />
              {SITE.email}
            </span>
            <span className="text-sm text-cream/50">{SITE.hours}</span>
          </div>

          {/* Paiements */}
          <div className="flex flex-col gap-3">
            <h3 className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#FACBF1]">
              Paiements acceptés
            </h3>
            <div className="flex flex-wrap gap-2">
              {SITE.paymentMethods.map((method) => (
                <span
                  key={method}
                  className="rounded-full border border-cream/20 px-3 py-1 text-xs text-cream/80"
                >
                  {method}
                </span>
              ))}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-cream/50">
              Confection sur-mesure &amp; livraison partout au Bénin.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-cream/10 pt-6 text-center text-xs text-cream/50 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} {SITE.name}. Tous droits réservés.
          </p>
          <p>Fait avec soin au Bénin</p>
        </div>
      </div>
    </footer>
  )
}
