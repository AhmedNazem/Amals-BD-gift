'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { LetterBouquet } from './letter-bouquet';
import { Check, LockKeyhole, Pencil } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useAdmin } from './admin-context';
import { request } from './api';
import { ArabicField } from './arabic-field';
import { SaveLabel } from './save-label';
import { LeaveDraftDialog } from './leave-draft-dialog';
import { AnimatePresence } from 'motion/react';
import { useDraftNavigation } from './use-draft-navigation';
import {NoteCollectionPreview} from './note-collection-preview';

type Letter = { letter: string; letterAr: string; signature: string; revision: number };

export function PrivateLetter({ onSaved }: { onSaved: () => void }) {
  const { openKeepsake } = useAdmin();
  const { t, lang } = useLanguage();
  // `saved` is what the studio holds; `letter` is what she is typing. Cancel goes back to `saved`.
  const [saved, setSaved] = useState<Letter | null>(null);
  const [letter, setLetter] = useState<Letter | null>(null);
  const [edit, setEdit] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigation = useDraftNavigation(busy || (edit && JSON.stringify(letter) !== JSON.stringify(saved)));
  useEffect(() => {
    request<Letter>('letter')
      .then((value) => { setSaved(value); setLetter(value); })
      .catch((err) => setError(err.message));
  }, []);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const updated = await request<Letter>('letter', 'PATCH', letter);
      setSaved(updated);
      setLetter(updated);
      onSaved();
      setEdit(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Please reload the page.', 'أعيدي تحميل الصفحة.'));
    }
    setBusy(false);
  };
  const toggle = () => {
    if (edit) { setLetter(saved); setError(''); }
    setEdit(!edit);
  };
  return (
    <section className="letter-admin">
      <NoteCollectionPreview/>
      <div className="letter-private-label">
        <LockKeyhole size={12} />
        {t('JUST FOR THE VERIFIED ARTIST', 'للفنانة المُتحقّق منها فقط')}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {letter ? (
        <>
          <div className="letter-paper" data-bouquet-paper={!edit||undefined}>
            {!edit && <LetterBouquet lang={lang} onOpen={()=>openKeepsake({
              text:letter.letter, textAr:letter.letterAr, signature:letter.signature, signatureAr:letter.signature,
              day:'2026-11-30', position:1, openedAt:null,
            })}/>}
            <div className="letter-copy">
            <span className="eyebrow">{t('NOVEMBER 30, 2026', '٣٠ نوفمبر ٢٠٢٦')}</span>
            <h1>
              {t('A little note,', 'رسالة صغيرة،')}
              <br />
              <em>{t('just for you.', 'لكِ وحدكِ.')}</em>
            </h1>
            {edit ? (
              <form onSubmit={save}>
                <label>
                  {t('Letter', 'الرسالة · إنجليزي')}
                  <textarea
                    aria-label={t('Letter', 'الرسالة · إنجليزي')}
                    required
                    value={letter.letter}
                    onChange={(e) => setLetter({ ...letter, letter: e.target.value })}
                  />
                </label>
                {/* The Arabic page shows this one; empty, it falls back to the English. */}
                <ArabicField multiline label={t('Letter · Arabic', 'الرسالة · عربي')} value={letter.letterAr}
                  onChange={(v) => setLetter({ ...letter, letterAr: v })} maxLength={12000} />
                <label>
                  {t('Signature', 'التوقيع')}
                  <input
                    value={letter.signature}
                    onChange={(e) => setLetter({ ...letter, signature: e.target.value })}
                  />
                </label>
                <button className="button dark" type="submit" disabled={busy} data-state={busy ? 'saving' : undefined}>
                  <SaveLabel state={busy ? 'saving' : 'idle'} idle={t('Save private note', 'احفظي الرسالة الخاصة')}
                    saving={t('Saving…', 'جارٍ الحفظ…')} saved={t('Saved', 'تم الحفظ')} icon={<Check size={15} />} />
                </button>
              </form>
            ) : (
              <>
                <p className="letter-body">{lang === 'ar' ? letter.letterAr || letter.letter : letter.letter}</p>
                <span className="letter-signature">{letter.signature}</span>
              </>
            )}
            </div>
          </div>
          <footer>
            <span>
              {t(
                'This note is never included in public gallery pages or previews.',
                'هذه الرسالة لا تظهر أبداً في صفحات المعرض العامة أو المعاينات.',
              )}
            </span>
            <button className="text-link" onClick={toggle} disabled={busy}>
              <Pencil size={13} />
              {edit ? t('Cancel editing', 'إلغاء التعديل') : t('Edit private note', 'تعديل الرسالة الخاصة')}
            </button>
          </footer>
        </>
      ) : (
        !error && <p role="status">{t('Opening your note…', 'جارٍ فتح رسالتكِ…')}</p>
      )}
      <AnimatePresence>{navigation.pending && <LeaveDraftDialog key="leave" plain stay={navigation.stay} discard={navigation.discard} saving={busy} />}</AnimatePresence>
    </section>
  );
}
