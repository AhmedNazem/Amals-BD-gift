'use client';
import { inheritRevealStyle } from '@amal/shared/reveal-style';
import { useState, type FormEvent } from 'react';
import { X, UploadCloud } from 'lucide-react';
import type { AdminArtwork, GallerySettings, Artwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { request } from './api';
import { motionAllowed } from '@/lib/view-transition';
import { ArtworkDetail } from '../artwork-detail';
import { useModalFocus } from '@/lib/use-modal-focus';
import { initialArtworkDraft, type Draft } from './artwork-draft';
import { ArtworkImageField } from './artwork-image-field';
import { ArtworkEditorFields } from './artwork-editor-fields';
import { useArtworkUpload } from './use-artwork-upload';
import { useDraftNavigation } from './use-draft-navigation';
import { LeaveDraftDialog } from './leave-draft-dialog';
import { AnimatePresence } from 'motion/react';
import { ArtworkRevealPreview } from './artwork-reveal-preview';
import { EditorSaveBar } from './editor-save-bar';
import { useFileDrop } from './use-file-drop';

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
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [preview, setPreview] = useState(false);
  const [pendingFocus,setPendingFocus]=useState(false);
  const [initial] = useState(() => JSON.stringify(initialArtworkDraft(art)));
  const upload = useArtworkUpload(processed => {
    setImage(processed);
    setDraft(current => ({ ...current, imageId: processed.id }));
  });
  const busy = saving || upload.busy;
  const choose = (file: File) => { setError(''); upload.upload(file); };
  const dropping = useFileDrop(choose, !busy);
  const navigation = useDraftNavigation(JSON.stringify(draft) !== initial || busy || upload.retryable || pendingFocus);
  const close = () => navigation.leave(onClose);
  useModalFocus(preview, '.private-preview', () => setPreview(false));
  const change = (key: keyof Draft, value: string) => setDraft(current => ({ ...current, [key]: value }));
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setSaving(true);
    setError('');
    try {
      await request(art ? `artworks/${art.id}` : 'artworks', art ? 'PATCH' : 'POST', {
        ...draft,
        ...(art ? { revision: art.revision } : {}),
      });
      setSaved(true);
      await new Promise((done) => setTimeout(done, motionAllowed() ? 750 : 300));
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
      setSaving(false);
    }
  };
  const display: Artwork = {
    ...draft,
    revealStyle: inheritRevealStyle(draft.revealStyle, settings.revealStyle),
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
        <button className="text-link" onClick={close}>
          <X size={17} />
          {t('Close editor', 'إغلاق المحرر')}
        </button>
      </header>
      {/* A new painting starts with its picture; the reveal settings follow once there is something to reveal. */}
      <form onSubmit={save} className="editor-grid" data-new={!art || undefined}>
<ArtworkRevealPreview art={image ? display : null} {...{ draft, setDraft, saving }} onPendingChange={setPendingFocus}
  inherited={settings.revealStyle}/>
        <div className="editor-media-column">
          <ArtworkImageField {...{image, busy, dropping}} preview={upload.preview} progress={upload.progress} status={upload.status}
            upload={choose} retry={upload.retry} retryable={upload.retryable} uploadError={upload.error}
            title={draft.title} alt={draft.alt} onPreview={() => setPreview(true)} />
        </div>
        <ArtworkEditorFields {...{draft, change, setDraft, saving}} />
        <EditorSaveBar {...{draft, saving, saved, error}} hasImage={!!image} uploading={upload.busy} uploadFailed={upload.retryable} onCancel={close} />
      </form>
      {dropping && (
        <div className="drop-veil" aria-hidden="true">
          <div><UploadCloud size={30} /><p>{image ? t('Drop to replace the image', 'أفلتيها لتستبدلي الصورة') : t('Drop your painting to upload it', 'أفلتي لوحتكِ لرفعها')}</p></div>
        </div>
      )}
      {preview && image && (
        <div
          className="private-preview"
          role="dialog"
          aria-modal="true"
          aria-label={t('Private artwork preview', 'معاينة خاصة للعمل')}
        >
          <ArtworkDetail preview art={display} settings={settings} onClose={() => setPreview(false)} />
        </div>
      )}
      <AnimatePresence>{navigation.pending && <LeaveDraftDialog key="leave" stay={navigation.stay} discard={navigation.discard} saving={saving}/>}</AnimatePresence>
    </section>
  );
}
