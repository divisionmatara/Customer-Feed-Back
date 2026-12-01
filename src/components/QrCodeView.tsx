import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowLeft, Check, Copy, Download, ExternalLink, Printer } from 'lucide-react';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { LanguageCode } from '../types/feedback';

interface QrCodeViewProps {
  lang: LanguageCode;
  onOpenFeedback: () => void;
  onBackPortal: () => void;
}

export function QrCodeView({ lang, onOpenFeedback, onBackPortal }: QrCodeViewProps) {
  const t = UI_TRANSLATIONS[lang];
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const formUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?view=form`
      : '/?view=form';

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(formUrl, {
      width: 420,
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        // Ignore QR generation edge errors
      });
    return () => {
      active = false;
    };
  }, [formUrl]);

  async function handleCopyLink() {
    await navigator.clipboard.writeText(formUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadPng() {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = 'matara-feedback-qr.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-7">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackPortal}
          className="glass-button-subtle inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t.formBackPortal}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!qrDataUrl}
            className="glass-button-subtle inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t.qrDownloadPng}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="glass-button inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.qrPrintPoster}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <section className="no-print glass-surface rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-blue-700 dark:text-sky-300 mb-2">
              {t.qrKicker}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold heading-gradient leading-snug mb-3">
              {t.qrTitle}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              {t.qrDesc}
            </p>

            <div className="bg-slate-900/5 dark:bg-white/5 border border-slate-200/80 dark:border-cyan-500/20 rounded-xl p-3.5 mb-6">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                {t.qrUrlLabel}
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono-tabular text-slate-900 dark:text-slate-100 truncate">
                  {formUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="glass-button px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? t.qrCopied : t.qrCopy}
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenFeedback}
            className="glass-button inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold w-full sm:w-auto self-start cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            {t.portalOpenBtn}
          </button>
        </section>

        {/* Printable High-Contrast Poster Card */}
        <section className="bg-white text-slate-900 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center border border-slate-200 shadow-sm print:border-2 print:border-slate-800 print:shadow-none">
          <p className="text-xs font-semibold tracking-wide text-sky-700 mb-1">
            {t.brandTitle}
          </p>
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            {t.qrPosterHeadline}
          </h2>
          <p className="text-xs text-slate-600 mb-5 max-w-xs leading-relaxed">
            {t.qrPosterDesc}
          </p>

          <div className="p-3 bg-white border-2 border-slate-200 rounded-2xl mb-4">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={t.qrTitle}
                referrerPolicy="no-referrer"
                className="w-56 h-56 object-contain"
              />
            ) : (
              <div className="w-56 h-56 flex items-center justify-center text-xs text-slate-400">
                {t.qrGenerating}
              </div>
            )}
          </div>

          <p className="text-[11px] font-mono-tabular text-slate-500 break-all max-w-xs">
            {formUrl}
          </p>
        </section>
      </div>
    </div>
  );
}
