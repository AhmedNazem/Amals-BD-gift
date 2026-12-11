// Amal's public email travels through the page in a scrambled form, so bots that scan pages for addresses
// find nothing. It is put back together only when a visitor reaches for a link to write to her.
const mark = 'mx:';
const flip = (text: string) => [...text].reverse().join('');
const toBase64 = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const fromBase64 = (text: string) => new TextDecoder().decode(Uint8Array.from(atob(text), (c) => c.charCodeAt(0)));

export function hideEmail(email: string | null): string | null {
  return email ? mark + toBase64(flip(email)) : email;
}

export function revealEmail(hidden: string | null): string | null {
  if (!hidden?.startsWith(mark)) return hidden;
  try {
    return flip(fromBase64(hidden.slice(mark.length)));
  } catch {
    return null;
  }
}
