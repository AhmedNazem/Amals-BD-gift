import type { Language } from '@amal/shared';

/** The day an enquiry arrived, written in the page's language and counted in Baghdad. */
export const enquiryDate = (iso: string, lang: Language) =>
  new Intl.DateTimeFormat(lang === 'ar' ? 'ar-IQ' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Baghdad' }).format(new Date(iso));
