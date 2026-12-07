'use client';
import { useRef, useState, type PointerEvent } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import type { Language } from '@amal/shared';
import './recovery.css';

const copy = {
  en: {
    missing: 'An empty frame.', failed: 'A pause in the gallery.',
    missingBody: 'This room could not be found. The collection is just through here.',
    failedBody: 'Something interrupted your visit. Try opening this room again.',
    catalog: 'Browse paintings', home: 'Enter the atelier', retry: 'Try again', turn: 'Turn the study',
  },
  ar: {
    missing: 'إطارٌ فارغ.', failed: 'لحظة هدوء في المعرض.',
    missingBody: 'تعذّر العثور على هذه القاعة. يمكنك متابعة جولتك من مجموعة اللوحات.',
    failedBody: 'حدث خلل أثناء جولتك. يمكنك محاولة فتح القاعة من جديد.',
    catalog: 'تصفّح اللوحات', home: 'ادخل المرسم', retry: 'حاول مجدداً', turn: 'اقلب اللوحة',
  },
};
const studies = ['/identity/graphite-rose.webp', '/studies/the-way-leaves-listen/detail.webp'];

export function Recovery({ code, lang, retry }: { code: 404 | 500; lang: Language; retry?: () => void }) {
  const t = copy[lang];
  const missing = code === 404;
  const [reverse, setReverse] = useState(false);
  const stage = useRef<HTMLButtonElement>(null);
  function tilt(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== 'mouse' || !matchMedia('(prefers-reduced-motion:no-preference)').matches) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    stage.current?.style.setProperty('--yaw', x * 12 + 'deg');
    stage.current?.style.setProperty('--pitch', -y * 9 + 'deg');
  }
  return <main className="recovery-folio" data-code={code} lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <a className="recovery-signature" href={'/'+lang} aria-label={t.home}><img src="/identity/door.svg" alt="" /></a>
    <div className="recovery-spread">
      <section className="recovery-copy">
        <span className="recovery-number">{code}</span>
        <h1>{missing ? t.missing : t.failed}</h1>
        <p>{missing ? t.missingBody : t.failedBody}</p>
        <nav>
          {retry && <button type="button" onClick={retry}><RotateCcw size={16}/>{t.retry}</button>}
          <a href={'/'+lang+'/catalog'}>{t.catalog}<ArrowUpRight size={16}/></a>
          {missing && <a href={'/'+lang}>{t.home}</a>}
        </nav>
      </section>
      <button type="button" className="recovery-study" ref={stage} aria-label={t.turn} aria-pressed={reverse}
        onPointerMove={tilt} onPointerLeave={() => { stage.current?.style.removeProperty('--yaw'); stage.current?.style.removeProperty('--pitch'); }}
        onClick={() => setReverse(v => !v)}>
        <span className="recovery-mount"><span className="recovery-leaf" data-turned={reverse}>
          {studies.map((src, index) => <img key={src} src={studies[missing ? index : 1-index]} alt="" draggable={false}/>)}
        </span></span>
        <span className="recovery-turn"><RotateCcw size={13}/>{t.turn}</span>
      </button>
    </div>
  </main>;
}
