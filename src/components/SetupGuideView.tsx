import { useState } from 'react';
import { Check, Copy, ExternalLink, Terminal } from 'lucide-react';
import { GAS_CODE_TEMPLATE } from '../constants/gasCode';

interface SetupGuideViewProps {
  onOpenConnection: () => void;
}

export function SetupGuideView({ onOpenConnection }: SetupGuideViewProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedGit, setCopiedGit] = useState(false);

  const gitCommands = `git init
git add .
git commit -m "Initial Matara Four Gravets feedback app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/matara-feedback.git
git push -u origin main`;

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
    <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-500 mb-1">
          Serverless Deployment Guide · Node Server නොමැතිව
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Cloudflare Pages + Google Apps Script + Google Sheets පිහිටුවීම
        </h1>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          ඔබගේ දැනට පවතින Google Sheet (A–O තීරු) දත්ත කිසිදු වෙනසක් නොකර, සම්පූර්ණයෙන්ම Static Web App එකක් ලෙස Cloudflare Pages හරහා සජීවීව ධාවනය කිරීමට පහත පියවර 3 අනුගමනය කරන්න.
        </p>
      </div>

      {/* Step 1: Google Apps Script */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">
            පියවර 01. Google Apps Script (Code.gs) යාවත්කාලීන කර Deploy කිරීම
          </h2>
          <button
            type="button"
            onClick={handleCopyGas}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1E3A8A] hover:bg-[#1E40AF] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 self-start"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedCode ? 'පිටපත් විය' : 'Code.gs පිටපත් කරන්න'}
          </button>
        </div>

        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 leading-relaxed">
          <li>
            ඔබගේ Google Sheet හි <strong>Extensions → Apps Script</strong> විවෘත කරන්න.
          </li>
          <li>
            <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded font-mono">Code.gs</code> ගොනුවේ ඇති පැරණි කේතය වෙනුවට පහත කේතය Paste කර Save කරන්න (ඔබගේ <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded font-mono">SPREADSHEET_ID</code> සහ A–O තීරු එලෙසම ඇතුළත් කර ඇත).
          </li>
          <li>
            ඉහළ දකුණු කෙළවරේ <strong>Deploy → New deployment</strong> (හෝ Manage deployments → Edit → New version) තෝරන්න.
          </li>
          <li>
            Type ලෙස <strong>Web app</strong> තෝරා, <strong>Execute as: Me</strong> සහ <strong>Who has access: Anyone</strong> ලෙස සකසා <strong>Deploy</strong> ක්ලික් කරන්න.
          </li>
          <li>
            ලැබෙන <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded font-mono">https://script.google.com/macros/s/.../exec</code> URL එක පිටපත් කර ගන්න.
          </li>
        </ol>

        <pre className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs font-mono overflow-x-auto max-h-64 leading-relaxed">
          <code>{GAS_CODE_TEMPLATE}</code>
        </pre>
      </section>

      {/* Step 2: Push Files to GitHub */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">
            පියවර 02. ව්‍යාපෘති ගොනු GitHub වෙත Push කිරීම
          </h2>
          <button
            type="button"
            onClick={handleCopyGit}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 self-start"
          >
            {copiedGit ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedGit ? 'පිටපත් විය' : 'Git Commands පිටපත් කරන්න'}
          </button>
        </div>

        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 leading-relaxed">
          <li>
            Google AI Studio වෙතින් මෙම ව්‍යාපෘතිය <strong>Download / Export</strong> කර ඔබගේ පරිගණකයේ folder එකකට extract කරන්න.
          </li>
          <li>
            GitHub ගිණුමේ අලුත් Repository එකක් (උදා: <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded font-mono">matara-feedback</code>) සාදන්න.
          </li>
          <li>
            ව්‍යාපෘති folder එක තුළ Terminal / Command Prompt විවෘත කර පහත විධාන ක්‍රියාත්මක කරන්න:
          </li>
        </ol>

        <pre className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs font-mono overflow-x-auto leading-relaxed">
          <code>{gitCommands}</code>
        </pre>
      </section>

      {/* Step 3: Cloudflare Pages */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          පියවර 03. Cloudflare Pages වෙත Deploy කිරීම
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-slate-200 rounded-lg p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900">
              ක්‍රමය A: GitHub මගින් (Auto-Deploy)
            </h3>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-700 leading-relaxed">
              <li>Cloudflare Dashboard → <strong>Workers &amp; Pages → Create → Pages → Connect to Git</strong> තෝරන්න.</li>
              <li>ඔබගේ GitHub Repository එක තෝරන්න.</li>
              <li><strong>Framework preset:</strong> <code className="font-mono bg-slate-100 px-1 rounded">Vite</code></li>
              <li><strong>Build command:</strong> <code className="font-mono bg-slate-100 px-1 rounded">npm run build</code></li>
              <li><strong>Build output directory:</strong> <code className="font-mono bg-slate-100 px-1 rounded">dist</code></li>
              <li>
                <strong>Environment variables:</strong> Variable name ලෙස <code className="font-mono bg-slate-100 px-1 rounded">VITE_GAS_WEBAPP_URL</code> ද, Value ලෙස පියවර 01 හි ලැබුණු <code className="font-mono bg-slate-100 px-1 rounded">/exec</code> URL එකද ලබා දී <strong>Save and Deploy</strong> කරන්න.
              </li>
            </ol>
          </div>

          <div className="border border-slate-200 rounded-lg p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-slate-600" />
              ක්‍රමය B: Wrangler CLI (Git නොමැතිව සෘජුවම)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              ඔබට GitHub භාවිතා නොකර පරිගණකයෙන් සෘජුවම Cloudflare Pages වෙත Push කිරීමට අවශ්‍ය නම්:
            </p>
            <pre className="bg-slate-900 text-slate-100 rounded-lg p-3 text-[11px] font-mono overflow-x-auto leading-relaxed">
{`npm install
npm run build
npx wrangler pages deploy dist --project-name=matara-feedback`}
            </pre>
            <p className="text-[11px] text-slate-500">
              පසුව Cloudflare Pages → Settings → Environment variables හි <code className="font-mono">VITE_GAS_WEBAPP_URL</code> එක් කර නැවත build &amp; deploy කරන්න.
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-600">
            මෙම පද්ධතිය තුළම ඔබගේ Apps Script URL එක දැන් පරීක්ෂා කර බැලීමට:
          </p>
          <button
            type="button"
            onClick={onOpenConnection}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E3A8A] hover:bg-[#1E40AF] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Apps Script URL සම්බන්ධ කරන්න
          </button>
        </div>
      </section>
    </div>
  );
}
