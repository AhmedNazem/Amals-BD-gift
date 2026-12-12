import { previewFlag } from './preview-switch';
// The server decides from its own settings when it starts (on Vercel: sample mode until API_INTERNAL_URL is set);
// the browser uses the value the build wrote into it.
export const storefrontPreview =
  (typeof window === 'undefined' ? previewFlag(process.env) : process.env.NEXT_PUBLIC_STOREFRONT_PREVIEW) === '1';
