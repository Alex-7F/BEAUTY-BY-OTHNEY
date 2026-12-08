import type { Product, SeasonalCampaign, UniverseType } from "@/types"
import { WHATSAPP_NUMBER } from "@/lib/whatsapp"

/**
 * Données de démonstration + métadonnées de la boutique.
 * Remplaçables plus tard par une base de données / un CMS.
 */

export interface UniverseMeta {
  slug: UniverseType
  label: string
  shortLabel: string
  description: string
  tagline: string
  image: string
}

export const SITE = {
  name: "BEAUTY BY OTHNEY",
  tagline: "L'élégance sur-mesure, pensée au Bénin.",
  description:
    "Perruques sur mesure, accessoires de mode, packaging personnalisé et box cadeaux d'exception. Commandez directement ou via WhatsApp, livraison à Cotonou et partout au Bénin.",
  location: "Cotonou, Bénin",
  email: "contact@beautybyothney.com",
  phoneDisplay: "+229 01 44 58 69 69",
  whatsappNumber: WHATSAPP_NUMBER,
  paymentMethods: ["MTN MoMo", "Celtiis Cash", "Carte bancaire"],
  hours: "Lun – Sam · 9h à 19h",
} as const

const unsplash = (id: string, w = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const UNIVERSES: UniverseMeta[] = [
  {
    slug: "capillaire",
    label: "Univers Capillaire",
    shortLabel: "Capillaire",
    description:
      "Perruques sur mesure, closures et soins premium pour sublimer votre chevelure.",
    tagline:
      "Chaque perruque est confectionnée à la main, selon votre morphologie et vos envies. Une coiffure d'exception, pensée pour durer.",
    image: unsplash("photo-1522337360788-8b13dee7a37e", 1200),
  },
  {
    slug: "accessoires",
    label: "Univers Accessoires",
    shortLabel: "Accessoires",
    description:
      "Bijoux, sacs et pièces de mode sélectionnés avec soin pour parfaire votre allure.",
    tagline:
      "Des pièces choisies une à une pour rehausser vos tenues et affirmer votre personnalité, du quotidien aux grandes occasions.",
    image: unsplash("photo-1515562141207-7a88fb7ce338", 1200),
  },
  {
    slug: "packaging",
    label: "Univers Packaging",
    shortLabel: "Packaging",
    description:
      "Sacs shopping, boîtes et emballages personnalisés à l'image de votre marque.",
    tagline:
      "Un packaging soigné est la première signature de votre marque. Nous créons des supports élégants, durables et entièrement personnalisés.",
    image: unsplash("photo-1607083206968-13611e3d76db", 1200),
  },
  {
    slug: "box-cadeaux",
    label: "Univers Box Cadeaux",
    shortLabel: "Box Cadeaux",
    description:
      "Coffrets personnalisables pour mariages, anniversaires et événements d'exception.",
    tagline:
      "Offrez bien plus qu'un cadeau : une émotion. Chaque box est composée et parée à la main pour marquer les plus beaux moments.",
    image: unsplash("photo-1549465220-1a8b9238cd48", 1200),
  },
]

export const PRODUCTS: Product[] = [
  // --- Univers Capillaire ---
  {
    id: "cap-001",
    name: "Perruque Lace Front « Aïcha »",
    slug: "perruque-lace-front-aicha",
    description:
      "Lace front 100 % cheveux naturels, densité 180 %, confection sur mesure selon votre tour de tête. Un tombé naturel et lumineux pour un rendu indétectable.",
    price_fcfa: 185000,
    universe: "capillaire",
    images: [
      unsplash("photo-1522337360788-8b13dee7a37e"),
      unsplash("photo-1519699047748-de8e457a634e"),
      unsplash("photo-1522335789203-aabd1fc54bc9"),
    ],
    stock: 6,
    is_featured: true,
    is_customizable: true,
    created_at: "2026-11-20T10:00:00.000Z",
    variants: [
      {
        label: "Longueur",
        options: ["18 pouces", "22 pouces", "24 pouces"],
      },
      {
        label: "Type de lace",
        options: ["Lace front", "Lace frontal HD"],
      },
    ],
    care_advice:
      "Lavez délicatement au shampoing sans sulfate, démêlez des pointes vers les racines et rangez sur un support après séchage à l'air libre.",
    delivery_timeline:
      "Confection sur mesure : 5 à 7 jours ouvrés. Livraison Cotonou sous 24 h après finition.",
  },
  {
    id: "cap-002",
    name: "Perruque Body Wave « Nadège »",
    slug: "perruque-body-wave-nadege",
    description:
      "Ondulations souples et lumineuses, lace frontal HD invisible. Idéale pour un rendu naturel au quotidien comme pour les grandes occasions.",
    price_fcfa: 145000,
    universe: "capillaire",
    images: [
      unsplash("photo-1519699047748-de8e457a634e"),
      unsplash("photo-1522337360788-8b13dee7a37e"),
      unsplash("photo-1580618672591-eb180b1a973f"),
    ],
    stock: 9,
    is_featured: true,
    is_customizable: false,
    created_at: "2026-11-12T10:00:00.000Z",
    variants: [
      {
        label: "Longueur",
        options: ["20 pouces", "24 pouces", "26 pouces"],
      },
    ],
    care_advice:
      "Privilégiez un coiffage à basse température et un masque hydratant tous les 15 jours pour préserver les ondulations.",
    delivery_timeline:
      "Expédition sous 48 h. Livraison à Cotonou et Abomey-Calavi en 24 à 48 h.",
  },
  {
    id: "cap-003",
    name: "Kit Soin Capillaire Premium",
    slug: "kit-soin-capillaire-premium",
    description:
      "Shampoing hydratant, masque nourrissant et huile de croissance. Formules douces adaptées aux cheveux texturés et aux perruques naturelles.",
    price_fcfa: 25000,
    universe: "capillaire",
    images: [
      unsplash("photo-1596462502278-27bfdc403348"),
      unsplash("photo-1522335789203-aabd1fc54bc9"),
      unsplash("photo-1487412720507-e7ab37603c6f"),
    ],
    stock: 30,
    is_featured: false,
    is_customizable: false,
    created_at: "2026-10-30T10:00:00.000Z",
    variants: [
      {
        label: "Contenance",
        options: ["250 ml", "500 ml"],
      },
    ],
    care_advice:
      "Conservez à l'abri de la lumière et utilisez l'huile 2 à 3 fois par semaine sur cuir chevelu sec.",
    delivery_timeline:
      "Produit en stock, expédié sous 24 h. Livraison partout au Bénin en 2 à 4 jours.",
  },
  {
    id: "cap-004",
    name: "Perruque Closure Bob « Sèna »",
    slug: "perruque-closure-bob-sena",
    description:
      "Bob court et structuré, closure 5x5, coupe nette et moderne. Un classique intemporel qui s'adapte à toutes les morphologies.",
    price_fcfa: 95000,
    universe: "capillaire",
    images: [
      unsplash("photo-1580618672591-eb180b1a973f"),
      unsplash("photo-1519699047748-de8e457a634e"),
      unsplash("photo-1522337360788-8b13dee7a37e"),
    ],
    stock: 12,
    is_featured: false,
    is_customizable: true,
    created_at: "2026-10-18T10:00:00.000Z",
    variants: [
      {
        label: "Longueur",
        options: ["12 pouces", "14 pouces"],
      },
      {
        label: "Type de lace",
        options: ["Closure 5x5", "Lace front"],
      },
    ],
    care_advice:
      "Brossez légèrement avec une brosse souple pour garder la coupe nette et évitez les produits gras sur le lace.",
    delivery_timeline:
      "Confection en 4 à 6 jours ouvrés. Livraison Cotonou sous 24 h après finition.",
  },

  // --- Univers Accessoires ---
  {
    id: "acc-001",
    name: "Collier Doré « Reine »",
    slug: "collier-dore-reine",
    description:
      "Collier plaqué or 18 carats au design fin et raffiné. S'adapte à toutes les tenues de soirée comme aux looks du quotidien.",
    price_fcfa: 18000,
    universe: "accessoires",
    images: [
      unsplash("photo-1515562141207-7a88fb7ce338"),
      unsplash("photo-1599643478518-a784e5dc4c8f"),
      unsplash("photo-1601924994987-69e26d50dc26"),
    ],
    stock: 22,
    is_featured: true,
    is_customizable: false,
    created_at: "2026-11-22T10:00:00.000Z",
    variants: [
      {
        label: "Finition",
        options: ["Or 18 carats", "Or rose"],
      },
    ],
    care_advice:
      "Retirez le bijou avant la douche et rangez-le dans sa pochette pour conserver l'éclat du plaqué or.",
    delivery_timeline:
      "Expédition sous 24 h. Livraison Cotonou en 24 h, autres villes en 2 à 4 jours.",
  },
  {
    id: "acc-002",
    name: "Sac à Main Cuir « Adjovi »",
    slug: "sac-a-main-cuir-adjovi",
    description:
      "Sac structuré en cuir grainé, finitions dorées et bandoulière amovible. Chic, spacieux et fonctionnel au quotidien.",
    price_fcfa: 42000,
    universe: "accessoires",
    images: [
      unsplash("photo-1584917865442-de89df76afd3"),
      unsplash("photo-1591561954557-26941169b49e"),
      unsplash("photo-1515562141207-7a88fb7ce338"),
    ],
    stock: 8,
    is_featured: true,
    is_customizable: false,
    created_at: "2026-11-15T10:00:00.000Z",
    variants: [
      {
        label: "Couleur",
        options: ["Noir espresso", "Nude", "Bordeaux"],
      },
    ],
    care_advice:
      "Nettoyez avec un chiffon doux et appliquez un baume nourrissant pour cuir tous les 2 à 3 mois.",
    delivery_timeline:
      "Expédition sous 48 h. Livraison partout au Bénin en 2 à 4 jours.",
  },
  {
    id: "acc-003",
    name: "Foulard en Soie « Fleur de Coton »",
    slug: "foulard-en-soie-fleur-de-coton",
    description:
      "Carré de soie aux motifs floraux délicats. Se porte au cou, dans les cheveux ou noué à un sac pour une touche d'élégance.",
    price_fcfa: 12000,
    universe: "accessoires",
    images: [
      unsplash("photo-1601924994987-69e26d50dc26"),
      unsplash("photo-1487412720507-e7ab37603c6f"),
      unsplash("photo-1515562141207-7a88fb7ce338"),
    ],
    stock: 25,
    is_featured: false,
    is_customizable: true,
    created_at: "2026-10-25T10:00:00.000Z",
    variants: [
      {
        label: "Motif",
        options: ["Fleurs", "Géométrique", "Uni"],
      },
    ],
    care_advice:
      "Lavage à la main à froid recommandé, séchage à plat et repassage à basse température sur l'envers.",
    delivery_timeline:
      "En stock, expédié sous 24 h. Livraison Cotonou en 24 h.",
  },
  {
    id: "acc-004",
    name: "Créoles Dorées « Or Pur »",
    slug: "creoles-dorees-or-pur",
    description:
      "Créoles légères et hypoallergéniques, finition or poli. Le détail discret qui illumine le visage.",
    price_fcfa: 15000,
    universe: "accessoires",
    images: [
      unsplash("photo-1599643478518-a784e5dc4c8f"),
      unsplash("photo-1515562141207-7a88fb7ce338"),
      unsplash("photo-1601924994987-69e26d50dc26"),
    ],
    stock: 18,
    is_featured: false,
    is_customizable: false,
    created_at: "2026-10-10T10:00:00.000Z",
    variants: [
      {
        label: "Taille",
        options: ["Petite", "Moyenne", "Grande"],
      },
    ],
    care_advice:
      "Évitez le contact avec l'eau de mer et les parfums ; un chiffon doux suffit à raviver l'éclat.",
    delivery_timeline:
      "En stock, expédié sous 24 h. Livraison partout au Bénin en 2 à 4 jours.",
  },

  // --- Univers Packaging ---
  {
    id: "pac-001",
    name: "Sac Shopping Personnalisé (lot de 50)",
    slug: "sac-shopping-personnalise",
    description:
      "Sacs en papier rigide avec logo et couleurs de votre marque. Personnalisation offerte dès 50 pièces : une vitrine élégante pour vos boutiques.",
    price_fcfa: 35000,
    universe: "packaging",
    images: [
      unsplash("photo-1591561954557-26941169b49e"),
      unsplash("photo-1607083206968-13611e3d76db"),
      unsplash("photo-1513201099705-a9746e1e201f"),
    ],
    stock: 40,
    is_featured: true,
    is_customizable: true,
    created_at: "2026-11-18T10:00:00.000Z",
    variants: [
      {
        label: "Type de support",
        options: ["Papier rigide", "Kraft", "Carton mat"],
      },
      {
        label: "Quantité",
        options: ["50 pièces", "100 pièces", "250 pièces"],
      },
    ],
    care_advice:
      "Stockez à l'abri de l'humidité pour préserver la tenue du papier et des finitions.",
    delivery_timeline:
      "BAT (maquette) sous 48 h, production en 5 à 8 jours ouvrés. Livraison partout au Bénin.",
  },
  {
    id: "pac-002",
    name: "Boîte Cadeau Rigide (lot de 20)",
    slug: "boite-cadeau-rigide",
    description:
      "Boîtes magnétiques haut de gamme, intérieur satiné. Parfaites pour bijoux, coffrets et cadeaux d'entreprise.",
    price_fcfa: 28000,
    universe: "packaging",
    images: [
      unsplash("photo-1549465220-1a8b9238cd48"),
      unsplash("photo-1513885535751-8b9238bd345a"),
      unsplash("photo-1513201099705-a9746e1e201f"),
    ],
    stock: 35,
    is_featured: true,
    is_customizable: true,
    created_at: "2026-11-08T10:00:00.000Z",
    variants: [
      {
        label: "Type de support",
        options: ["Boîte rigide", "Magnétique", "Coffret satiné"],
      },
    ],
    care_advice:
      "Évitez l'exposition directe au soleil pour préserver les couleurs et le satin intérieur.",
    delivery_timeline:
      "Maquette sous 48 h, production en 4 à 6 jours ouvrés. Livraison partout au Bénin.",
  },
  {
    id: "pac-003",
    name: "Emballage Kraft Premium (lot de 100)",
    slug: "emballage-kraft-premium",
    description:
      "Pochettes kraft écologiques avec fenêtre et étiquette adhésive. Élégantes et responsables, pour un commerce soucieux de son image.",
    price_fcfa: 45000,
    universe: "packaging",
    images: [
      unsplash("photo-1607083206968-13611e3d76db"),
      unsplash("photo-1591561954557-26941169b49e"),
      unsplash("photo-1549465220-1a8b9238cd48"),
    ],
    stock: 20,
    is_featured: false,
    is_customizable: true,
    created_at: "2026-10-28T10:00:00.000Z",
    variants: [
      {
        label: "Type de support",
        options: ["Kraft écologique", "Papier premium"],
      },
    ],
    care_advice:
      "Conservez à plat dans un endroit sec ; le kraft peut se déformer sous l'humidité.",
    delivery_timeline:
      "Maquette sous 48 h, production en 5 à 7 jours ouvrés. Livraison partout au Bénin.",
  },
  {
    id: "pac-004",
    name: "Rubans & Étiquettes Personnalisés",
    slug: "rubans-etiquettes-personnalises",
    description:
      "Rubans satin et étiquettes gravées à votre nom. La touche finale qui transforme un simple emballage en souvenir précieux.",
    price_fcfa: 15000,
    universe: "packaging",
    images: [
      unsplash("photo-1513201099705-a9746e1e201f"),
      unsplash("photo-1513885535751-8b9238bd345a"),
      unsplash("photo-1607083206968-13611e3d76db"),
    ],
    stock: 50,
    is_featured: false,
    is_customizable: true,
    created_at: "2026-10-05T10:00:00.000Z",
    variants: [
      {
        label: "Finition",
        options: ["Satin", "Velours"],
      },
    ],
    care_advice:
      "Coupez le ruban avec des ciseaux bien affûtés pour éviter toute effiloche.",
    delivery_timeline:
      "Personnalisation sous 3 à 5 jours ouvrés. Livraison partout au Bénin.",
  },

  // --- Univers Box Cadeaux ---
  {
    id: "box-001",
    name: "Box « Douceur de Maman »",
    slug: "box-douceur-de-maman",
    description:
      "Coffret soins, parfum d'ambiance et accessoire. Un hommage tendre à celles qui donnent tout, dans un écrin élégant.",
    price_fcfa: 55000,
    universe: "box-cadeaux",
    images: [
      unsplash("photo-1512909006721-3d6018887383"),
      unsplash("photo-1518199266791-5375a83190b7"),
      unsplash("photo-1549465220-1a8b9238cd48"),
    ],
    stock: 14,
    is_featured: true,
    is_customizable: true,
    created_at: "2026-11-25T10:00:00.000Z",
    variants: [
      {
        label: "Occasion",
        options: ["Fête des mères", "Anniversaire", "Remerciement"],
      },
    ],
    care_advice:
      "Conservez les produits de soin à température ambiante ; vérifiez les date de péremption avant offrande.",
    delivery_timeline:
      "Composition en 48 h. Livraison Cotonou en 24 h, autres villes en 2 à 4 jours.",
  },
  {
    id: "box-002",
    name: "Box « Éclat de Femme »",
    slug: "box-eclat-de-femme",
    description:
      "Sélection beauté : soin visage, huile précieuse et bijou doré. Pour rayonner au quotidien et se faire plaisir.",
    price_fcfa: 38000,
    universe: "box-cadeaux",
    images: [
      unsplash("photo-1522335789203-aabd1fc54bc9"),
      unsplash("photo-1512909006721-3d6018887383"),
      unsplash("photo-1487412720507-e7ab37603c6f"),
    ],
    stock: 16,
    is_featured: true,
    is_customizable: true,
    created_at: "2026-11-19T10:00:00.000Z",
    variants: [
      {
        label: "Occasion",
        options: ["Anniversaire", "Saint-Valentin", "Remerciement"],
      },
    ],
    care_advice:
      "Testez les soins sur une petite zone avant utilisation ; conservez à l'abri de la chaleur.",
    delivery_timeline:
      "Composition en 48 h. Livraison partout au Bénin en 2 à 4 jours.",
  },
  {
    id: "box-003",
    name: "Box « Noël d'Or »",
    slug: "box-noel-d-or",
    description:
      "Édition festive : bougie, chocolats fins et accessoire doré dans un écrin élégant. L'éclat des fêtes, à offrir ou à s'offrir.",
    price_fcfa: 65000,
    universe: "box-cadeaux",
    images: [
      unsplash("photo-1513885535751-8b9238bd345a"),
      unsplash("photo-1607344645866-009c320b63e0"),
      unsplash("photo-1549465220-1a8b9238cd48"),
    ],
    stock: 10,
    is_featured: false,
    is_customizable: true,
    created_at: "2026-11-28T10:00:00.000Z",
    variants: [
      {
        label: "Occasion",
        options: ["Noël", "Fin d'année", "Cadeau d'entreprise"],
      },
    ],
    care_advice:
      "Conservez les chocolats au frais et à l'abri de la lumière pour préserver leurs arômes.",
    delivery_timeline:
      "Composition en 48 h. Livraison Cotonou en 24 h, autres villes en 2 à 4 jours.",
  },
  {
    id: "box-004",
    name: "Box « Demoiselle d'Honneur »",
    slug: "box-demoiselle-d-honneur",
    description:
      "Petit coffret raffiné à offrir à vos demoiselles : bijou, ruban et carte personnalisée. Le détail qui les fera se sentir uniques.",
    price_fcfa: 30000,
    universe: "box-cadeaux",
    images: [
      unsplash("photo-1607344645866-009c320b63e0"),
      unsplash("photo-1512909006721-3d6018887383"),
      unsplash("photo-1518199266791-5375a83190b7"),
    ],
    stock: 24,
    is_featured: false,
    is_customizable: true,
    created_at: "2026-10-12T10:00:00.000Z",
    variants: [
      {
        label: "Occasion",
        options: ["Mariage", "Demoiselle d'honneur", "Anniversaire"],
      },
    ],
    care_advice:
      "Conservez le coffret à l'abri de l'humidité et vérifiez la personnalisation avant la cérémonie.",
    delivery_timeline:
      "Composition en 48 h. Livraison partout au Bénin en 2 à 4 jours.",
  },
]

export const CAMPAIGNS: SeasonalCampaign[] = [
  {
    id: "camp-valentine",
    title: "Collection Capsule « Amour en Or »",
    subtitle:
      "Saint-Valentin : coffrets et accessoires dorés pour célébrer l'amour avec éclat.",
    slug: "amour-en-or",
    banner_image: unsplash("photo-1518199266791-5375a83190b7", 1600),
    is_active: true,
    discount_label: "-15% sur la collection",
  },
  {
    id: "camp-rentree",
    title: "Collection « Éclat de Saison »",
    subtitle:
      "Une sélection éphémère renouvelée à chaque grande occasion de l'année.",
    slug: "eclat-de-saison",
    banner_image: unsplash("photo-1487412720507-e7ab37603c6f", 1600),
    is_active: false,
  },
]

/* -------------------------------------------------------------------------- */
/*  Sélecteurs (helpers)                                                      */
/* -------------------------------------------------------------------------- */

export function getActiveCampaign(): SeasonalCampaign | undefined {
  return CAMPAIGNS.find((campaign) => campaign.is_active)
}

export function getCampaignBySlug(
  slug: string,
): SeasonalCampaign | undefined {
  return CAMPAIGNS.find((campaign) => campaign.slug === slug)
}

export function getFeaturedProducts(): Product[] {
  return PRODUCTS.filter((product) => product.is_featured)
}

export function getProductsByUniverse(universe: UniverseType): Product[] {
  return PRODUCTS.filter((product) => product.universe === universe)
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug)
}

export function getUniverse(slug: string): UniverseMeta | undefined {
  return UNIVERSES.find((universe) => universe.slug === slug)
}
