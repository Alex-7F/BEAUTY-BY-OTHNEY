import type { Metadata, Viewport } from "next"
import { Inter, Playfair_Display } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { CartProvider } from "@/components/cart/cart-provider"
import { Toaster } from "sonner"
import { cn } from "@/lib/utils"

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
  metadataBase: new URL("https://beauty-by-othney.vercel.app"),
  title: {
    default: "BEAUTY BY OTHNEY — Beauté, Accessoires & Packaging au Bénin",
    template: "%s | BEAUTY BY OTHNEY",
  },
  description:
    "Perruques sur-mesure, sacs shopping, box cadeaux et accessoires de mode à Cotonou et partout au Bénin. Commandez directement ou via WhatsApp au +229 01 44 58 69 69.",
  keywords: [
    "perruques Bénin",
    "accessoires beauté Cotonou",
    "packaging personnalisé",
    "box cadeaux Bénin",
    "BEAUTY BY OTHNEY",
  ],
  icons: {
    icon: "/logo.jpg",
    shortcut: "/logo.jpg",
    apple: "/logo.jpg",
  },
  openGraph: {
    title: "BEAUTY BY OTHNEY — Style pour tous, en toute occasion",
    description:
      "Découvrez nos 4 univers : Capillaire, Accessoires, Packaging et Box Cadeaux. Livraison partout au Bénin.",
    url: "https://beauty-by-othney.vercel.app",
    siteName: "BEAUTY BY OTHNEY",
    images: [
      {
        url: "/logo.jpg",
        width: 800,
        height: 800,
        alt: "Logo officiel Beauty by Othney",
      },
    ],
    locale: "fr_BJ",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BEAUTY BY OTHNEY",
    description: "L'élégance sur-mesure, pensée au Bénin.",
    images: ["/logo.jpg"],
  },
}

export const viewport: Viewport = {
  themeColor: "#FCF9F7",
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
