'use client';
import type { FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

type LoginFormProps = {
  stage: 'password' | 'totp' | 'enroll';
  email: string;
  setEmail: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  qr: string;
  secretUri: string;
  backupCodes: string[];
  recovery: boolean;
  setRecovery: (value: boolean) => void;
  code: string;
  setCode: (value: string) => void;
  error: string;
  busy: boolean;
  submit: (event: FormEvent) => void;
};

export function LoginForm({ stage, email, setEmail, password, setPassword, qr, secretUri, backupCodes, recovery, setRecovery, code, setCode, error, busy, submit }: LoginFormProps) {
  const { t } = useLanguage();
  return (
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
  );
}
