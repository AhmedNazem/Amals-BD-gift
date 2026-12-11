'use client';
import { useState } from 'react';
import { ArrowUpRight, Copy, Check, Mail, MessageCircle } from 'lucide-react';
import type { Artwork, GallerySettings } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { money, useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';
import { revealEmail } from '@/lib/contact-email';
import { useEmailLink } from './use-email-link';

type Choice = { dimensions: string; price: string };
export function Enquiry({ art, settings, choice }: { art: Artwork; settings: GallerySettings; choice?: Choice }) {
  const { lang, href } = useLanguage();
  const { t } = useTranslation('visitor');
  const [copied, setCopied] = useState(false);
  const url = `${settings.siteUrl || 'http://127.0.0.1:3000'}${href(`/gallery/${art.slug}`)}`;
  const title = pick(lang, art.title, art.titleAr);
  // The chosen size and price travel with the message, so Amal knows what was asked about.
  const message = choice
    ? t('enquiry.messageSize', {
      title, url, size: choice.dimensions || t('collector.originalSize'), price: money(choice.price, art.currency, lang),
    })
    : t('enquiry.message', { title, url });
  const emailLink = useEmailLink(settings.email,
    `?subject=${encodeURIComponent(t('enquiry.subject', { title }))}&body=${encodeURIComponent(message)}`);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(revealEmail(settings.email) || settings.whatsapp || url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="enquiry-block">
      {settings.email ? (
        <a className="button dark" {...emailLink}>
          <Mail size={16} />
          {t('enquiry.email')}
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
          {t('enquiry.whatsapp')}
          <ArrowUpRight size={17} />
        </a>
      ) : (
        <>
          <button className="button dark" disabled>
            {t('enquiry.soon')}
            <ArrowUpRight size={17} />
          </button>
          <p className="fine-print">
            {t('enquiry.soonNote')}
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
          {t('enquiry.whatsappAlternative')}
          <ArrowUpRight size={13} />
        </a>
      )}
      <button className="copy-link" onClick={copy}>
        {copied ? <Check size={13} /> : <Copy size={13} />}{' '}
        {copied
          ? t('enquiry.copied')
          : settings.email ? t('enquiry.copyEmail') : settings.whatsapp || t('enquiry.copyLink')}
      </button>
    </div>
  );
}
