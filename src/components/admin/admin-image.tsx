/* eslint-disable @next/next/no-img-element */
import { cn } from "cn"

/**
 * Image d'administration volontairement non optimisée : les URLs saisies par
 * la propriétaire peuvent provenir de n'importe quel hébergeur, ce qui ne doit
 * jamais casser l'interface. Le site public conserve `next/image`.
 */
export function AdminImage({
  src,
  alt,
  className,
}: {
  src?: string
  alt: string
  className?: string
}) {
  if (!src) {
    return <span className={cn("block bg-muted", className)} aria-hidden />
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={className}
    />
  )
}
