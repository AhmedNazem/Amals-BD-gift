'use client';
import { useState, type FormEvent } from 'react';
import { ArrowUpRight, LockKeyhole, ShieldCheck, Mail } from 'lucide-react';
import QRCode from 'qrcode';
import { authClient } from '@/lib/auth-client';
import { useLanguage } from '@/lib/i18n';
export function ArtistLogin({ onSuccess, enroll = false }: { onSuccess: () => void; enroll?: boolean }) {
  const { t } = useLanguage();
  const [stage, setStage] = useState<'password' | 'totp' | 'enroll'>(enroll ? 'enroll' : 'password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState('');
  const [secretUri, setSecretUri] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [recovery, setRecovery] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (stage === 'password') {
        const result = await authClient.signIn.email({ email, password, callbackURL: '/admin' });
        if (result.error) throw new Error(result.error.message);
        if (result.data && 'twoFactorRedirect' in result.data && result.data.twoFactorRedirect) {
          setStage('totp');
          setPassword('');
        } else onSuccess();
      } else if (stage === 'enroll' && !qr) {
        const result = await authClient.twoFactor.enable({ password });
        if (result.error) throw new Error(result.error.message);
        if (result.data && 'totpURI' in result.data) {
          setSecretUri(result.data.totpURI);
          setQr(
            await QRCode.toDataURL(result.data.totpURI, {
              margin: 2,
              width: 220,
              color: { dark: '#29262e', light: '#f5f3f6' },
            }),
          );
          setBackupCodes(result.data.backupCodes);
          setPassword('');
        }
      } else {
        const result = recovery
          ? await authClient.twoFactor.verifyBackupCode({ code, disableSession: false, trustDevice: false })
          : await authClient.twoFactor.verifyTotp({ code, trustDevice: false });
        if (result.error) throw new Error(result.error.message);
        onSuccess();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Please try again.', 'حاولي مجدداً.'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="artist-login">
      <div className="login-icon">
        {stage === 'password' ? <LockKeyhole size={22} /> : <ShieldCheck size={24} />}
      </div>
      <p className="eyebrow">{t('THE ARTIST’S SPACE', 'مساحة الفنانة')}</p>
      <h1>
        {stage === 'password'
          ? t('Hello, Amal.', 'مرحباً أمل.')
          : stage === 'enroll'
            ? t('Keep this space yours.', 'لتبقى مساحتكِ آمنة.')
            : t('One little check.', 'خطوة تحقق صغيرة.')}
      </h1>
      <p className="login-description">
        {stage === 'password'
          ? t(
              'A quiet place to care for your collection. Sign in with your invited, verified artist account.',
              'مساحة هادئة للعناية بأعمالكِ. سجّلي الدخول بحساب الفنانة المدعو والمُتحقق منه.',
            )
          : stage === 'enroll'
            ? t(
                'Connect an authenticator app before opening your collection and private note.',
                'اربطي تطبيق المصادقة قبل فتح أعمالكِ ورسالتكِ الخاصة.',
              )
            : t('Enter the code from your authenticator app.', 'أدخلي الرمز من تطبيق المصادقة.')}
      </p>
      <form onSubmit={submit}>
        {stage === 'password' && (
          <>
            <label>
              {t('Email address', 'البريد الإلكتروني')}
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <label>
              {t('Password', 'كلمة المرور')}
              <input
                type="password"
                minLength={12}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          </>
        )}
        {stage === 'enroll' && !qr && (
          <label>
            {t('Confirm your password', 'أكّدي كلمة المرور')}
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}
        {qr && (
          <div className="mfa-enrollment">
            <img
              src={qr}
              width="220"
              height="220"
              alt={t('Authenticator setup QR code', 'رمز ربط تطبيق المصادقة')}
            />
            <details>
              <summary>{t('Enter the setup key manually', 'إدخال مفتاح الإعداد يدوياً')}</summary>
              <code>{new URL(secretUri).searchParams.get('secret')}</code>
            </details>
            <details>
              <summary>{t('Save your recovery codes', 'احفظي رموز الاسترداد')}</summary>
              <p>
                {t(
                  'Store these privately. Each code works once.',
                  'احفظيها في مكان خاص. كل رمز يُستخدم مرة واحدة.',
                )}
              </p>
              <pre>{backupCodes.join('\n')}</pre>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  const blob = new Blob([backupCodes.join('\n')], { type: 'text/plain' });
                  const link = document.createElement('a');
                  link.href = URL.createObjectURL(blob);
                  link.download = 'amal-recovery-codes.txt';
                  link.click();
                  URL.revokeObjectURL(link.href);
                }}
              >
                {t('Download recovery codes', 'تنزيل رموز الاسترداد')}
              </button>
            </details>
          </div>
        )}
        {(stage === 'totp' || qr) && (
          <label>
            {recovery ? t('Recovery code', 'رمز الاسترداد') : t('Authenticator code', 'رمز المصادقة')}
            <input
              className="totp-input"
              type="text"
              autoComplete="one-time-code"
              inputMode={recovery ? 'text' : 'numeric'}
              pattern={recovery ? undefined : '[0-9]{6}'}
              maxLength={recovery ? 30 : 6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={recovery ? '' : '000000'}
            />
          </label>
        )}
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <button type="submit" className="button dark" disabled={busy}>
          {busy
            ? t('A moment…', 'لحظة…')
            : stage === 'enroll' && !qr
              ? t('Set up authenticator', 'إعداد المصادقة')
              : t('Continue to your space', 'تابعي إلى مساحتكِ')}
          <ArrowUpRight size={17} />
        </button>
        {stage === 'totp' && (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setRecovery(!recovery);
              setCode('');
            }}
          >
            {recovery
              ? t('Use authenticator instead', 'استخدمي تطبيق المصادقة')
              : t('Use a recovery code', 'استخدمي رمز استرداد')}
          </button>
        )}
      </form>
      <p className="login-note">
        <Mail size={13} />
        {t(
          'Email verification and two-factor authentication protect this space.',
          'التحقق من البريد والمصادقة الثنائية يحميان هذه المساحة.',
        )}
      </p>
    </section>
  );
}
