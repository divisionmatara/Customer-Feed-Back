import { useState } from 'react';
import { Check, Copy, ExternalLink, Terminal } from 'lucide-react';
import { GAS_CODE_TEMPLATE } from '../constants/gasCode';
import { LanguageCode } from '../types/feedback';

interface SetupGuideViewProps {
  lang: LanguageCode;
  onOpenConnection: () => void;
}

export function SetupGuideView({ lang, onOpenConnection }: SetupGuideViewProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedGit, setCopiedGit] = useState(false);

  const gitCommands = `git add .
git commit -m "Update dual-theme glassmorphism, trilingual UI, detailed charts, and Word/Excel exports"
git push origin main`;

  async function handleCopyGas() {
    await navigator.clipboard.writeText(GAS_CODE_TEMPLATE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  }

  async function handleCopyGit() {
    await navigator.clipboard.writeText(gitCommands);
    setCopiedGit(true);
    setTimeout(() => setCopiedGit(false), 2000);
  }

  return (
    <div className="max-w-4xl mx-auto py-7 px-4 sm:px-6 space-y-6">
      <div>
        <p className="text-xs font-semibold text-blue-700 dark:text-sky-300 mb-1.5">
          {lang === 'en'
            ? 'Serverless Deployment · Google Apps Script & Cloudflare'
            : lang === 'ta'
            ? 'சர்வர் இல்லாத பயன்பாடு · Google Apps Script & Cloudflare'
            : 'Serverless Deployment · Google Apps Script සහ Cloudflare'}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold heading-gradient tracking-tight">
          {lang === 'en'
            ? 'Cloudflare + Google Apps Script (Email OTP) Setup'
            : lang === 'ta'
            ? 'Cloudflare + Google Apps Script (Email OTP) அமைப்பு'
            : 'Cloudflare + Google Apps Script (Email OTP) පිහිටුවීම'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
          {lang === 'en'
            ? 'Keep all existing Google Sheet A–O columns intact while enabling Email OTP verification, robust date parsing for every database row, and instant Cloudflare deployment.'
            : lang === 'ta'
            ? 'தற்போதுள்ள Google Sheet A–O நெடுவரிசைகளை மாற்றாமல் Email OTP மற்றும் அனைத்து தரவுகளையும் சரியாகப் படிக்கும் வகையில் அமைக்கவும்.'
            : 'ඔබගේ පැරණි Google Sheet (A–O තීරු) දත්ත කිසිවක් වෙනස් හෝ මකා දැමීමකින් තොරව, සියලු දත්ත නිවැරදිව ප්‍රස්තාර සඳහා කියවීමට සහ Email OTP ක්‍රියාත්මක කිරීමට පහත පියවර අනුගමනය කරන්න.'}
        </p>
      </div>

      {/* Step 1: Google Apps Script */}
      <section className="glass-surface rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-blue-800 dark:text-sky-300">
            01. Google Apps Script (Code.gs)
          </h2>
          <button
            type="button"
            onClick={handleCopyGas}
            className="glass-button inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 self-start cursor-pointer"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedCode ? 'Copied' : 'Copy Code.gs'}
          </button>
        </div>

        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          <li>
            Google Sheet හි <strong>Extensions → Apps Script</strong> විවෘත කර <code className="text-xs bg-slate-900/10 dark:bg-white/10 px-1.5 py-0.5 rounded font-mono-tabular">Code.gs</code> යාවත්කාලීන කර Save කරන්න.
          </li>
          <li>
            Apps Script ඉහළ තීරුවෙන් <code className="text-xs bg-slate-900/10 dark:bg-white/10 px-1.5 py-0.5 rounded font-mono-tabular">authorizeOtpEmail</code> තෝරා <strong>▶ Run</strong> ක්ලික් කර, Google මගින් ඉල්ලන <strong>Review permissions → Advanced → Allow</strong> අවසරය (MailApp / send_mail) ලබා දෙන්න.
          </li>
          <li>
            <strong>Deploy → Manage deployments → Edit → Version: New version → Deploy</strong> තෝරන්න (<strong>Execute as: Me</strong> සහ <strong>Who has access: Anyone</strong>).
          </li>
          <li>
            අමතර Email ලිපින සඳහා Apps Script <strong>Project Settings → Script Properties</strong> හි <code className="text-xs bg-slate-900/10 dark:bg-white/10 px-1.5 py-0.5 rounded font-mono-tabular">ADMIN_EMAILS</code> එක් කරන්න.
          </li>
        </ol>

        <pre className="bg-slate-950 text-slate-100 border border-slate-800 rounded-xl p-4 text-xs font-mono-tabular overflow-x-auto max-h-64 leading-relaxed">
          <code>{GAS_CODE_TEMPLATE}</code>
        </pre>
      </section>

      {/* Step 2: Push Files to GitHub */}
      <section className="glass-surface rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            02. GitHub Repository Push
          </h2>
          <button
            type="button"
            onClick={handleCopyGit}
            className="glass-button-subtle inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 self-start cursor-pointer"
          >
            {copiedGit ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedGit ? 'Copied' : 'Copy Git Commands'}
          </button>
        </div>

        <pre className="bg-slate-950 text-slate-100 border border-slate-800 rounded-xl p-4 text-xs font-mono-tabular overflow-x-auto leading-relaxed">
          <code>{gitCommands}</code>
        </pre>
      </section>

      {/* Step 3: Cloudflare Workers Static Assets */}
      <section className="glass-surface rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          03. Cloudflare Workers &amp; Pages Build
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-900/5 dark:bg-white/5 border border-slate-200 dark:border-cyan-500/20 rounded-xl p-4 space-y-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Cloudflare Auto-Deploy (Builds)
            </h3>
            <p>
              <strong>Build command:</strong>{' '}
              <code className="font-mono-tabular bg-slate-900/10 dark:bg-white/10 px-1 rounded">
                bun run build &amp;&amp; rm -f dist/_redirects
              </code>
            </p>
            <p>
              <strong>Deploy command:</strong>{' '}
              <code className="font-mono-tabular bg-slate-900/10 dark:bg-white/10 px-1 rounded">
                npx wrangler deploy
              </code>
            </p>
            <p>
              <strong>Builds → Variables:</strong>{' '}
              <code className="font-mono-tabular bg-slate-900/10 dark:bg-white/10 px-1 rounded">
                VITE_GAS_WEBAPP_URL
              </code>
            </p>
          </div>

          <div className="bg-slate-900/5 dark:bg-white/5 border border-slate-200 dark:border-cyan-500/20 rounded-xl p-4 space-y-2 text-xs text-slate-700 dark:text-slate-200">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-sky-600 dark:text-cyan-300" />
              Wrangler CLI
            </h3>
            <pre className="bg-slate-950 text-slate-100 rounded-lg p-3 text-[11px] font-mono-tabular overflow-x-auto leading-relaxed">
{`bun install
bun run build && rm -f dist/_redirects
npx wrangler deploy`}
            </pre>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Test your live Apps Script URL directly:
          </p>
          <button
            type="button"
            onClick={onOpenConnection}
            className="glass-button inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl whitespace-nowrap cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Apps Script URL
          </button>
        </div>
      </section>
    </div>
  );
}
