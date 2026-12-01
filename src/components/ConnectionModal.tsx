import { ChangeEvent, useState } from 'react';
import { CheckCircle2, AlertCircle, X, Upload, Link2, Trash2 } from 'lucide-react';
import {
  clearCustomCsvData,
  getActiveGasUrl,
  getEnvGasUrl,
  getStoredGasUrl,
  hasCustomCsvData,
  parseAndStoreSheetCsv,
  setStoredGasUrl,
  testGasConnection,
} from '../services/feedbackApi';

interface ConnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnectionChanged: () => void;
}

export function ConnectionModal({
  isOpen,
  onClose,
  onConnectionChanged,
}: ConnectionModalProps) {
  const [urlInput, setUrlInput] = useState(getStoredGasUrl() || getEnvGasUrl());
  const [statusMessage, setStatusMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  if (!isOpen) return null;

  const envUrl = getEnvGasUrl();
  const activeUrl = getActiveGasUrl();
  const hasCsv = hasCustomCsvData();

  async function handleTestAndSave() {
    setIsError(false);
    setStatusMessage('');

    const trimmed = urlInput.trim();
    if (!trimmed) {
      setStoredGasUrl('');
      setStatusMessage('සජීවී URL එක ඉවත් කරන ලදී.');
      onConnectionChanged();
      return;
    }

    setIsTesting(true);
    try {
      const result = await testGasConnection(trimmed);
      if (!result.ok) {
        setIsError(true);
        setStatusMessage(result.message);
        return;
      }
      setStoredGasUrl(trimmed);
      setStatusMessage(result.message);
      onConnectionChanged();
    } catch (err) {
      setIsError(true);
      setStatusMessage(
        err instanceof Error ? err.message : 'සම්බන්ධතාව පරීක්ෂා කිරීමේදී දෝෂයක් ඇති විය.'
      );
    } finally {
      setIsTesting(false);
    }
  }

  function handleClearGasUrl() {
    setUrlInput('');
    setStoredGasUrl('');
    setIsError(false);
    setStatusMessage('සුරකින ලද Apps Script URL එක ඉවත් කරන ලදී.');
    onConnectionChanged();
  }

  function handleCsvUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const count = parseAndStoreSheetCsv(text);
        setIsError(false);
        setStatusMessage(`CSV ගොනුවෙන් වාර්තා ${count.toLocaleString('en-US')} ක් සාර්ථකව පූරණය කරන ලදී.`);
        onConnectionChanged();
      } catch (err) {
        setIsError(true);
        setStatusMessage(err instanceof Error ? err.message : 'CSV කියවීමේ දෝෂයකි.');
      }
    };
    reader.readAsText(file, 'UTF-8');
  }

  function handleClearCsv() {
    clearCustomCsvData();
    setIsError(false);
    setStatusMessage('ආයාත කළ CSV දත්ත ඉවත් කරන ලදී.');
    onConnectionChanged();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="connection-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 id="connection-modal-title" className="text-lg font-bold text-slate-900">
              Google Apps Script සහ Sheet සම්බන්ධතාව
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Cloudflare Pages මත සජීවීව ක්‍රියාත්මක වීමට Apps Script Web App URL එක ලබා දෙන්න.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="වසන්න"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-5 space-y-5">
          {statusMessage && (
            <div
              className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs leading-relaxed ${
                isError
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              {isError ? (
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
              )}
              <span>{statusMessage}</span>
            </div>
          )}

          <div>
            <label htmlFor="gas-url-input" className="block text-sm font-medium text-slate-800 mb-1.5">
              Google Apps Script Web App URL (/exec)
            </label>
            <input
              id="gas-url-input"
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://script.google.com/macros/s/AKfycb.../exec"
              className="w-full min-h-[44px] px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/25 focus:border-[#1E40AF]"
            />
            {envUrl && (
              <p className="text-[11px] text-slate-500 mt-1.5">
                Cloudflare Environment Variable (`VITE_GAS_WEBAPP_URL`) මගින් පෙරනිමි URL එකක් සකසා ඇත.
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2.5 mt-3">
              <button
                type="button"
                disabled={isTesting}
                onClick={handleTestAndSave}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#1E3A8A] hover:bg-[#1E40AF] disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
              >
                <Link2 className="w-3.5 h-3.5" />
                {isTesting ? 'පරීක්ෂා කරමින්...' : 'පරීක්ෂා කර සුරකින්න'}
              </button>
              {activeUrl && (
                <button
                  type="button"
                  onClick={handleClearGasUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  URL ඉවත් කරන්න
                </button>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between gap-4 mb-2">
              <span className="text-sm font-medium text-slate-800">
                හෝ Google Sheet CSV ගොනුවකින් Offline පරීක්ෂා කරන්න
              </span>
              {hasCsv && (
                <button
                  type="button"
                  onClick={handleClearCsv}
                  className="text-xs text-red-600 hover:underline font-medium"
                >
                  CSV ඉවත් කරන්න
                </button>
              )}
            </div>
            <label className="flex items-center justify-center gap-2 w-full py-3 px-4 border border-dashed border-slate-300 rounded-lg bg-slate-50 hover:bg-slate-100/70 cursor-pointer text-xs font-medium text-slate-700 transition-colors">
              <Upload className="w-4 h-4 text-slate-500" />
              <span>Form Responses 1 (.csv) ගොනුව තෝරන්න</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            අවසන්
          </button>
        </div>
      </div>
    </div>
  );
}
