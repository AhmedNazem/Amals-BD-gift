'use client';
import { useState, type FormEvent } from 'react';
import { LockKeyhole, ShieldCheck, Mail } from 'lucide-react';
import QRCode from 'qrcode';
import { authClient } from '@/lib/auth-client';
import { useLanguage } from '@/lib/i18n';
import { LoginForm } from './login-form';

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
      <LoginForm
        stage={stage}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        qr={qr}
        secretUri={secretUri}
        backupCodes={backupCodes}
        recovery={recovery}
        setRecovery={setRecovery}
        code={code}
        setCode={setCode}
        error={error}
        busy={busy}
        submit={submit}
      />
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
