import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  requestDashboardOtp,
  verifyDashboardOtp,
} from '../services/feedbackApi';
import { AuthSession, DataSourceMode, LanguageCode } from '../types/feedback';

interface OtpLoginViewProps {
  lang: LanguageCode;
  dataMode: DataSourceMode;
  onAuthenticated: (session: AuthSession) => void;
  onBypassPreview: () => void;
  onOpenConnection: () => void;
  onBackPortal: () => void;
}

export function OtpLoginView({
  lang,
  dataMode,
  onAuthenticated,
  onBypassPreview,
  onOpenConnection,
  onBackPortal,
}: OtpLoginViewProps) {
  const t = UI_TRANSLATIONS[lang];
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [cooldown, setCooldown] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  async function handleRequestOtp(e?: FormEvent) {
    if (e) e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg(t.otpInvalidEmail);
      return;
    }

    setIsSending(true);
    try {
      const res = await requestDashboardOtp(trimmed);
      setStep('otp');
      setCooldown(45);
      setInfoMsg(res.message);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'OTP error'
      );
    } finally {
      setIsSending(false);
    }
  }

  async function handleVerifyOtp(e: FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrorMsg(t.otpInvalidCode);
      return;
    }

    setIsVerifying(true);
    try {
      const session = await verifyDashboardOtp(email.trim().toLowerCase(), cleanOtp);
      onAuthenticated(session);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Verification failed'
      );
    } finally {
      setIsVerifying(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-5">
        <button
          type="button"
          onClick={onBackPortal}
          className="glass-button-subtle inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t.formBackPortal}
        </button>
      </div>

      <section className="glass-surface rounded-2xl p-6 sm:p-8">
        <p className="text-xs font-semibold text-violet-700 dark:text-violet-300 mb-2">
          {t.otpKicker}
        </p>
        <h1 className="text-2xl font-bold heading-gradient leading-snug mb-2">
          {t.otpTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          {t.otpDesc}
        </p>

        {dataMode !== 'live' && (
          <div className="mb-6 bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/30 rounded-xl p-4 space-y-3">
            <p className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
              {t.otpPreviewNotice}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenConnection}
                className="glass-button px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
              >
                {t.connectSheet}
              </button>
              <button
                type="button"
                onClick={onBypassPreview}
                className="glass-button-subtle px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer"
              >
                {t.otpPreviewContinue}
              </button>
            </div>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 bg-red-500/10 border border-red-500/30 text-red-900 dark:text-red-200 rounded-xl p-3.5 text-xs leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="mb-5 flex items-start gap-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 dark:text-emerald-200 rounded-xl p-3.5 text-xs leading-relaxed">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
            <span>{infoMsg}</span>
          </div>
        )}

        {step === 'email' ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label
                htmlFor="otp-email-input"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2"
              >
                {t.otpEmailLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="otp-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="divisionmatara@gmail.com"
                  className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-cyan-500/30 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSending || dataMode !== 'live'}
              className="glass-button w-full min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              {isSending ? t.otpSendingBtn : t.otpSendBtn}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-200 bg-slate-900/5 dark:bg-white/5 border border-slate-200 dark:border-cyan-500/20 rounded-xl px-3.5 py-2.5">
              <span className="truncate font-mono-tabular">{email}</span>
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setOtp('');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="text-sky-700 dark:text-cyan-300 underline underline-offset-2 ml-3 shrink-0 cursor-pointer font-semibold"
              >
                {t.otpChangeEmail}
              </button>
            </div>

            <div>
              <label
                htmlFor="otp-code-input"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2"
              >
                {t.otpCodeLabel}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="otp-code-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-xl text-lg font-mono-tabular tracking-[0.35em] bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-cyan-500/30 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isVerifying}
              className="glass-button w-full min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              {isVerifying ? t.otpVerifyingBtn : t.otpVerifyBtn}
            </button>

            <div className="text-center pt-1">
              <button
                type="button"
                disabled={cooldown > 0 || isSending}
                onClick={() => handleRequestOtp()}
                className="text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline underline-offset-2 disabled:opacity-50 cursor-pointer"
              >
                {cooldown > 0 ? t.otpResendCountdown(cooldown) : t.otpResendBtn}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
