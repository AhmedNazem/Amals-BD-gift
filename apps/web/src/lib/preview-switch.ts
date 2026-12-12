// Sample mode shows the built-in sample gallery and a "coming soon" card at /admin, for a website with no API yet.
// On Vercel it stays on until API_INTERNAL_URL is set, so going live is setting that address and redeploying.
// An explicit NEXT_PUBLIC_STOREFRONT_PREVIEW always wins; away from Vercel it is never switched on by itself.
export function previewFlag(env: Record<string, string | undefined>): string {
  if (env.NEXT_PUBLIC_STOREFRONT_PREVIEW !== undefined) return env.NEXT_PUBLIC_STOREFRONT_PREVIEW;
  return env.VERCEL && !env.API_INTERNAL_URL ? '1' : '';
}
