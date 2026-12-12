// Most studio checks play an artist who has been here before: the first-visit welcome would cover the controls
// they test. The welcome itself is checked by verify-studio-welcome.mjs.
export function returningArtist(target) {
  return target.addInitScript(() => localStorage.setItem('studio-welcome-seen', '1'));
}
