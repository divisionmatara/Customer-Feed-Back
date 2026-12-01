import { ArrowRight, QrCode, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { AppView, LanguageCode } from '../types/feedback';

interface PortalHomeViewProps {
  lang: LanguageCode;
  onNavigate: (view: AppView) => void;
  isAuthenticated: boolean;
  userEmail?: string;
}

export function PortalHomeView({
  lang,
  onNavigate,
  isAuthenticated,
  userEmail,
}: PortalHomeViewProps) {
  const t = UI_TRANSLATIONS[lang];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-3xl mb-9"
      >
        <p className="text-xs font-semibold tracking-wide text-blue-700 dark:text-sky-300 mb-2">
          {t.portalKicker}
        </p>
        <h1
          className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold heading-gradient tracking-tight leading-[1.18]"
          style={{ textWrap: 'balance' }}
        >
          {t.portalTitle}
        </h1>
        <p className="mt-3.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
          {t.portalSubtitle}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Card 1: Open Feedback Form & QR Code */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface rounded-2xl p-7 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-blue-700 dark:text-sky-300 mb-2.5">
              {t.portalOpenKicker}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-blue-900 dark:text-sky-100 leading-snug mb-3">
              {t.portalOpenTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-7">
              {t.portalOpenDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('feedback')}
              className="glass-button inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.portalOpenBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('qr')}
              className="glass-button-subtle inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>{t.portalQrBtn}</span>
            </button>
          </div>
        </motion.section>

        {/* Card 2: Email OTP Protected Analytics Dashboard */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface rounded-2xl p-7 sm:p-8 flex flex-col justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-violet-700 dark:text-violet-300 mb-2.5">
              {isAuthenticated ? t.portalDashKickerActive : t.portalDashKickerLocked}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-violet-900 dark:text-violet-100 leading-snug mb-3">
              {t.portalDashTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-7">
              {isAuthenticated
                ? `${userEmail ? `${userEmail} · ` : ''}${t.portalDashDescActive}`
                : t.portalDashDescLocked}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="glass-button inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isAuthenticated ? t.portalDashBtnActive : t.portalDashBtnLocked}
              </span>
            </button>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
