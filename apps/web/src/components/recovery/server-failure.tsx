'use client';
import { useTransition } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import type { Language } from '@amal/shared';
import './server-failure.css';

export function ServerFailure({ lang, retry }: { lang: Language; retry?: () => void }) {
  const ar = lang === 'ar';
  const [pending, start] = useTransition();
  return <main className="signal-room" data-code="500" dir={ar ? 'rtl' : 'ltr'} lang={lang}>
    <header><img src="/identity/door.svg" alt={ar ? 'أمل' : 'Amal'}/>
      <span>{ar ? 'خطأ في الخادم' : 'Internal server error'}</span></header>
    <section className="signal-console">
      <div className="signal-display" aria-hidden="true" dir="ltr">
        <div className="signal-wire"/><strong>500</strong><div className="signal-wire"/>
      </div>
      <h1>{ar ? 'توقّف الإرسال.' : 'Transmission interrupted.'}</h1>
      <p>{ar ? 'تعذّر على خادم المعرض إكمال طلبك. حاول مجدداً بعد لحظة.' : 'The gallery server couldn’t complete your request. Give it a moment, then try again.'}</p>
      {retry && <button type="button" disabled={pending} onClick={() => start(retry)}><RotateCcw size={16}/>
        {pending ? (ar ? 'جارٍ المحاولة…' : 'Retrying…') : (ar ? 'حاول مجدداً' : 'Try again')}</button>}
    </section>
    <footer><a href={'/'+lang}>{ar ? 'العودة إلى المرسم' : 'Return to the atelier'}<ArrowUpRight size={15}/></a></footer>
  </main>;
}
