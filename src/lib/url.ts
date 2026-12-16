/** Prefix a site-absolute path ("/en/") with the configured base, without double slashes. */
export function withBase(p: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  return `${base}/${p.replace(/^\/+/, '')}`;
}
