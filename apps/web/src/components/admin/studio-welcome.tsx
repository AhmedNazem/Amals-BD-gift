'use client';
import { useState } from 'react';
import { DoorOpen, ImagePlus, Palette } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useModalFocus } from '@/lib/use-modal-focus';
import { useIsPresent } from 'motion/react';
import * as m from 'motion/react-m';
import { rise, veil } from '@/lib/motion';

const seen = 'studio-welcome-seen';

/** Whether to greet her with the welcome: once, on her first visit, or again when the address asks with ?welcome. */
export function useStudioWelcome() {
  const [open, setOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    try { return new URLSearchParams(location.search).has('welcome') || !localStorage.getItem(seen); } catch { return false; }
  });
  const close = () => {
    try { localStorage.setItem(seen, '1'); } catch { /* Private browsing may refuse storage; the welcome just returns next time. */ }
    setOpen(false);
  };
  return { open, close };
}

/** Three short pages that show her around her studio the first time she arrives. */
export function StudioWelcome({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [step, setStep] = useState(0);
  const present = useIsPresent();
  useModalFocus(present, '.studio-welcome', onClose);
  const pages = [
    { icon: <Palette size={26} />, title: t('This is your studio.', 'هذا مرسمكِ.'),
      text: t('Everything here is private to you. The paintings you add stay drafts until you choose to publish them.', 'كل ما هنا خاص بكِ. اللوحات التي تضيفينها تبقى مسودات حتى تختاري نشرها.') },
    { icon: <ImagePlus size={26} />, title: t('Add a painting.', 'أضيفي لوحة.'),
      text: t('Add its picture, give it a title and a price, and choose how it blooms into view for visitors.', 'أضيفي صورتها، وأعطيها عنواناً وسعراً، واختاري كيف تتفتّح أمام الزوار.') },
    { icon: <DoorOpen size={26} />, title: t('Make the room yours.', 'اجعلي القاعة لكِ.'),
      text: t('Gallery details hold your words and the ways visitors can write to you. Room Studio arranges the walls.', 'تفاصيل المعرض تحمل كلماتكِ والطرق التي يراسلكِ بها الزوار. تصميم المرسم يرتّب الجدران.') },
  ];
  const page = pages[step], last = step === pages.length - 1;
  return (
    // The welcome waits a moment, so she sees her studio first.
    <m.div className="confirmation-backdrop studio-welcome-backdrop" {...veil}
      animate={{ ...veil.animate, transition: { ...veil.animate.transition, delay: 0.5 } }}>
      <m.section className="confirmation studio-welcome" {...rise} inert={!present}
        animate={{ ...rise.animate, transition: { ...rise.animate.transition, delay: 0.55 } }} role="dialog" aria-modal="true" aria-labelledby="welcome-title">
        <div className="welcome-page" key={step}>
          <span className="welcome-icon" aria-hidden="true">{page.icon}</span>
          <p className="eyebrow">{t(`WELCOME · ${step + 1} OF 3`, `أهلاً بكِ · ${'١٢٣'[step]} من ٣`)}</p>
          <h2 id="welcome-title">{page.title}</h2>
          <p>{page.text}</p>
        </div>
        <div className="welcome-dots" aria-hidden="true">
          {pages.map((_, i) => <span key={i} data-active={i === step || undefined} />)}
        </div>
        <div className="welcome-actions">
          <button type="button" className="text-link" onClick={onClose}>{t('Skip', 'تخطّي')}</button>
          <span>
            {step > 0 && <button type="button" className="text-link" onClick={() => setStep(step - 1)}>{t('Back', 'رجوع')}</button>}
            <button type="button" className="button dark" data-modal-autofocus onClick={() => (last ? onClose() : setStep(step + 1))}>
              {last ? t('Begin', 'لنبدأ') : t('Next', 'التالي')}
            </button>
          </span>
        </div>
      </m.section>
    </m.div>
  );
}
