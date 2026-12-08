import type { Metadata, Viewport } from "next"
import { Inter, Playfair_Display } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { CartProvider } from "@/components/cart/cart-provider"
import { Toaster } from "sonner"
import { cn } from "@/lib/utils"
import { SITE } from "@/lib/constants"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} — Beauté, accessoires & packaging au Bénin`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "perruques Bénin",
    "accessoires beauté Cotonou",
    "packaging personnalisé",
    "box cadeaux Bénin",
    "BEAUTY BY OTHNEY",
  ],
  openGraph: {
    title: SITE.name,
    description: SITE.description,
    locale: "fr_BJ",
    type: "website",
  },
}

export const viewport: Viewport = {
  themeColor: "#FAF8F5",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={cn(inter.variable, playfair.variable, "antialiased")}
    >
      <body>
        <ThemeProvider>
          <CartProvider>
            {children}
            <Toaster
              richColors
              position="top-center"
              toastOptions={{ className: "font-sans" }}
            />
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
