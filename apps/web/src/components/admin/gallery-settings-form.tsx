'use client';
import { useState, type FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { request } from './api';
import { ArabicField } from './arabic-field';
import { SaveLabel } from './save-label';
import { LeaveDraftDialog } from './leave-draft-dialog';
import { AnimatePresence } from 'motion/react';
import { useDraftNavigation } from './use-draft-navigation';
import type { GallerySettings } from '@amal/shared';
import { defaultFontPair } from '@amal/shared/font-pairs';
import { FontPairField } from './font-pair-field';
import { ExhibitionRevealField } from './exhibition-reveal-field';

export function GallerySettingsForm({ settings, onSaved }: { settings: GallerySettings; onSaved: () => void }) {
  const { t } = useLanguage();
  const [initial] = useState(() => ({
    ...settings,
    email: settings.email || '',
    whatsapp: settings.whatsapp || '',
    instagram: settings.instagram || '',
    fontPair: settings.fontPair || defaultFontPair,
    revealStyle: settings.revealStyle ?? null,
  }));
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  // Saving remounts the form with the new details, so only edits since the last save count.
  const navigation = useDraftNavigation(busy || (!saved && JSON.stringify(form) !== JSON.stringify(initial)));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await request('settings', 'PATCH', form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2400);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Please try again.', 'حاولي مرة أخرى.'));
    }
    setBusy(false);
  };
  return (
    <section className="settings-admin">
      <header className="section-heading">
        <div>
          <p className="eyebrow">{t('THE LITTLE DETAILS', 'التفاصيل الصغيرة')}</p>
          <h1>{t('Make it yours.', 'اجعليه لكِ.')}</h1>
          <p>{t('Your words, your gallery, your way to connect.', 'كلماتكِ ومعرضكِ وطريقتكِ للتواصل.')}</p>
        </div>
      </header>
      <form onSubmit={submit} className="settings-form">
        <div className="settings-section">
          <span>01</span>
          <div>
            <h2>{t('The gallery', 'المعرض')}</h2>
            <div className="field-pair">
              <label>
                {t('Exhibition title', 'اسم المعرض · إنجليزي')}
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </label>
              <ArabicField label={t('Exhibition title · Arabic', 'اسم المعرض · عربي')} value={form.titleAr} onChange={(v) => setForm({ ...form, titleAr: v })} maxLength={200} />
            </div>
            <label>
              {t('Artist statement', 'نبذة الفنانة · إنجليزي')}
              <textarea
                aria-label={t('Artist statement', 'نبذة الفنانة · إنجليزي')}
                value={form.statement}
                onChange={(e) => setForm({ ...form, statement: e.target.value })}
              />
            </label>
            <ArabicField multiline label={t('Artist statement · Arabic', 'نبذة الفنانة · عربي')} value={form.statementAr} onChange={(v) => setForm({ ...form, statementAr: v })} maxLength={3000} />
          </div>
        </div>
        <div className="settings-section">
          <span>02</span>
          <div>
            <h2>{t('An open conversation', 'باب للتواصل')}</h2>
            <p>
              {t(
                'Visitors write to you through these, outside the site. Leave one empty to keep it hidden.',
                'يراسلكِ الزوار عبر هذه الوسائل، خارج الموقع. اتركي أي وسيلة فارغة لإخفائها.',
              )}
            </p>
            <label>
              {t('Email', 'البريد الإلكتروني')}
              <input
                type="email"
                placeholder={t('Your preferred enquiry email', 'بريدكِ المفضّل للاستفسارات')}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label>
              {t('WhatsApp · international number', 'واتساب · الرقم الدولي')}
              <input
                type="tel"
                placeholder="+964 …"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              />
            </label>
            <label>
              Instagram
              <input
                type="url"
                placeholder="https://instagram.com/…"
                value={form.instagram}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              />
            </label>
          </div>
        </div>
        <FontPairField value={form.fontPair} onChange={(fontPair) => setForm({ ...form, fontPair })} words={form} />
        <ExhibitionRevealField value={form.revealStyle} onChange={(revealStyle) => setForm({ ...form, revealStyle })} />
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <button className="button dark" disabled={busy} type="submit" data-state={saved ? 'saved' : busy ? 'saving' : undefined}>
          <SaveLabel state={saved ? 'saved' : busy ? 'saving' : 'idle'} idle={t('Save gallery details', 'احفظي التفاصيل')}
            saving={t('Saving…', 'جارٍ الحفظ…')} saved={t('Saved', 'تم الحفظ')} icon={<ArrowUpRight size={16} />} />
        </button>
      </form>
      <AnimatePresence>{navigation.pending && <LeaveDraftDialog key="leave" plain stay={navigation.stay} discard={navigation.discard} saving={busy} />}</AnimatePresence>
    </section>
  );
}

