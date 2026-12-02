import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  Globe,
  Printer,
} from 'lucide-react';
import { UI_TRANSLATIONS } from '../i18n/translations';
import {
  getActiveGasUrl,
  getPublicSiteOrigin,
  isPreviewOrLocalOrigin,
  setPublicSiteOrigin,
} from '../services/feedbackApi';
import { DataSourceMode, LanguageCode } from '../types/feedback';

interface QrCodeViewProps {
  lang: LanguageCode;
  dataMode: DataSourceMode;
  refreshSignal: number;
  showPortalBack?: boolean;
  onOpenFeedback: () => void;
  onOpenConnection: () => void;
  onBackPortal: () => void;
}

export function QrCodeView({
  lang,
  dataMode,
  refreshSignal,
  showPortalBack = true,
  onOpenFeedback,
  onOpenConnection,
  onBackPortal,
}: QrCodeViewProps) {
  const t = UI_TRANSLATIONS[lang];
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrError, setQrError] = useState('');
  const [copied, setCopied] = useState(false);

  const [siteOriginInput, setSiteOriginInput] = useState(getPublicSiteOrigin);
  const [savedOrigin, setSavedOrigin] = useState(getPublicSiteOrigin);
  const [originError, setOriginError] = useState('');
  const [includeGasInQr, setIncludeGasInQr] = useState(true);

  const activeGasUrl = useMemo(
    () => getActiveGasUrl(),
    // Re-read after ConnectionModal updates
    [dataMode, refreshSignal]
  );

  const currentWindowOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const effectiveOrigin = savedOrigin || currentWindowOrigin;
  const isPrivatePreviewHost = isPreviewOrLocalOrigin(effectiveOrigin);

  const formUrl = useMemo(() => {
    const base = effectiveOrigin ? `${effectiveOrigin}/?view=form` : '/?view=form';
    if (includeGasInQr && activeGasUrl) {
      return `${base}&gas=${encodeURIComponent(activeGasUrl)}`;
    }
    return base;
  }, [effectiveOrigin, includeGasInQr, activeGasUrl]);

  useEffect(() => {
    let active = true;
    setQrError('');
    QRCode.toDataURL(formUrl, {
      width: 480,
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        if (active) {
          setQrDataUrl('');
          setQrError(
            err instanceof Error ? err.message : 'QR code generation failed'
          );
        }
      });
    return () => {
      active = false;
    };
  }, [formUrl]);

  function handleSavePublicOrigin() {
    setOriginError('');
    try {
      const next = setPublicSiteOrigin(siteOriginInput);
      setSavedOrigin(next);
      setSiteOriginInput(next);
    } catch {
      setOriginError(
        lang === 'en'
          ? 'Please enter a valid https:// website URL (for example your Cloudflare URL).'
          : lang === 'ta'
          ? 'சரியான https:// இணையதள முகவரியை உள்ளிடவும்.'
          : 'කරුණාකර වලංගු https:// වෙබ් ලිපිනයක් ඇතුළත් කරන්න (උදා: Cloudflare URL).'
      );
    }
  }

  function handleResetPublicOrigin() {
    setOriginError('');
    const next = setPublicSiteOrigin('');
    setSavedOrigin(next);
    setSiteOriginInput(next);
  }

  async function handleCopyLink() {
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(formUrl);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = formUrl;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-7">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={showPortalBack ? onBackPortal : onOpenFeedback}
          className="glass-button-subtle inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {showPortalBack ? t.formBackPortal : t.navForm}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!qrDataUrl}
            className="glass-button-subtle inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer"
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
        <section className="no-print glass-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-blue-700 dark:text-sky-300 mb-2">
                {t.qrKicker}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold heading-gradient leading-snug mb-2">
                {t.qrTitle}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.qrDesc}
              </p>
            </div>

            {/* Live Google Sheet Status inside QR */}
            {activeGasUrl ? (
              <div className="rounded-xl p-3 bg-emerald-500/12 border border-emerald-500/35 text-xs text-emerald-900 dark:text-emerald-200 space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    {lang === 'en'
                      ? 'QR submissions are linked to your live Google Sheet.'
                      : lang === 'ta'
                      ? 'QR பதில்கள் நேரடியாக Google Sheet-இல் சேமிக்கப்படும்.'
                      : 'මෙම QR කේතයෙන් ලැබෙන දත්ත සජීවීව Google Sheet වෙත යැවේ.'}
                  </span>
                </div>
                <label className="flex items-center gap-2 text-[11px] text-emerald-900/90 dark:text-emerald-200/90 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeGasInQr}
                    onChange={(e) => setIncludeGasInQr(e.target.checked)}
                    className="rounded border-emerald-500 accent-emerald-600"
                  />
                  <span>
                    {lang === 'en'
                      ? 'Embed Google Sheet connection inside QR link for mobile phones'
                      : lang === 'ta'
                      ? 'மொபைல் போன்களுக்காக Google Sheet இணைப்பை QR-இல் சேர்'
                      : 'දුරකථන වලින් ස්කෑන් කරන විට Google Sheet සම්බන්ධතාව ස්වයංක්‍රීයව ලබා දෙන්න'}
                  </span>
                </label>
              </div>
            ) : (
              <div className="rounded-xl p-3.5 bg-amber-500/12 border border-amber-500/40 text-xs text-amber-950 dark:text-amber-100 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    {lang === 'en'
                      ? 'Apps Script URL is not connected yet — QR scans will save only locally until connected.'
                      : lang === 'ta'
                      ? 'Apps Script URL இன்னும் இணைக்கப்படவில்லை — இணைக்கும் வரை தரவு Google Sheet-க்கு செல்லாது.'
                      : 'තවම Apps Script URL එක සම්බන්ධ කර නැත — සම්බන්ධ කරන තුරු QR මගින් දමන දත්ත Google Sheet වෙත නොයයි.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenConnection}
                  className="glass-button inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  {t.connectSheet}
                </button>
              </div>
            )}

            {/* Warning if currently on private preview / localhost origin */}
            {isPrivatePreviewHost && (
              <div className="rounded-xl p-3.5 bg-rose-500/12 border border-rose-500/35 text-xs text-rose-950 dark:text-rose-200 flex items-start gap-2 leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <span>
                  {lang === 'en'
                    ? 'You are viewing a private AI Studio/local preview URL. Mobile phones scanning this QR cannot open preview URLs — enter your deployed public Cloudflare URL below.'
                    : lang === 'ta'
                    ? 'நீங்கள் தற்போது தனியார் முன்னோட்ட (Preview) முகவரியில் உள்ளீர்கள். மொபைலில் QR வேலை செய்ய உங்கள் பொது Cloudflare முகவரியை கீழே உள்ளிடவும்.'
                    : 'ඔබ දැනට සිටින්නේ පෞද්ගලික Preview/Local ලිපිනයක බැවින් දුරකථන වලින් මෙය විවෘත නොවේ. QR කේතය සඳහා පහතින් ඔබගේ පොදු Cloudflare වෙබ් ලිපිනය (උදා: https://...workers.dev) ඇතුළත් කරන්න.'}
                </span>
              </div>
            )}

            {/* Editable Public Website Domain for QR */}
            <div className="bg-slate-900/5 dark:bg-white/5 border border-slate-200/80 dark:border-white/15 rounded-xl p-3.5 space-y-2">
              <label
                htmlFor="public-origin-input"
                className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
              >
                <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-300" />
                <span>
                  {lang === 'en'
                    ? 'Public Website URL (Cloudflare / Domain)'
                    : lang === 'ta'
                    ? 'பொது இணையதள முகவரி (Cloudflare / Domain)'
                    : 'පොදු වෙබ් අඩවි ලිපිනය (Cloudflare / Domain)'}
                </span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="public-origin-input"
                  type="url"
                  value={siteOriginInput}
                  onChange={(e) => setSiteOriginInput(e.target.value)}
                  placeholder="https://customer-feed-back.your-subdomain.workers.dev"
                  className="flex-1 min-w-0 min-h-[38px] px-3 py-1.5 bg-white/90 dark:bg-slate-950/80 border border-slate-300 dark:border-white/20 rounded-lg text-xs font-mono-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleSavePublicOrigin}
                    className="glass-button px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    {lang === 'en' ? 'Apply' : lang === 'ta' ? 'பயன்படுத்து' : 'යොදන්න'}
                  </button>
                  {savedOrigin && savedOrigin !== currentWindowOrigin && (
                    <button
                      type="button"
                      onClick={handleResetPublicOrigin}
                      className="glass-button-subtle px-2.5 py-1.5 min-h-[38px] rounded-lg text-xs font-medium cursor-pointer"
                    >
                      {t.dashReset}
                    </button>
                  )}
                </div>
              </div>
              {originError && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">{originError}</p>
              )}
            </div>

            {/* Generated Form URL + Copy */}
            <div className="bg-slate-900/5 dark:bg-white/5 border border-slate-200/80 dark:border-cyan-500/20 rounded-xl p-3.5">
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
        <section className="bg-white text-slate-900 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center border border-slate-200 shadow-sm print:border-2 print:border-slate-800 print:shadow-none print:mx-auto print:max-w-md">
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
            {qrError ? (
              <div className="w-60 h-60 flex flex-col items-center justify-center text-xs text-rose-600 px-4">
                <AlertTriangle className="w-6 h-6 mb-2" />
                <span>{qrError}</span>
              </div>
            ) : qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={t.qrTitle}
                referrerPolicy="no-referrer"
                className="w-60 h-60 object-contain"
              />
            ) : (
              <div className="w-60 h-60 flex items-center justify-center text-xs text-slate-400">
                {t.qrGenerating}
              </div>
            )}
          </div>

          <p className="text-[11px] font-mono-tabular text-slate-500 break-all max-w-xs">
            {effectiveOrigin ? `${effectiveOrigin}/?view=form` : formUrl}
          </p>
        </section>
      </div>
    </div>
  );
}
