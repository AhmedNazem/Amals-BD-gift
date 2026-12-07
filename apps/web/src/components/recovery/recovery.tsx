'use client';
import { useRef, useState, type PointerEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Language } from '@amal/shared';
import './recovery.css';
import { ServerFailure } from './server-failure';

const copy = {
  en: {
    missing: 'An empty frame.',
    missingBody: 'This room could not be found. The collection is just through here.',
    catalog: 'Browse paintings', home: 'Enter the atelier', turn: 'Turn the study',
  },
  ar: {
    missing: 'إطارٌ فارغ.',
    missingBody: 'تعذّر العثور على هذه القاعة. يمكنك متابعة جولتك من مجموعة اللوحات.',
    catalog: 'تصفّح اللوحات', home: 'ادخل المرسم', turn: 'اقلب اللوحة',
  },
};
const studies = ['/identity/graphite-rose.webp', '/studies/the-way-leaves-listen/detail.webp'];

export function Recovery({ code, lang, retry }: { code: 404 | 500; lang: Language; retry?: () => void }) {
  if (code === 500) return <ServerFailure lang={lang} retry={retry}/>;
  return <MissingRoom lang={lang}/>;
}

function MissingRoom({ lang }: { lang: Language }) {
  const t = copy[lang];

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
  return <main className="recovery-folio" data-code="404" lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <a className="recovery-signature" href={'/'+lang} aria-label={t.home}><img src="/identity/door.svg" alt="" /></a>
    <div className="recovery-spread">
      <section className="recovery-copy">
        <span className="recovery-number">404</span>
        <h1>{t.missing}</h1>
        <p>{t.missingBody}</p>
        <nav>
          <a href={'/'+lang+'/catalog'}>{t.catalog}<ArrowUpRight size={16}/></a>
          <a href={'/'+lang}>{t.home}</a>
        </nav>
      </section>
      <button type="button" className="recovery-study" ref={stage} aria-label={t.turn} aria-pressed={reverse}
        onPointerMove={tilt} onPointerLeave={() => { stage.current?.style.removeProperty('--yaw'); stage.current?.style.removeProperty('--pitch'); }}
        onClick={() => setReverse(v => !v)}>
        <span className="recovery-mount"><span className="recovery-leaf" data-turned={reverse}>
          {studies.map((src) => <img key={src} src={src} alt="" draggable={false}/>)}
        </span></span>
      </button>
    </div>
  </main>;
}
