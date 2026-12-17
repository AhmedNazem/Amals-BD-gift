'use client';
import {useMemo,useState} from 'react';
import {noteTokens} from './note-page-layout';
import {useNotePages} from './use-note-pages';
import {NotePageContent} from './note-page-content';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {useTranslation} from 'react-i18next';
import {LetterBouquet} from './letter-bouquet';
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
export function NoteLetter({ note: today, onClose,locale,keepsake=false,study=false }: { note: DailyNote; onClose: () => void;locale:'en'|'ar';keepsake?:boolean;study?:boolean }) {
  const lang=locale,{t}=useTranslation('adminNotes',{lng:lang});
  const [received, setReceived] = useState<DailyNote[] | null>(null);
  const [index, setIndex] = useState(-1);
  const note = received && index >= 0 ? received[index] : today;
  const { body, signature } = noteText(note, lang);
  const dir = arabic.test(body) ? 'rtl' : 'ltr';
  const total = today.total ?? note.position;
  // The last note of the set closes the series: petals, and an invitation from its last paragraph.
  const finale = !keepsake && !note.illustration && ((!!today.total && note.position === today.total) || previewingFinale());
  const tokens=useMemo(()=>{const parts=letterParts(body,finale);return noteTokens(parts.paragraphs,signature,parts.invitation);},[body,signature,finale]);
  const reading=useNotePages(tokens,`${note.position}:${lang}`);
  const browse = async (step: number) => {
    const list = received ?? (await request<{ notes: DailyNote[] }>('notes').then((d) => d.notes).catch(() => null));
    if (!list?.length) return;
    setReceived(list);
    const current = index >= 0 ? index : list.findIndex((n) => n.position === today.position);
    setIndex(Math.min(list.length - 1, Math.max(0, (current < 0 ? list.length - 1 : current) + step)));
  };
  return (
    <>
    {finale && <NotePetals />}
    <article className="note-letter" key={note.position} dir={dir} lang={dir === 'rtl' ? 'ar' : 'en'} data-finale={finale || undefined} data-illustrated data-floral>
      <header>
        <span className="note-number">
          {keepsake?t('bloom.title'):t(study?'reviewPosition':'number',{position:number(note.position,lang),total:number(total,lang)})}
        </span>
        <span>{date(note.day, lang)}</span>
      </header>
      <div className="note-folio">
      <div className="note-visual">
        <LetterBouquet scene={note.illustration} lang={lang}/>
        {isNoteScene(note.illustration)&&<NoteIllustration scene={note.illustration} lang={lang}/>}
      </div>
      <div className="note-reading">
      <h2 id="note-title" tabIndex={-1} data-modal-autofocus className="sr-only note-reading-title">{t('readingTitle')}</h2>
      <div ref={reading.box} className="note-page-box" onKeyDown={event=>{
        if(event.key==='PageDown'||event.key==='PageUp'){event.preventDefault();reading.setIndex(current=>Math.max(0,Math.min(reading.pages.length-1,current+(event.key==='PageDown'?1:-1))));}
      }}>
        <div key={`${note.position}:${lang}:${reading.index}`} className="note-page-live" data-page={reading.index} aria-live="polite" aria-atomic="true">
          <NotePageContent tokens={reading.pages[reading.index]??[]}/>
        </div>
        <div ref={reading.measure} className="note-page-measure" aria-hidden="true"/>
      </div>
      </div></div><footer dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        {reading.pages.length>1&&<nav className="note-page-navigation" aria-label={t('pageNavigation')}>
          <button type="button" className="text-link" disabled={reading.index===0} aria-label={t('previousPage')} onClick={()=>reading.setIndex(n=>n-1)}><ArrowLeft size={17}/></button>
          <span aria-live="polite">{t('pageCount',{page:number(reading.index+1,lang),total:number(reading.pages.length,lang)})}</span>
          <button type="button" className="text-link" disabled={reading.index===reading.pages.length-1} aria-label={t('nextPage')} onClick={()=>reading.setIndex(n=>n+1)}><ArrowRight size={17}/></button>
        </nav>}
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
        <button className="text-link note-return" onClick={onClose}>
          {t('keep')}
        </button>
      </footer>
    </article>
    </>
  );
}
