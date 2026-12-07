/**
 * Prefix root-relative asset/document paths with Astro's configured `BASE_URL`
 * so the site works identically at `/` locally and at `/compliance-simulator/`
 * on GitHub Pages.
 *
 * External URLs (`http://`, `https://`, `mailto:`, `tel:`, protocol-relative `//`),
 * data/blob URIs, and in-page hash fragments (`#...`) are returned untouched.
 */
export function withBase(path: string): string {
  if (!path) {
    const rawBase = import.meta.env.BASE_URL || '/';
    return rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  }

  if (/^(https?:\/\/|\/\/|mailto:|tel:|data:|blob:|#)/i.test(path)) {
    return path;
  }

  const rawBase = import.meta.env.BASE_URL || '/';
  const normalizedBase = rawBase === '/' ? '' : rawBase.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (
    normalizedBase &&
    (normalizedPath === normalizedBase || normalizedPath.startsWith(`${normalizedBase}/`))
  ) {
    return normalizedPath;
  }

  return `${normalizedBase}${normalizedPath}`;
}
