'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="recovery-page">
      <p className="eyebrow">AMAL / أمل</p>
      <h1>A moment of stillness.</h1>
      <p>We couldn’t open this view. Your collection is still here.</p>
      <button className="button dark" onClick={reset}>
        Try again / حاولي مجدداً
      </button>
      <a href="/catalog">Browse collection / تصفّح الأعمال</a>
    </main>
  );
}
