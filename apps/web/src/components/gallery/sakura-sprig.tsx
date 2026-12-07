'use client';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

export function SakuraSprig() {
  const {t} = useTranslation('visitor');
  const root = useRef<HTMLButtonElement>(null);
  const trail = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const held = useRef(false);

  function release() {
    clearInterval(timer.current);
    timer.current = undefined;
  }

  function scatter(amount: number) {
    const layer = trail.current;
    if (!layer || !root.current?.closest('dialog')?.open || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < amount; i++) {
      if (layer.childElementCount >= 40) break;
      const leaf = document.createElement('span');
      const along = .15 + Math.random() * .7;
      leaf.style.left = along * 100 + '%';
      leaf.style.top = along * 84 + '%';
      leaf.style.width = 4 + Math.random() * 5 + 'px';
      layer.appendChild(leaf);
      const drift = (Math.random() - .42) * 100;
      const fall = 46 + Math.random() * 65;
      const tilt = Math.random() * 170;
      const motion = leaf.animate([
        { opacity: 0, transform: 'translate(0,0) rotate(0)' },
        { opacity: .95, transform: `translate(${drift * .47}px,-8px) rotate(${tilt}deg)`, offset: .2 },
        { opacity: .8, transform: `translate(${drift}px,${fall * .6}px) rotate(${tilt+90}deg)`, offset: .72 },
        { opacity: 0, transform: `translate(${drift*.7}px,${fall}px) rotate(${tilt+155}deg)` },
      ], {duration: 1050 + Math.random()*650, easing: 'ease-out'});
      motion.onfinish = () => leaf.remove();
    }
  }

  useEffect(() => {
    const dialog = root.current?.closest('dialog');
    const layer = trail.current;
    function reset() {
      release();
      held.current = false;
      layer?.replaceChildren();
    }
    dialog?.addEventListener('close', reset);
    window.addEventListener('blur', reset);
    return () => {
      reset(); dialog?.removeEventListener('close', reset); window.removeEventListener('blur', reset);
    };
  }, []);

  return <button ref={root} type="button" className="sakura-sprig" aria-pressed={false} aria-label={t('gallery.sakura')}
    onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0) return;
      release(); held.current = false;
      e.currentTarget.setPointerCapture(e.pointerId);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        timer.current = setInterval(() => {held.current = true; scatter(7);}, 350);
    }}
    onPointerUp={release} onLostPointerCapture={release} onPointerCancel={release}
    onClick={e => {
      e.stopPropagation();
      const button = e.currentTarget;
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
      if (!held.current || e.detail === 0) scatter(15);
      held.current = false;
    }}>
    <i /><b /><span ref={trail} className="sprig-trail" aria-hidden="true" />
  </button>;
}
