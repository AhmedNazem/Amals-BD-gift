'use client';
import { useRef } from 'react';
import { UploadCloud, ArrowUpRight, Eye, Check } from 'lucide-react';
import type { Artwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';

export function ArtworkImageField({image, alt, title, busy, progress, status, upload, onPreview, retry, retryable, uploadError}: {
  image: Artwork['image'] | null;
  alt: string;
  title: string;
  busy: boolean;
  progress: number;
  status: string;
  upload: (file: File) => void;
  onPreview: () => void;
  retry: () => void;
  retryable: boolean;
  uploadError: string;
}) {
  const {t} = useLanguage();
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div className="editor-media">
      <button
        className={`upload-surface ${image ? 'has-image' : ''}`}
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={busy}
      >
        {image ? (
          <>
            <img src={image.detail} alt={alt || t('Artwork preview', 'معاينة العمل')} />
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
        disabled={busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
          e.target.value = '';
        }}
      />
      {uploadError && <p className="form-error" role="alert">{uploadError}</p>}
      {retryable && <button type="button" className="button outline" disabled={busy} onClick={retry}>
        {t('Retry image upload', 'إعادة محاولة رفع الصورة')}</button>}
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
        disabled={!image || !title || busy}
        onClick={onPreview}
      >
        <Eye size={16} />
        {t('Preview privately', 'معاينة خاصة')}
      </button>
    </div>
  );
}
