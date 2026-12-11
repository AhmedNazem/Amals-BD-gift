/* global btoa, atob, TextEncoder, TextDecoder -- built into browsers and Node 22 */
// Amal's public email leaves the API scrambled, so bots that scan pages or the gallery data for addresses
// find nothing. The website puts it back together only when a visitor reaches for a link to write to her.
const mark = 'mx:';
const flip = (text) => [...text].reverse().join('');
const toBase64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const fromBase64 = (text) => new TextDecoder().decode(Uint8Array.from(atob(text), (c) => c.charCodeAt(0)));

export function hideEmail(email) {
  if (!email || email.startsWith(mark)) return email;
  return mark + toBase64(flip(email));
}

export function revealEmail(hidden) {
  if (!hidden?.startsWith(mark)) return hidden;
  try {
    return flip(fromBase64(hidden.slice(mark.length)));
  } catch {
    return null;
  }
}
