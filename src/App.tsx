import { useCallback, useState } from 'react';
import { ConnectionModal } from './components/ConnectionModal';
import { DashboardView } from './components/DashboardView';
import { FeedbackForm } from './components/FeedbackForm';
import { SetupGuideView } from './components/SetupGuideView';
import { getDataSourceMode } from './services/feedbackApi';
import { AppView, DataSourceMode } from './types/feedback';

function getInitialView(): AppView {
  try {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view');
    if (v === 'form' || v === 'feedback') return 'feedback';
    if (v === 'setup') return 'setup';
    if (v === 'dashboard') return 'dashboard';
  } catch {
    // Ignore URL parsing errors
  }
  return 'dashboard';
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(getInitialView);
  const [dataMode, setDataMode] = useState<DataSourceMode>(getDataSourceMode);
  const [isConnectionOpen, setIsConnectionOpen] = useState(false);
  const [refreshSignal, setRefreshSignal] = useState(0);

  const handleConnectionChanged = useCallback(() => {
    setDataMode(getDataSourceMode());
    setRefreshSignal((prev) => prev + 1);
  }, []);

  const handleFeedbackSubmitted = useCallback(() => {
    setRefreshSignal((prev) => prev + 1);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="no-print bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('dashboard')}
            className="text-base sm:text-lg font-bold tracking-tight text-[#1E3A8A] whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF] rounded"
          >
            මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="ප්‍රධාන මෙනුව"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveView('feedback')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'feedback'
                  ? 'border-[#1E3A8A] text-[#1E3A8A] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              ප්‍රතිචාර පෝරමය
            </button>
            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'dashboard'
                  ? 'border-[#1E3A8A] text-[#1E3A8A] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              විශ්ලේෂණ පුවරුව
            </button>
            <button
              type="button"
              onClick={() => setActiveView('setup')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'setup'
                  ? 'border-[#1E3A8A] text-[#1E3A8A] font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Cloudflare පිහිටුවීම
            </button>
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsConnectionOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {dataMode === 'live' ? 'සජීවී සම්බන්ධතාව' : 'Google Sheet සම්බන්ධ කරන්න'}
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveView('feedback')}
            className={`text-xs py-1.5 whitespace-nowrap shrink-0 border-b-2 ${
              activeView === 'feedback'
                ? 'border-[#1E3A8A] text-[#1E3A8A] font-semibold'
                : 'border-transparent text-slate-600'
            }`}
          >
            ප්‍රතිචාර පෝරමය
          </button>
          <button
            type="button"
            onClick={() => setActiveView('dashboard')}
            className={`text-xs py-1.5 whitespace-nowrap shrink-0 border-b-2 ${
              activeView === 'dashboard'
                ? 'border-[#1E3A8A] text-[#1E3A8A] font-semibold'
                : 'border-transparent text-slate-600'
            }`}
          >
            විශ්ලේෂණ පුවරුව
          </button>
          <button
            type="button"
            onClick={() => setActiveView('setup')}
            className={`text-xs py-1.5 whitespace-nowrap shrink-0 border-b-2 ${
              activeView === 'setup'
                ? 'border-[#1E3A8A] text-[#1E3A8A] font-semibold'
                : 'border-transparent text-slate-600'
            }`}
          >
            Cloudflare පිහිටුවීම
          </button>
        </div>
      </header>

      <main className="flex-1">
        {activeView === 'feedback' && (
          <FeedbackForm
            dataMode={dataMode}
            onSubmitted={handleFeedbackSubmitted}
            onOpenSetup={() => setActiveView('setup')}
          />
        )}
        {activeView === 'dashboard' && (
          <DashboardView
            refreshSignal={refreshSignal}
            onModeDetected={setDataMode}
            onOpenConnection={() => setIsConnectionOpen(true)}
          />
        )}
        {activeView === 'setup' && (
          <SetupGuideView onOpenConnection={() => setIsConnectionOpen(true)} />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය · පාරිභෝගික තෘප්තිමත්භාවය මැනීමේ පද්ධතිය</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveView('feedback')}
              className="hover:text-slate-900 underline-offset-2 hover:underline"
            >
              පෝරමය (?view=form)
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className="hover:text-slate-900 underline-offset-2 hover:underline"
            >
              විශ්ලේෂණය (?view=dashboard)
            </button>
          </div>
        </div>
      </footer>

      <ConnectionModal
        isOpen={isConnectionOpen}
        onClose={() => setIsConnectionOpen(false)}
        onConnectionChanged={handleConnectionChanged}
      />
    </div>
  );
}
