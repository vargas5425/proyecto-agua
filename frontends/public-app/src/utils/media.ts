export function resolverUrlMedia(url: string): string {
  if (/^(https?:\/\/|data:|blob:)/i.test(url)) {
    return url;
  }
  const base = import.meta.env.VITE_API_URL || '';
  return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
}