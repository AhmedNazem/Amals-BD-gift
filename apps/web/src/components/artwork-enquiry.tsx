'use client';
import { useState } from 'react';
import { ArrowUpRight, Copy, Check, Mail, MessageCircle } from 'lucide-react';
import type { Artwork, GallerySettings } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';

export function Enquiry({ art, settings }: { art: Artwork; settings: GallerySettings }) {
  const { t, lang } = useLanguage();
  const [copied, setCopied] = useState(false);
  const url = `${settings.siteUrl || 'http://127.0.0.1:3000'}/gallery/${art.slug}`;
  const title = lang === 'ar' && art.titleAr ? art.titleAr : art.title;
  const message = t(
    `Hello Amal, I would like to enquire about “${title}”.\n${url}`,
    `مرحباً أمل، أود الاستفسار عن «${title}».\n${url}`,
  );
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(settings.email || settings.whatsapp || url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="enquiry-block">
      {settings.email ? (
        <a
          className="button dark"
          href={`mailto:${settings.email}?subject=${encodeURIComponent(`Artwork enquiry: ${title}`)}&body=${encodeURIComponent(message)}`}
        >
          <Mail size={16} />
          {t('Enquire about this piece', 'استفسري عن هذا العمل')}
          <ArrowUpRight size={17} />
        </a>
      ) : settings.whatsapp ? (
        <a
          className="button dark"
          href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle size={16} />
          {t('Enquire on WhatsApp', 'استفسري عبر واتساب')}
          <ArrowUpRight size={17} />
        </a>
      ) : (
        <>
          <button className="button dark" disabled>
            {t('Enquiries opening soon', 'الاستفسارات قريباً')}
            <ArrowUpRight size={17} />
          </button>
          <p className="fine-print">
            {t(
              'Artist contact details will be added when the collection is ready.',
              'ستُضاف وسائل التواصل عند اكتمال المجموعة.',
            )}
          </p>
        </>
      )}
      {settings.email && settings.whatsapp && (
        <a
          className="text-link"
          href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
        >
          {t('Or send a WhatsApp message', 'أو أرسلي رسالة واتساب')}
          <ArrowUpRight size={13} />
        </a>
      )}
      <button className="copy-link" onClick={copy}>
        {copied ? <Check size={13} /> : <Copy size={13} />}{' '}
        {copied
          ? t('Copied', 'تم النسخ')
          : settings.email || settings.whatsapp || t('Copy artwork link', 'انسخي رابط العمل')}
      </button>
    </div>
  );
}
