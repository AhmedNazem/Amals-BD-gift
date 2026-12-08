'use client';
import { useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {useTranslation} from 'react-i18next';
import {NoteIllustration} from './note-illustration';
import {isNoteScene} from '@amal/shared/note-scenes';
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
export function NoteLetter({ note: today, onClose,locale,study=false }: { note: DailyNote; onClose: () => void;locale:'en'|'ar';study?:boolean }) {
  const lang=locale,{t}=useTranslation('adminNotes',{lng:lang});
  const [received, setReceived] = useState<DailyNote[] | null>(null);
  const [index, setIndex] = useState(-1);
  const note = received && index >= 0 ? received[index] : today;
  const { body, signature } = noteText(note, lang);
  const dir = arabic.test(body) ? 'rtl' : 'ltr';
  const total = today.total ?? note.position;
  // The last note of the set closes the series: petals, and an invitation from its last paragraph.
  const finale = !note.illustration && ((!!today.total && note.position === today.total) || previewingFinale());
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
    <article className="note-letter" key={note.position} dir={dir} lang={dir === 'rtl' ? 'ar' : 'en'} data-finale={finale || undefined} data-illustrated={isNoteScene(note.illustration)||undefined}>
      <header>
        <span className="note-number">
          {t(study?'reviewPosition':'number',{position:number(note.position,lang),total:number(total,lang)})}
        </span>
        <span>{date(note.day, lang)}</span>
      </header>
      <div className="note-folio">{isNoteScene(note.illustration)&&<div className="note-visual"><NoteIllustration scene={note.illustration} lang={lang}/></div>}<div className="note-reading">
      <h2 id="note-title" tabIndex={-1} data-modal-autofocus className="note-salutation">{t('greeting')}</h2>
      {paragraphs.map((paragraph, p) => (
        <p className="note-body" key={p}>
          {paragraph.split(/\s+/).slice(0,48).map((w, i) => (
            <span className="note-word" key={i} style={{ '--i': Math.min(word++,48) } as CSSProperties}>
              {w}{' '}
            </span>
          ))}
          {paragraph.split(/\s+/).length>48&&<span className="note-word note-word-tail" style={{'--i':48} as CSSProperties}>{paragraph.split(/\s+/).slice(48).join(' ')}</span>}
        </p>
      ))}
      {signature && (
        <p className="note-signature" style={{ '--i': word } as CSSProperties}>
          {signature}
        </p>
      )}
      {finale && (
        <aside className="note-invitation" style={{ '--i': word } as CSSProperties}>
          <span>{t('invitation')}</span>
          <p>
            {invitation ??
              t('invitationPlaceholder')}
          </p>
        </aside>
      )}
      </div></div><footer dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        {!study && (note.position > 1 || (received && index < received.length - 1)) ? (
          <span className="note-browse">
            <button className="text-link" onClick={() => browse(-1)} disabled={index === 0} aria-label={t('earlierLabel')}>
              <ArrowLeft size={15} />
              {t('earlier')}
            </button>
            {received && index < received.length - 1 && (
              <button className="text-link" onClick={() => browse(1)} aria-label={t('nextLabel')}>
                {t('next')}
                <ArrowRight size={15} />
              </button>
            )}
          </span>
        ) : (
          <span />
        )}
        <button className="button dark" onClick={onClose}>
          {t('keep')}
        </button>
      </footer>
    </article>
    </>
  );
}
