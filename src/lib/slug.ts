/** Génère un slug URL-safe à partir d'un texte libre. */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
}

/** Renvoie un slug unique par rapport à une liste de slugs existants. */
export function uniqueSlug(base: string, existing: Iterable<string>): string {
  const root = slugify(base) || "produit"
  const taken = new Set(existing)
  let slug = root
  let counter = 2
  while (taken.has(slug)) {
    slug = `${root}-${counter}`
    counter += 1
  }
  return slug
}
