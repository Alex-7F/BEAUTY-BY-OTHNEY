import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { UNIVERSES } from "@/lib/constants"

export function UniversesSection() {
  return (
    <section
      id="univers"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="max-w-2xl">
        <span className="inline-block rounded-full bg-[#FACBF1] px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-[#1A1A1A]">
          Nos quatre univers
        </span>
        <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Quatre univers, une même exigence
        </h2>
        <p className="mt-3 text-muted-foreground">
          De la chevelure au coffret, explorez un savoir-faire complet pensé
          pour sublimer chaque instant.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {UNIVERSES.map((universe) => (
          <Link
            key={universe.slug}
            href={`/univers/${universe.slug}`}
            className="group relative block aspect-[3/4] overflow-hidden rounded-2xl border-2 border-[#FACBF1] shadow-md transition-all hover:border-[#7FB7BE] hover:shadow-xl"
          >
            <Image
              src={universe.image}
              alt={universe.label}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A]/80 via-[#FACBF1]/30 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-5 text-cream">
              <h3 className="font-heading text-xl font-semibold">
                {universe.label}
              </h3>
              <p className="mt-1 line-clamp-2 text-sm text-cream/80">
                {universe.description}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 self-start rounded-full bg-[#FACBF1] px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-[#1A1A1A] shadow-sm">
                Découvrir
                <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
