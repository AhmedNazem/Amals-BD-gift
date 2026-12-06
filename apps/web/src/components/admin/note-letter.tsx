'use client';
import { useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { request } from './api';
import { noteText, type DailyNote } from './use-daily-note';
import { letterParts, previewingFinale } from './note-parts';
import { NotePetals } from './note-petals';

const arabic = /[\u0600-\u06FF]/;

function number(value: number, lang: string) {
  return value.toLocaleString(lang === 'ar' ? 'ar-IQ' : 'en-GB');
}
function date(day: string, lang: string) {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-IQ' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(day + 'T12:00:00Z'),
  );
}

/** The opened letter. Words arrive one after another; the signature is written last. Earlier notes can be re-read. */
export function NoteLetter({ note: today, onClose }: { note: DailyNote; onClose: () => void }) {
  const { t, lang } = useLanguage();
  const [received, setReceived] = useState<DailyNote[] | null>(null);
  const [index, setIndex] = useState(-1);
  const note = received && index >= 0 ? received[index] : today;
  const { body, signature } = noteText(note, lang);
  const dir = arabic.test(body) ? 'rtl' : 'ltr';
  const total = today.total ?? note.position;
  // The last note of the set closes the series: petals, and an invitation from its last paragraph.
  const finale = (!!today.total && note.position === today.total) || previewingFinale();
  const { paragraphs, invitation } = letterParts(body, finale);
  const browse = async (step: number) => {
    const list = received ?? (await request<{ notes: DailyNote[] }>('notes').then((d) => d.notes).catch(() => null));
    if (!list?.length) return;
    setReceived(list);
    const current = index >= 0 ? index : list.findIndex((n) => n.position === today.position);
    setIndex(Math.min(list.length - 1, Math.max(0, (current < 0 ? list.length - 1 : current) + step)));
  };
  let word = 0;
  return (
    <>
    {finale && <NotePetals />}
    <article className="note-letter" key={note.position} dir={dir} lang={dir === 'rtl' ? 'ar' : 'en'} data-finale={finale || undefined}>
      <header>
        <span className="note-number">
          {t(`Note ${note.position} of ${total}`, `الرسالة ${number(note.position, lang)} من ${number(total, lang)}`)}
        </span>
        <span>{date(note.day, lang)}</span>
      </header>
      <h2 className="note-salutation">{dir === 'rtl' ? 'إلى أمل،' : 'Dear Amal,'}</h2>
      {paragraphs.map((paragraph, p) => (
        <p className="note-body" key={p}>
          {paragraph.split(/\s+/).map((w, i) => (
            <span className="note-word" key={i} style={{ '--i': word++ } as CSSProperties}>
              {w}{' '}
            </span>
          ))}
        </p>
      ))}
      {signature && (
        <p className="note-signature" style={{ '--i': word } as CSSProperties}>
          {signature}
        </p>
      )}
      {finale && (
        <aside className="note-invitation" style={{ '--i': word } as CSSProperties}>
          <span>{dir === 'rtl' ? 'ودعوة صغيرة' : 'And an invitation'}</span>
          <p>
            {invitation ??
              (dir === 'rtl'
                ? 'هنا تظهر دعوتك: الفقرة الأخيرة من الرسالة الأخيرة.'
                : 'Your invitation appears here: the last paragraph of the last note.')}
          </p>
        </aside>
      )}
      <footer dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        {note.position > 1 || (received && index < received.length - 1) ? (
          <span className="note-browse">
            <button className="text-link" onClick={() => browse(-1)} disabled={index === 0} aria-label={t('Earlier note', 'رسالة سابقة')}>
              <ArrowLeft size={15} />
              {t('Earlier', 'السابقة')}
            </button>
            {received && index < received.length - 1 && (
              <button className="text-link" onClick={() => browse(1)} aria-label={t('Next note', 'الرسالة التالية')}>
                {t('Next', 'التالية')}
                <ArrowRight size={15} />
              </button>
            )}
          </span>
        ) : (
          <span />
        )}
        <button className="button dark" onClick={onClose}>
          {t('Keep it', 'احتفظي بها')}
        </button>
      </footer>
    </article>
    </>
  );
}
