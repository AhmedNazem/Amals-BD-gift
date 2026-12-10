'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Mail } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { useLanguage } from '@/lib/i18n';

export function ArtistLogin({ onSuccess }: { onSuccess: () => void }) {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const lock = useRef(false), tried = useRef('');
  const codeInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(n => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);
  useEffect(() => { if (sent) codeInput.current?.focus(); }, [sent]);
  async function send() {
    const result = await authClient.emailOtp.sendVerificationOtp({ email: email.trim().toLowerCase(), type: 'sign-in' });
    if (result.error) throw new Error(t('Could not send the code. Please try again shortly.', 'تعذّر إرسال الرمز. حاولي مجدداً بعد قليل.'));
    setSent(true);
    setCode('');
    setCooldown(60);
  }
  async function act(verify: boolean, otp = code) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try {
      if (verify) {
        const result = await authClient.signIn.emailOtp({ email: email.trim().toLowerCase(), otp });
        if (result.error) throw new Error(result.error.status === 429
          ? t('Please wait a minute before trying again.', 'انتظري دقيقة قبل المحاولة مجدداً.')
          : t('The code is invalid or has expired. Try again or request a new code.', 'الرمز غير صحيح أو انتهت صلاحيته. حاولي مجدداً أو اطلبي رمزاً جديداً.'));
        onSuccess();
      } else await send();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Please try again.', 'حاولي مجدداً.'));
      // A wrong code is selected, so typing the right one replaces it.
      if (verify) requestAnimationFrame(() => codeInput.current?.select());
    } finally { lock.current = false; setBusy(false); }
  }
  function submit(event: FormEvent) { event.preventDefault(); void act(sent); }
  // Six digits, typed or pasted with spaces, open the space without pressing the button.
  function typed(value: string) {
    const digits = value.replace(/[^0-9]/g, '').slice(0, 6);
    setCode(digits);
    if (digits.length < 6) { tried.current = ''; return; }
    if (tried.current === digits) return;
    tried.current = digits;
    void act(true, digits);
  }
  return <section className="artist-login">
    <div className="login-icon"><Mail size={23}/></div>
    <p className="eyebrow">{t('THE ARTIST’S SPACE', 'مساحة الفنانة')}</p>
    <h1>{sent ? t('Check your inbox.', 'راجعي بريدكِ.') : t('Hello, Amal.', 'مرحباً أمل.')}</h1>
    <p className="login-description">{sent
      ? t('If this email belongs to an invited artist, a six-digit code is on its way. It is valid for five minutes, and your space opens as soon as all six digits are in.', 'إذا كان البريد لحساب فنانة مدعوة، سيصلكِ رمز من ستة أرقام صالح لخمس دقائق، وتُفتح مساحتكِ فور إدخال الأرقام الستة.')
      : t('Enter your invited email address. We’ll send you a code to open your space.', 'أدخلي بريدكِ المدعو وسنرسل لكِ رمزاً لفتح مساحتكِ.')}</p>
    <form onSubmit={submit}>
      <label>{t('Email address', 'البريد الإلكتروني')}<input ref={emailInput} type="email" autoComplete="email" required maxLength={254}
        value={email} readOnly={sent} disabled={busy} onChange={e => setEmail(e.target.value)}/></label>
      {sent && <label>{t('Email code', 'رمز البريد')}<input ref={codeInput} className="totp-input" dir="ltr"
        inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required
        value={code} readOnly={busy} onChange={e => typed(e.target.value)}/></label>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button dark" disabled={busy}>{busy ? t('Please wait…', 'انتظري…') : sent
        ? t('Open your space', 'افتحي مساحتكِ') : t('Send sign-in code', 'إرسال رمز الدخول')}</button>
      {sent && <div className="login-note">
        <button className="text-link" type="button" disabled={busy || cooldown > 0} onClick={() => void act(false)}>
          {cooldown ? t('Resend in', 'إعادة الإرسال بعد') + ' ' + cooldown : t('Resend code', 'إعادة إرسال الرمز')}</button>
        <button className="text-link" type="button" disabled={busy} onClick={() => {
          setSent(false); setCode(''); setError('');
          requestAnimationFrame(() => emailInput.current?.focus());
        }}>
          {t('Change email', 'تغيير البريد')}</button>
      </div>}
    </form>
  </section>;
}
