/** The enquiry link a painting shows: by email, else WhatsApp, or none until the artist sets either in Settings. */
export async function contactLink(base) {
  const { settings } = await (await fetch(base + '/api/v1/gallery')).json();
  return settings.email ? 'Enquire about this piece' : settings.whatsapp ? 'Enquire on WhatsApp' : null;
}
