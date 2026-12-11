/**
 * URL for a file in public/. Works at the site root and under a sub-path, so
 * the same build runs on GitHub Pages (/portfolio/) and on a custom domain.
 */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL || '/'
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}
