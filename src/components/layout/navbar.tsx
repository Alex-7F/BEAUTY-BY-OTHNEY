"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowRight,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  X,
} from "lucide-react"

import { useCart } from "@/components/cart/cart-provider"
import { formatFCFA } from "@/lib/format"
import { PRODUCTS, UNIVERSES } from "@/lib/constants"
import { buildWhatsAppLink } from "@/lib/whatsapp"

export function Navbar() {
  const pathname = usePathname()
  const { count, openCart } = useCart()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [query, setQuery] = useState("")
  const searchRef = useRef<HTMLDivElement>(null)

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return []
    return PRODUCTS.filter(
      (product) =>
        product.name.toLowerCase().includes(term) ||
        product.universe.toLowerCase().includes(term),
    ).slice(0, 6)
  }, [query])

  // Fermeture au clavier + verrouillage scroll du menu mobile.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false)
        setIsSearchOpen(false)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [isMenuOpen])

  // Clic à l'extérieur pour refermer la recherche.
  useEffect(() => {
    if (!isSearchOpen) return
    const onClick = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false)
      }
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [isSearchOpen])

  const openSearch = () => {
    setIsSearchOpen((prev) => !prev)
    setIsMenuOpen(false)
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/65">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Menu mobile */}
          <button
            type="button"
            aria-label="Ouvrir le menu"
            onClick={() => setIsMenuOpen(true)}
            className="rounded-full p-2 text-foreground transition-colors hover:bg-secondary lg:hidden"
          >
            <Menu className="size-5" />
          </button>

          {/* Logo */}
          <Link
            href="/"
            aria-label="BEAUTY BY OTHNEY — Accueil"
            className="group flex items-center gap-3"
          >
            <Image
              src="/logo.jpeg"
              alt="Beauty by Othney"
              width={50}
              height={50}
              className="h-11 w-11 rounded-full border border-[#EFE6D2] object-cover shadow-sm sm:h-12 sm:w-12"
              priority
            />
            <span className="hidden flex-col leading-none sm:flex">
              <span className="font-heading text-lg font-semibold tracking-[0.2em]">
                BEAUTY
              </span>
              <span className="mt-1 text-[0.55rem] font-medium tracking-[0.45em] text-muted-foreground">
                BY OTHNEY
              </span>
            </span>
          </Link>

          {/* Navigation desktop */}
          <nav className="hidden items-center gap-7 lg:flex">
            {UNIVERSES.map((universe) => {
              const href = `/univers/${universe.slug}`
              const isActive = pathname === href
              return (
                <Link
                  key={universe.slug}
                  href={href}
                  className={`relative text-sm font-medium tracking-wide transition-colors hover:text-rose-deep ${
                    isActive ? "text-rose-deep" : "text-foreground/80"
                  }`}
                >
                  {universe.shortLabel}
                  <span
                    className={`absolute -bottom-1.5 left-0 h-px bg-accent transition-all duration-300 ${
                      isActive ? "w-full" : "w-0"
                    }`}
                  />
                </Link>
              )
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Rechercher"
              aria-expanded={isSearchOpen}
              onClick={openSearch}
              className="rounded-full p-2 text-foreground transition-colors hover:bg-secondary"
            >
              <Search className="size-5" />
            </button>
            <button
              type="button"
              aria-label={`Panier (${count} article${count > 1 ? "s" : ""})`}
              onClick={openCart}
              className="relative rounded-full p-2 text-foreground transition-colors hover:bg-secondary"
            >
              <ShoppingBag className="size-5" />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[0.6rem] font-bold text-espresso shadow-sm">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Panneau de recherche */}
        {isSearchOpen && (
          <div
            ref={searchRef}
            className="absolute inset-x-0 top-full border-b border-border bg-background/95 shadow-lg backdrop-blur-md"
          >
            <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
              <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2">
                <Search className="size-4 text-muted-foreground" />
                <input
                  autoFocus
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Rechercher une perruque, un accessoire, une box…"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Fermer la recherche"
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>

              {query.trim() && (
                <div className="mt-3 max-h-[60vh] overflow-y-auto">
                  {results.length === 0 ? (
                    <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                      Aucun résultat pour « {query} ».
                    </p>
                  ) : (
                    <ul className="divide-y divide-border/60">
                      {results.map((product) => (
                        <li key={product.id}>
                          <Link
                            href={`/produit/${product.slug}`}
                            onClick={() => {
                              setIsSearchOpen(false)
                              setQuery("")
                            }}
                            className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-secondary"
                          >
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                              <Image
                                src={product.images[0]}
                                alt={product.name}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">
                                {product.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatFCFA(product.price_fcfa)}
                              </p>
                            </div>
                            <ArrowRight className="size-4 text-muted-foreground" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Tiroir mobile */}
      <div
        aria-hidden={!isMenuOpen}
        className={`fixed inset-0 z-[60] lg:hidden ${
          isMenuOpen ? "" : "pointer-events-none"
        }`}
      >
        <div
          onClick={() => setIsMenuOpen(false)}
          className={`absolute inset-0 bg-espresso/40 backdrop-blur-sm transition-opacity duration-300 ${
            isMenuOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation"
          className={`absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col bg-background shadow-2xl transition-transform duration-300 ease-out ${
            isMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <Link
              href="/"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-3"
            >
              <Image
                src="/logo.jpeg"
                alt="Beauty by Othney"
                width={44}
                height={44}
                className="h-11 w-11 rounded-full border border-[#EFE6D2] object-cover"
              />
              <span className="flex flex-col leading-none">
                <span className="font-heading text-base font-semibold tracking-[0.2em]">
                  BEAUTY
                </span>
                <span className="mt-1 text-[0.55rem] tracking-[0.45em] text-muted-foreground">
                  BY OTHNEY
                </span>
              </span>
            </Link>
            <button
              type="button"
              aria-label="Fermer le menu"
              onClick={() => setIsMenuOpen(false)}
              className="rounded-full p-2 hover:bg-secondary"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav className="flex flex-1 flex-col gap-1 px-4 py-5">
            {UNIVERSES.map((universe) => (
              <Link
                key={universe.slug}
                href={`/univers/${universe.slug}`}
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition-colors hover:bg-secondary"
              >
                {universe.label}
                <ArrowRight className="size-4 text-muted-foreground" />
              </Link>
            ))}
          </nav>

          <div className="border-t border-border px-5 py-5">
            <a
              href={buildWhatsAppLink("Bonjour BEAUTY BY OTHNEY, je souhaite passer commande.")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-espresso transition-colors hover:bg-primary/85"
            >
              <MessageCircle className="size-4" />
              Commander sur WhatsApp
            </a>
          </div>
        </aside>
      </div>
    </>
  )
}
