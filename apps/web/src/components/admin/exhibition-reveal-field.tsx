'use client';
import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { RevealStyle } from '@amal/shared/reveal-style';
import { useLanguage } from '@/lib/i18n';
import { PaperPreview } from '../gallery/paper-preview';
import { revealPreviewKey } from '../gallery/reveal-presentation';
import { useAdmin } from './admin-context';
import { RevealStyleControls } from './reveal-style-controls';

/** Section 04 of Settings: the edge and flow every painting reveals with unless it has its own, previewed live. */
export function ExhibitionRevealField({ value, onChange }: { value: RevealStyle | null; onChange: (next: RevealStyle | null) => void }) {
  const { t, lang } = useLanguage();
  const { t: words } = useTranslation('adminReveal');
  const { works } = useAdmin();
  const [replay, setReplay] = useState(0);
  // A painting that follows the default shows it best; otherwise any painting with a picture.
  const sample = works.find((work) => work.image && !work.revealStyle) ?? works.find((work) => work.image);
  const art = sample?.image ? { ...sample, image: sample.image, revealStyle: value } : null;
  return (
    <div className="settings-section exhibition-reveal">
      <span>04</span>
      <div>
        <h2>{t('How paintings arrive', 'كيف تظهر اللوحات')}</h2>
        <p>{t('The edge and flow of every reveal in the menu. A painting can still have its own in its editor.',
          'حافة وانسياب ظهور كل لوحة في القائمة. ويبقى لكل لوحة أن يكون لها إعدادها الخاص من محررها.')}</p>
        <div className="exhibition-reveal-body">
          {art && (
            <div className="exhibition-reveal-stage">
              <PaperPreview key={`${revealPreviewKey(art)}-${replay}`} art={art} alt={(lang === 'ar' && art.altAr) || art.alt} />
              <button type="button" className="text-link" onClick={() => setReplay((count) => count + 1)}>
                <RotateCcw size={15} aria-hidden="true" />{words('replay')}
              </button>
            </div>
          )}
          <RevealStyleControls scope="exhibition" value={value} onChange={onChange} />
        </div>
      </div>
    </div>
  );
}
