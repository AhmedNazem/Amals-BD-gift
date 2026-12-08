'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Check, LockKeyhole, Pencil } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { request } from './api';
import {NoteCollectionPreview} from './note-collection-preview';

export function PrivateLetter({ onSaved }: { onSaved: () => void }) {
  const { t, lang } = useLanguage();
  const [letter, setLetter] = useState<{
    letter: string;
    letterAr: string;
    signature: string;
    revision: number;
  } | null>(null);
  const [edit, setEdit] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    request<{ letter: string; letterAr: string; signature: string; revision: number }>('letter')
      .then(setLetter)
      .catch((err) => setError(err.message));
  }, []);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const updated = await request<NonNullable<typeof letter>>('letter', 'PATCH', letter);
      setLetter(updated);
      onSaved();
      setEdit(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please reload.');
    }
    setBusy(false);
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
          <div className="letter-paper">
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

                <label>
                  {t('Signature', 'التوقيع')}
                  <input
                    value={letter.signature}
                    onChange={(e) => setLetter({ ...letter, signature: e.target.value })}
                  />
                </label>
                <button className="button dark" type="submit" disabled={busy}>
                  {t('Save private note', 'احفظي الرسالة الخاصة')}
                  <Check size={15} />
                </button>
              </form>
            ) : (
              <>
                <p className="letter-body">{lang === 'ar' ? letter.letterAr : letter.letter}</p>
                <span className="letter-signature">{letter.signature}</span>
              </>
            )}
          </div>
          <footer>
            <span>
              {t(
                'This note is never included in public gallery pages or previews.',
                'هذه الرسالة لا تظهر أبداً في صفحات المعرض العامة أو المعاينات.',
              )}
            </span>
            <button className="text-link" onClick={() => setEdit(!edit)}>
              <Pencil size={13} />
              {edit ? t('Cancel editing', 'إلغاء التعديل') : t('Edit private note', 'تعديل الرسالة الخاصة')}
            </button>
          </footer>
        </>
      ) : (
        !error && <p role="status">{t('Opening your note…', 'جارٍ فتح رسالتكِ…')}</p>
      )}
    </section>
  );
}

