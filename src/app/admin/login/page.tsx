import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react"

import { LoginForm } from "@/components/admin/login-form"
import { getSession } from "@/lib/auth"

export const metadata = {
  title: "Connexion — Espace privé",
  description: "Accès réservé à l'administration de BEAUTY BY OTHNEY.",
  robots: { index: false, follow: false },
}

export default async function AdminLoginPage() {
  const session = await getSession()
  if (session) redirect("/admin")

  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-cream px-4 py-10">
      {/* Décor */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-primary/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -right-24 size-96 rounded-full bg-champagne/20 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Retour à la boutique
        </Link>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-xl shadow-espresso/5 sm:p-9">
          <div className="flex flex-col items-center text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-espresso font-heading text-2xl font-semibold text-champagne">
              B
            </span>
            <p className="mt-4 text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep">
              Beauty by Othney
            </p>
            <h1 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">
              Espace privé
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Connectez-vous pour piloter votre catalogue, vos campagnes et vos
              commandes.
            </p>
          </div>

          <div className="mt-7">
            <LoginForm />
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5" aria-hidden />
            Connexion sécurisée par session chiffrée
          </p>
        </div>

        <div className="mt-4 rounded-2xl border border-dashed border-champagne/60 bg-champagne/10 p-3 text-center text-xs text-espresso/80">
          <p className="inline-flex items-center gap-1.5 font-medium">
            <Sparkles className="size-3.5 text-champagne" aria-hidden />
            Accès de démonstration
          </p>
          <p className="mt-1 font-mono text-[0.7rem] text-espresso">
            admin@beautybyothney.com · admin2025
          </p>
        </div>
      </div>
    </div>
  )
}
