'use client';
import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { AdminArtwork, GallerySettings, Artwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { request } from './api';
import { ArtworkDetail } from '../artwork-detail';
import { useModalFocus } from '@/lib/use-modal-focus';
import { initialArtworkDraft, type Draft } from './artwork-draft';
import { ArtworkImageField } from './artwork-image-field';
import { ArtworkEditorFields } from './artwork-editor-fields';

export function ArtworkEditor({
  art,
  settings,
  onSaved,
  onClose,
}: {
  art?: AdminArtwork;
  settings: GallerySettings;
  onSaved: () => void;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState(() => initialArtworkDraft(art));
  const [image, setImage] = useState(art?.image || null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [progress, setProgress] = useState(0);
  useModalFocus(preview, '.private-preview', () => setPreview(false));
  const change = (key: keyof Draft, value: string) => setDraft((d) => ({ ...d, [key]: value }));
  const upload = async (file: File) => {
    setBusy(true);
    setError('');
    setProgress(0);
    try {
      if (file.size > 12 * 1024 * 1024)
        throw new Error(t('Choose an image smaller than 12 MB.', 'اختاري صورة أصغر من ١٢ ميغابايت.'));
      const post = await request<{ id: string; url: string; fields: Record<string, string> }>(
        'uploads',
        'POST',
        { contentType: file.type },
      );
      const form = new FormData();
      Object.entries(post.fields).forEach(([key, value]) => form.append(key, value));
      form.append('file', file);
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', post.url);
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 85));
        };
        xhr.onload = () =>
          xhr.status >= 200 && xhr.status < 300
            ? resolve()
            : reject(
                new Error(
                  t('Upload failed. Choose the image to retry.', 'تعذّر الرفع. اختاري الصورة للمحاولة مجدداً.'),
                ),
              );
        xhr.onerror = () =>
          reject(new Error(t('Connection lost. Try the upload again.', 'انقطع الاتصال. حاولي الرفع مجدداً.')));
        xhr.send(form);
      });
      setStatus(t('Preparing your image…', 'جارٍ تجهيز الصورة…'));
      const processed = await request<Artwork['image']>(`uploads/${post.id}/complete`, 'POST');
      setImage(processed);
      setDraft((d) => ({ ...d, imageId: processed.id }));
      setProgress(100);
      setStatus(
        t('Image ready. Save your work to keep this change.', 'الصورة جاهزة. احفظي العمل للاحتفاظ بالتغيير.'),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
      setStatus('');
    } finally {
      setBusy(false);
    }
  };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await request(art ? `artworks/${art.id}` : 'artworks', art ? 'PATCH' : 'POST', {
        ...draft,
        ...(art ? { revision: art.revision } : {}),
      });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
      setBusy(false);
    }
  };
  const display: Artwork = {
    ...draft,
    id: art?.id || 'preview',
    slug: art?.slug || 'preview',
    order: art?.order || 0,
    sample: art?.sample || false,
    image: image!,
  };
  return (
    <section className="editor-page">
      <header className="section-heading">
        <div>
          <p className="eyebrow">{t('YOUR COLLECTION', 'أعمالكِ')}</p>
          <h1>{art ? t('A little refinement.', 'لمسة تحسين.') : t('Something new.', 'شيء جديد.')}</h1>
        </div>
        <button className="text-link" onClick={onClose}>
          <X size={17} />
          {t('Close editor', 'إغلاق المحرر')}
        </button>
      </header>
      <form onSubmit={save} className="editor-grid">
        <ArtworkImageField {...{image, busy, progress, status, upload}}
          title={draft.title} alt={draft.alt} onPreview={() => setPreview(true)} />
        <ArtworkEditorFields {...{draft, change, setDraft, error, busy, onClose}} hasImage={!!image} />
      </form>
      {preview && image && (
        <div
          className="private-preview"
          role="dialog"
          aria-modal="true"
          aria-label={t('Private artwork preview', 'معاينة خاصة للعمل')}
        >
          <ArtworkDetail preview art={display} settings={settings} overlay onClose={() => setPreview(false)} />
        </div>
      )}
    </section>
  );
}
