-- ==========================================================================
--  BEAUTY BY OTHNEY — Seed des données initiales
--  À exécuter dans Supabase > SQL Editor.
--  Idempotent : peut être relancé sans créer de doublons (clé = slug).
-- ==========================================================================

begin;

-- --------------------------------------------------------------------------
--  PRODUITS (16)
-- --------------------------------------------------------------------------
insert into public.products (
  name,
  slug,
  description,
  price_fcfa,
  universe,
  images,
  stock,
  is_featured,
  is_customizable,
  is_visible,
  variants,
  care_advice,
  delivery_timeline,
  created_at
)
values
  (
    'Perruque Lace Front « Aïcha »',
    'perruque-lace-front-aicha',
    'Lace front 100 % cheveux naturels, densité 180 %, confection sur mesure selon votre tour de tête. Un tombé naturel et lumineux pour un rendu indétectable.',
    185000,
    'capillaire',
    array[
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80'
    ],
    6,
    true,
    true,
    true,
    '[
      {"label":"Longueur","options":["18 pouces","22 pouces","24 pouces"]},
      {"label":"Type de lace","options":["Lace front","Lace frontal HD"]}
    ]'::jsonb,
    'Lavez délicatement au shampoing sans sulfate, démêlez des pointes vers les racines et rangez sur un support après séchage à l''air libre.',
    'Confection sur mesure : 5 à 7 jours ouvrés. Livraison Cotonou sous 24 h après finition.',
    '2026-11-20T10:00:00.000Z'::timestamptz
  ),
  (
    'Perruque Body Wave « Nadège »',
    'perruque-body-wave-nadege',
    'Ondulations souples et lumineuses, lace frontal HD invisible. Idéale pour un rendu naturel au quotidien comme pour les grandes occasions.',
    145000,
    'capillaire',
    array[
      'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1000&q=80'
    ],
    9,
    true,
    false,
    true,
    '[
      {"label":"Longueur","options":["20 pouces","24 pouces","26 pouces"]}
    ]'::jsonb,
    'Privilégiez un coiffage à basse température et un masque hydratant tous les 15 jours pour préserver les ondulations.',
    'Expédition sous 48 h. Livraison à Cotonou et Abomey-Calavi en 24 à 48 h.',
    '2026-11-12T10:00:00.000Z'::timestamptz
  ),
  (
    'Kit Soin Capillaire Premium',
    'kit-soin-capillaire-premium',
    'Shampoing hydratant, masque nourrissant et huile de croissance. Formules douces adaptées aux cheveux texturés et aux perruques naturelles.',
    25000,
    'capillaire',
    array[
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1000&q=80'
    ],
    30,
    false,
    false,
    true,
    '[
      {"label":"Contenance","options":["250 ml","500 ml"]}
    ]'::jsonb,
    'Conservez à l''abri de la lumière et utilisez l''huile 2 à 3 fois par semaine sur cuir chevelu sec.',
    'Produit en stock, expédié sous 24 h. Livraison partout au Bénin en 2 à 4 jours.',
    '2026-10-30T10:00:00.000Z'::timestamptz
  ),
  (
    'Perruque Closure Bob « Sèna »',
    'perruque-closure-bob-sena',
    'Bob court et structuré, closure 5x5, coupe nette et moderne. Un classique intemporel qui s''adapte à toutes les morphologies.',
    95000,
    'capillaire',
    array[
      'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80'
    ],
    12,
    false,
    true,
    true,
    '[
      {"label":"Longueur","options":["12 pouces","14 pouces"]},
      {"label":"Type de lace","options":["Closure 5x5","Lace front"]}
    ]'::jsonb,
    'Brossez légèrement avec une brosse souple pour garder la coupe nette et évitez les produits gras sur le lace.',
    'Confection en 4 à 6 jours ouvrés. Livraison Cotonou sous 24 h après finition.',
    '2026-10-18T10:00:00.000Z'::timestamptz
  ),
  (
    'Collier Doré « Reine »',
    'collier-dore-reine',
    'Collier plaqué or 18 carats au design fin et raffiné. S''adapte à toutes les tenues de soirée comme aux looks du quotidien.',
    18000,
    'accessoires',
    array[
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=1000&q=80'
    ],
    22,
    true,
    false,
    true,
    '[
      {"label":"Finition","options":["Or 18 carats","Or rose"]}
    ]'::jsonb,
    'Retirez le bijou avant la douche et rangez-le dans sa pochette pour conserver l''éclat du plaqué or.',
    'Expédition sous 24 h. Livraison Cotonou en 24 h, autres villes en 2 à 4 jours.',
    '2026-11-22T10:00:00.000Z'::timestamptz
  ),
  (
    'Sac à Main Cuir « Adjovi »',
    'sac-a-main-cuir-adjovi',
    'Sac structuré en cuir grainé, finitions dorées et bandoulière amovible. Chic, spacieux et fonctionnel au quotidien.',
    42000,
    'accessoires',
    array[
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80'
    ],
    8,
    true,
    false,
    true,
    '[
      {"label":"Couleur","options":["Noir espresso","Nude","Bordeaux"]}
    ]'::jsonb,
    'Nettoyez avec un chiffon doux et appliquez un baume nourrissant pour cuir tous les 2 à 3 mois.',
    'Expédition sous 48 h. Livraison partout au Bénin en 2 à 4 jours.',
    '2026-11-15T10:00:00.000Z'::timestamptz
  ),
  (
    'Foulard en Soie « Fleur de Coton »',
    'foulard-en-soie-fleur-de-coton',
    'Carré de soie aux motifs floraux délicats. Se porte au cou, dans les cheveux ou noué à un sac pour une touche d''élégance.',
    12000,
    'accessoires',
    array[
      'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80'
    ],
    25,
    false,
    true,
    true,
    '[
      {"label":"Motif","options":["Fleurs","Géométrique","Uni"]}
    ]'::jsonb,
    'Lavage à la main à froid recommandé, séchage à plat et repassage à basse température sur l''envers.',
    'En stock, expédié sous 24 h. Livraison Cotonou en 24 h.',
    '2026-10-25T10:00:00.000Z'::timestamptz
  ),
  (
    'Créoles Dorées « Or Pur »',
    'creoles-dorees-or-pur',
    'Créoles légères et hypoallergéniques, finition or poli. Le détail discret qui illumine le visage.',
    15000,
    'accessoires',
    array[
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=1000&q=80'
    ],
    18,
    false,
    false,
    true,
    '[
      {"label":"Taille","options":["Petite","Moyenne","Grande"]}
    ]'::jsonb,
    'Évitez le contact avec l''eau de mer et les parfums ; un chiffon doux suffit à raviver l''éclat.',
    'En stock, expédié sous 24 h. Livraison partout au Bénin en 2 à 4 jours.',
    '2026-10-10T10:00:00.000Z'::timestamptz
  ),
  (
    'Sac Shopping Personnalisé (lot de 50)',
    'sac-shopping-personnalise',
    'Sacs en papier rigide avec logo et couleurs de votre marque. Personnalisation offerte dès 50 pièces : une vitrine élégante pour vos boutiques.',
    35000,
    'packaging',
    array[
      'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1000&q=80'
    ],
    40,
    true,
    true,
    true,
    '[
      {"label":"Type de support","options":["Papier rigide","Kraft","Carton mat"]},
      {"label":"Quantité","options":["50 pièces","100 pièces","250 pièces"]}
    ]'::jsonb,
    'Stockez à l''abri de l''humidité pour préserver la tenue du papier et des finitions.',
    'BAT (maquette) sous 48 h, production en 5 à 8 jours ouvrés. Livraison partout au Bénin.',
    '2026-11-18T10:00:00.000Z'::timestamptz
  ),
  (
    'Boîte Cadeau Rigide (lot de 20)',
    'boite-cadeau-rigide',
    'Boîtes magnétiques haut de gamme, intérieur satiné. Parfaites pour bijoux, coffrets et cadeaux d''entreprise.',
    28000,
    'packaging',
    array[
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1000&q=80'
    ],
    35,
    true,
    true,
    true,
    '[
      {"label":"Type de support","options":["Boîte rigide","Magnétique","Coffret satiné"]}
    ]'::jsonb,
    'Évitez l''exposition directe au soleil pour préserver les couleurs et le satin intérieur.',
    'Maquette sous 48 h, production en 4 à 6 jours ouvrés. Livraison partout au Bénin.',
    '2026-11-08T10:00:00.000Z'::timestamptz
  ),
  (
    'Emballage Kraft Premium (lot de 100)',
    'emballage-kraft-premium',
    'Pochettes kraft écologiques avec fenêtre et étiquette adhésive. Élégantes et responsables, pour un commerce soucieux de son image.',
    45000,
    'packaging',
    array[
      'https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1000&q=80'
    ],
    20,
    false,
    true,
    true,
    '[
      {"label":"Type de support","options":["Kraft écologique","Papier premium"]}
    ]'::jsonb,
    'Conservez à plat dans un endroit sec ; le kraft peut se déformer sous l''humidité.',
    'Maquette sous 48 h, production en 5 à 7 jours ouvrés. Livraison partout au Bénin.',
    '2026-10-28T10:00:00.000Z'::timestamptz
  ),
  (
    'Rubans & Étiquettes Personnalisés',
    'rubans-etiquettes-personnalises',
    'Rubans satin et étiquettes gravées à votre nom. La touche finale qui transforme un simple emballage en souvenir précieux.',
    15000,
    'packaging',
    array[
      'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=1000&q=80'
    ],
    50,
    false,
    true,
    true,
    '[
      {"label":"Finition","options":["Satin","Velours"]}
    ]'::jsonb,
    'Coupez le ruban avec des ciseaux bien affûtés pour éviter toute effiloche.',
    'Personnalisation sous 3 à 5 jours ouvrés. Livraison partout au Bénin.',
    '2026-10-05T10:00:00.000Z'::timestamptz
  ),
  (
    'Box « Douceur de Maman »',
    'box-douceur-de-maman',
    'Coffret soins, parfum d''ambiance et accessoire. Un hommage tendre à celles qui donnent tout, dans un écrin élégant.',
    55000,
    'box-cadeaux',
    array[
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1000&q=80'
    ],
    14,
    true,
    true,
    true,
    '[
      {"label":"Occasion","options":["Fête des mères","Anniversaire","Remerciement"]}
    ]'::jsonb,
    'Conservez les produits de soin à température ambiante ; vérifiez les date de péremption avant offrande.',
    'Composition en 48 h. Livraison Cotonou en 24 h, autres villes en 2 à 4 jours.',
    '2026-11-25T10:00:00.000Z'::timestamptz
  ),
  (
    'Box « Éclat de Femme »',
    'box-eclat-de-femme',
    'Sélection beauté : soin visage, huile précieuse et bijou doré. Pour rayonner au quotidien et se faire plaisir.',
    38000,
    'box-cadeaux',
    array[
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1000&q=80'
    ],
    16,
    true,
    true,
    true,
    '[
      {"label":"Occasion","options":["Anniversaire","Saint-Valentin","Remerciement"]}
    ]'::jsonb,
    'Testez les soins sur une petite zone avant utilisation ; conservez à l''abri de la chaleur.',
    'Composition en 48 h. Livraison partout au Bénin en 2 à 4 jours.',
    '2026-11-19T10:00:00.000Z'::timestamptz
  ),
  (
    'Box « Noël d''Or »',
    'box-noel-d-or',
    'Édition festive : bougie, chocolats fins et accessoire doré dans un écrin élégant. L''éclat des fêtes, à offrir ou à s''offrir.',
    65000,
    'box-cadeaux',
    array[
      'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1000&q=80'
    ],
    10,
    false,
    true,
    true,
    '[
      {"label":"Occasion","options":["Noël","Fin d''année","Cadeau d''entreprise"]}
    ]'::jsonb,
    'Conservez les chocolats au frais et à l''abri de la lumière pour préserver leurs arômes.',
    'Composition en 48 h. Livraison Cotonou en 24 h, autres villes en 2 à 4 jours.',
    '2026-11-28T10:00:00.000Z'::timestamptz
  ),
  (
    'Box « Demoiselle d''Honneur »',
    'box-demoiselle-d-honneur',
    'Petit coffret raffiné à offrir à vos demoiselles : bijou, ruban et carte personnalisée. Le détail qui les fera se sentir uniques.',
    30000,
    'box-cadeaux',
    array[
      'https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1000&q=80'
    ],
    24,
    false,
    true,
    true,
    '[
      {"label":"Occasion","options":["Mariage","Demoiselle d''honneur","Anniversaire"]}
    ]'::jsonb,
    'Conservez le coffret à l''abri de l''humidité et vérifiez la personnalisation avant la cérémonie.',
    'Composition en 48 h. Livraison partout au Bénin en 2 à 4 jours.',
    '2026-10-12T10:00:00.000Z'::timestamptz
  )
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price_fcfa = excluded.price_fcfa,
  universe = excluded.universe,
  images = excluded.images,
  stock = excluded.stock,
  is_featured = excluded.is_featured,
  is_customizable = excluded.is_customizable,
  is_visible = excluded.is_visible,
  variants = excluded.variants,
  care_advice = excluded.care_advice,
  delivery_timeline = excluded.delivery_timeline;

-- --------------------------------------------------------------------------
--  CAMPAGNE ACTIVE (démo)
-- --------------------------------------------------------------------------
insert into public.campaigns (
  title,
  subtitle,
  slug,
  banner_message,
  banner_image,
  discount_label,
  is_active,
  product_ids
)
values (
  'Collection Capsule « Amour en Or »',
  'Saint-Valentin : coffrets et accessoires dorés pour célébrer l''amour avec éclat.',
  'amour-en-or',
  'Amour en Or — -15 % sur la collection',
  'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1600&q=80',
  '-15% sur la collection',
  true,
  '{}'
)
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  banner_message = excluded.banner_message,
  banner_image = excluded.banner_image,
  discount_label = excluded.discount_label,
  is_active = excluded.is_active;

commit;
