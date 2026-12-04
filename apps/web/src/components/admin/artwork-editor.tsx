'use client';
import { useRef, useState, type FormEvent } from 'react';
import { UploadCloud, ArrowUpRight, Eye, X, Check } from 'lucide-react';
import type { AdminArtwork, GallerySettings, Artwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { request } from './api';
import { ArtworkDetail } from '../artwork-detail';
import { useModalFocus } from '@/lib/use-modal-focus';
type Draft = {
  title: string;
  titleAr: string;
  alt: string;
  altAr: string;
  description: string;
  descriptionAr: string;
  medium: string;
  mediumAr: string;
  sizeOptions: NonNullable<Artwork["sizeOptions"]>;
  dimensions: string;
  price: string;
  currency: string;
  motif: 'rose' | 'leaf' | 'music';
  imageId: string | null;
};
const empty: Draft = {
  title: '',
  titleAr: '',
  alt: '',
  altAr: '',
  description: '',
  descriptionAr: '',
  medium: '',
  mediumAr: '',
  dimensions: '',sizeOptions:[],
  price: '',
  currency: 'USD',
  motif: 'rose',
  imageId: null,
};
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
  const [draft, setDraft] = useState<Draft>(
    art
      ? {
          title: art.title,
          titleAr: art.titleAr,
          alt: art.alt,
          altAr: art.altAr,
          description: art.description,
          descriptionAr: art.descriptionAr,
          medium: art.medium,
          mediumAr: art.mediumAr,
          dimensions: art.dimensions,sizeOptions:art.sizeOptions??[],
          price: art.price,
          currency: art.currency,
          motif: art.motif,
          imageId: art.imageId,
        }
      : empty,
  );
  const [image, setImage] = useState(art?.image || null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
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
        <div className="editor-media">
          <button
            className={`upload-surface ${image ? 'has-image' : ''}`}
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
          >
            {image ? (
              <>
                <img src={image.detail} alt={draft.alt || t('Artwork preview', 'معاينة العمل')} />
                <span>
                  <UploadCloud size={16} />
                  {t('Replace image', 'استبدلي الصورة')}
                </span>
              </>
            ) : (
              <>
                <UploadCloud size={30} />
                <h2>{t('Let’s put it on the wall.', 'لنضعها على الجدار.')}</h2>
                <p>
                  {t(
                    'Choose a JPEG, PNG or WebP. Up to 12 MB.',
                    'اختاري JPEG أو PNG أو WebP. حتى ١٢ ميغابايت.',
                  )}
                </p>
                <span>
                  {t('Choose an image', 'اختاري صورة')}
                  <ArrowUpRight size={15} />
                </span>
              </>
            )}
          </button>
          <input
            ref={fileRef}
            className="file-input"
            aria-label={t('Upload artwork image', 'رفع صورة العمل')}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
              e.target.value = '';
            }}
          />
          {(busy || progress > 0) && (
            <div className="upload-progress" role="status">
              <div>
                <span style={{ width: `${progress}%` }} />
              </div>
              <p>
                {status || `${progress}%`}
                {progress === 100 && <Check size={13} />}
              </p>
            </div>
          )}
          <p className="fine-print">
            {t(
              'The full image and its original proportions are preserved. The current public version stays on display until you publish this edit.',
              'تُحفظ الصورة كاملة بأبعادها الأصلية. تبقى النسخة المنشورة حتى تنشري هذا التعديل.',
            )}
          </p>
          <button
            type="button"
            className="button outline"
            disabled={!image || !draft.title || busy}
            onClick={() => setPreview(true)}
          >
            <Eye size={16} />
            {t('Preview privately', 'معاينة خاصة')}
          </button>
        </div>
        <div className="editor-fields">
          <div className="field-pair">
            <label>
              {t('Title', 'العنوان · إنجليزي')}
              <input
                required
                maxLength={160}
                value={draft.title}
                onChange={(e) => change('title', e.target.value)}
              />
            </label>
          </div>
          <div className="field-pair">
            <label>
              {t('Price', 'السعر')}
              <input
                required
                type="text"
                inputMode="decimal"
                placeholder="180"
                value={draft.price}
                onChange={(e) => change('price', e.target.value)}
              />
            </label>
            <label>
              {t('Currency', 'العملة')}
              <select value={draft.currency} onChange={(e) => change('currency', e.target.value)}>
                {['USD', 'IQD', 'EUR', 'GBP', 'AED', 'SAR', 'KWD', 'BHD', 'JOD'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="field-pair">
            <label>
              {t('Medium', 'الخامة · إنجليزي')}
              <input value={draft.medium} onChange={(e) => change('medium', e.target.value)} />
            </label>
          </div>
          <fieldset className="sizes-editor"><legend>Additional sizes</legend>
          {draft.sizeOptions.map((o,i)=><div key={i}>{(['dimensions','price'] as const).map(k=><label key={k}>{k==='price'?'Total price ('+draft.currency+')':'Size, including units'}<input required value={o[k]} onChange={e=>setDraft(d=>({...d,sizeOptions:d.sizeOptions.map((v,j)=>i===j?{...v,[k]:e.target.value}:v)}))}/></label>)}<button type="button" aria-label={'Remove size '+(i+1)} onClick={()=>setDraft(d=>({...d,sizeOptions:d.sizeOptions.filter((_,j)=>j!==i)}))}>Remove</button></div>)}
          <button type="button" disabled={draft.sizeOptions.length>=20} onClick={()=>setDraft(d=>({...d,sizeOptions:[...d.sizeOptions,{dimensions:'',price:d.price}]}))}>Add a size</button></fieldset>
          <label>
            {t('Dimensions', 'الأبعاد')}
            <input
              placeholder="40 × 60 cm"
              value={draft.dimensions}
              onChange={(e) => change('dimensions', e.target.value)}
            />
          </label>
          <label>
            {t('The story', 'الحكاية · إنجليزي')}
            <textarea
              aria-label={t('The story', 'الحكاية · إنجليزي')}
              maxLength={6000}
              value={draft.description}
              onChange={(e) => change('description', e.target.value)}
            />
          </label>

          <div className="field-pair">
            <label>
              {t('Image description', 'وصف الصورة · إنجليزي')}
              <input
                required
                maxLength={400}
                value={draft.alt}
                onChange={(e) => change('alt', e.target.value)}
              />
            </label>
          </div>
          <p className="fine-print">
            {t(
              'Describe what is visible for visitors using screen readers.',
              'صفي محتوى الصورة لزوار قارئات الشاشة.',
            )}
          </p>
          <label>
            {t('Menu reveal shape', 'شكل ظهور المعاينة')}
            <select value={draft.motif} onChange={(e) => change('motif', e.target.value)}>
              <option value="rose">{t('Rose', 'وردة')}</option>
              <option value="leaf">{t('Leaf', 'ورقة')}</option>
              <option value="music">{t('Melody', 'لحن')}</option>
            </select>
          </label>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <div className="editor-actions">
            <button type="submit" className="button dark" disabled={busy || !image}>
              {busy ? t('Saving…', 'جارٍ الحفظ…') : t('Save draft', 'احفظي المسودة')}
              <ArrowUpRight size={17} />
            </button>
            <button type="button" className="text-link" onClick={onClose}>
              {t('Cancel', 'إلغاء')}
            </button>
          </div>
        </div>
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
