import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  ClipboardCheck,
  Database,
  Globe,
  Home,
  Menu,
  Moon,
  QrCode,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import darkBackdropImg from './assets/images/matara_dark_backdrop_1796118139918.jpg';
import lightBackdropImg from './assets/images/matara_light_backdrop_1796118139284.jpg';
import { ConnectionModal } from './components/ConnectionModal';
import { DashboardView } from './components/DashboardView';
import { FeedbackForm } from './components/FeedbackForm';
import { OtpLoginView } from './components/OtpLoginView';
import { PortalHomeView } from './components/PortalHomeView';
import { QrCodeView } from './components/QrCodeView';
import { SetupGuideView } from './components/SetupGuideView';
import { LANGUAGE_OPTIONS, UI_TRANSLATIONS } from './i18n/translations';
import {
  fetchFormCatalog,
  getDataSourceMode,
  getStoredFormCatalog,
  hydrateGasUrlFromSearch,
  logoutDashboardSession,
} from './services/feedbackApi';
import {
  AppView,
  AuthSession,
  DataSourceMode,
  FormCatalog,
  LanguageCode,
  ThemeMode,
} from './types/feedback';

const STORAGE_LANG_KEY = 'mfg_ui_lang';
const STORAGE_THEME_KEY = 'mfg_ui_theme_v2';

// Ensure ?gas=... from scanned QR links is stored before computing initial dataMode
hydrateGasUrlFromSearch();

function getInitialView(): AppView {
  try {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view');
    if (v === 'form' || v === 'feedback') return 'feedback';
    if (v === 'qr') return 'qr';
    if (v === 'dashboard') return 'dashboard';
    if (v === 'setup') return 'setup';
    if (v === 'portal') return 'portal';

    const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    if (path === '/form' || path === '/feedback') return 'feedback';
    if (path === '/qr') return 'qr';
    if (path === '/dashboard') return 'dashboard';
    if (path === '/setup') return 'setup';
    if (path === '/portal') return 'portal';
  } catch {
    // Ignore URL parsing errors
  }
  return 'feedback';
}

function getInitialLang(): LanguageCode {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'si' || saved === 'en' || saved === 'ta') return saved;
  } catch {
    // Ignore
  }
  return 'si';
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore
  }
  return 'dark';
}

function syncViewInUrl(view: AppView) {
  try {
    const url = new URL(window.location.href);
    const paramValue = view === 'feedback' ? 'form' : view;
    if (view === 'feedback') {
      url.searchParams.delete('view');
    } else {
      url.searchParams.set('view', paramValue);
    }
    window.history.replaceState(null, '', url.toString());
  } catch {
    // Ignore URL update errors
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(getInitialView);
  const [lang, setLang] = useState<LanguageCode>(getInitialLang);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [dataMode, setDataMode] = useState<DataSourceMode>(getDataSourceMode);
  const [isConnectionOpen, setIsConnectionOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [refreshSignal, setRefreshSignal] = useState(0);

  // OTP session token strictly in memory state (never localStorage/sessionStorage)
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [previewBypass, setPreviewBypass] = useState(false);
  const [formCatalog, setFormCatalog] = useState<FormCatalog>(getStoredFormCatalog);

  const t = UI_TRANSLATIONS[lang];

  useEffect(() => {
    let active = true;
    fetchFormCatalog().then((loaded) => {
      if (active) setFormCatalog(loaded);
    });
    return () => {
      active = false;
    };
  }, [dataMode, refreshSignal]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  const navigateTo = useCallback((view: AppView) => {
    setActiveView(view);
    setIsMobileMenuOpen(false);
    syncViewInUrl(view);
  }, []);

  const handleConnectionChanged = useCallback(() => {
    const nextMode = getDataSourceMode();
    setDataMode(nextMode);
    if (nextMode === 'live') {
      setPreviewBypass(false);
    }
    setRefreshSignal((prev) => prev + 1);
  }, []);

  const handleFeedbackSubmitted = useCallback(() => {
    setRefreshSignal((prev) => prev + 1);
  }, []);

  const handleAuthenticated = useCallback((session: AuthSession) => {
    setAuthSession(session);
    setPreviewBypass(false);
  }, []);

  const handleLogout = useCallback(() => {
    const token = authSession?.token;
    setAuthSession(null);
    setPreviewBypass(false);
    if (token) {
      logoutDashboardSession(token);
    }
  }, [authSession]);

  const handleUnauthorized = useCallback(() => {
    setAuthSession(null);
    setPreviewBypass(false);
  }, []);

  const isSessionValid = Boolean(
    authSession && authSession.expiresAt > Date.now()
  );
  const canAccessDashboard =
    isSessionValid || (previewBypass && dataMode !== 'live');
  const isPublicTabShell = activeView === 'feedback' || activeView === 'qr';

  const navItems: Array<{
    id: AppView;
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'portal', label: t.navPortal, icon: Home },
    { id: 'feedback', label: t.navForm, icon: ClipboardCheck },
    { id: 'qr', label: t.navQr, icon: QrCode },
    { id: 'dashboard', label: t.navDashboard, icon: BarChart3 },
    { id: 'setup', label: t.navSetup, icon: Settings },
  ];

  const renderSidebarInner = (onCloseDrawer?: () => void) => (
    <div className="flex flex-col h-full text-slate-100 p-5 justify-between">
      <div className="space-y-6">
        {/* Brand Block */}
        <div className="flex items-start justify-between gap-2 pb-4 border-b border-white/10">
          <button
            type="button"
            onClick={() => navigateTo('portal')}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded cursor-pointer"
          >
            <span className="block text-sm font-bold leading-snug text-white">
              {t.brandTitle}
            </span>
            <span className="block text-[11px] text-slate-400 mt-1">
              {t.brandSubtitle}
            </span>
          </button>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label={t.closeMenu}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Main Navigation" className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-medium transition-colors text-left cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-sky-500/25 to-indigo-500/25 border border-cyan-400/35 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-white/8 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Bottom Controls: Trilingual Switcher, Dual Theme Switcher & Sheet Connection */}
      <div className="space-y-4 pt-5 border-t border-white/10">
        {/* Trilingual Selector */}
        <div>
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 mb-2">
            <Globe className="w-3.5 h-3.5" />
            {t.languageLabel}
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-white/5 border border-white/10 rounded-xl">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLang(opt.code)}
                className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  lang === opt.code
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-300 hover:text-white border border-transparent'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>
        </div>

        {/* Light / Dark Mode Switch */}
        <div>
          <span className="block text-[11px] font-medium text-slate-400 mb-2">
            {t.themeLabel}
          </span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-white/5 border border-white/10 rounded-xl">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                theme === 'light'
                  ? 'bg-white text-slate-900'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                theme === 'dark'
                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                  : 'text-slate-300 hover:text-white border border-transparent'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        {/* Sheet Connection Action */}
        <button
          type="button"
          onClick={() => {
            setIsMobileMenuOpen(false);
            setIsConnectionOpen(true);
          }}
          className="w-full flex items-center justify-center gap-2 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/18 border border-white/15 text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <Database className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
          <span className="truncate">
            {dataMode === 'live' ? t.liveConnected : t.connectSheet}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen flex bg-[#E0EAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 print:block print:min-h-0 print:bg-white print:text-slate-900">
      {/* Scenic Architectural Backdrop + Apple Frost / Obsidian Refraction Orbs Behind Glass */}
      <div
        aria-hidden="true"
        className="no-print fixed inset-0 z-0 pointer-events-none overflow-hidden"
      >
        <img
          src={theme === 'dark' ? darkBackdropImg : lightBackdropImg}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-35 dark:opacity-30 scale-[1.02]"
        />
        <div className="absolute inset-0 glass-canvas" />
        {/* #3B82F6 Blue & #8B5CF6 Violet Orbs in Obsidian Refraction Dark Mode */}
        <div
          className="hidden dark:block absolute -top-28 -left-24 w-[520px] h-[520px] rounded-full blur-[130px] opacity-40"
          style={{ background: '#3B82F6' }}
        />
        <div
          className="hidden dark:block absolute bottom-[-140px] right-[-100px] w-[560px] h-[560px] rounded-full blur-[140px] opacity-35"
          style={{ background: '#8B5CF6' }}
        />
      </div>

      {/* Desktop Fixed Dark Glass Sidebar (Management Views Only) */}
      {!isPublicTabShell && (
        <aside className="no-print hidden lg:flex flex-col w-[272px] shrink-0 sticky top-0 h-screen z-20 sidebar-glass border-r">
          {renderSidebarInner()}
        </aside>
      )}

      {/* Mobile Slide-Out Drawer (Management Views Only) */}
      <AnimatePresence>
        {!isPublicTabShell && isMobileMenuOpen && (
          <div className="no-print lg:hidden fixed inset-0 z-40 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-50 w-[280px] max-w-[85vw] h-full sidebar-glass border-r"
            >
              {renderSidebarInner(() => setIsMobileMenuOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col min-h-screen print:block print:min-h-0">
        {isPublicTabShell ? (
          /* Public Kiosk / Tab Header: Displays ONLY Feedback Form & QR Code Tabs */
          <header className="no-print glass-surface border-x-0 border-t-0 sticky top-0 z-30">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center justify-between gap-3 min-w-0">
                <div className="min-w-0">
                  <span className="block text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                    {t.brandTitle}
                  </span>
                  <span className="block text-[11px] text-slate-600 dark:text-slate-300 truncate">
                    {t.brandSubtitle}
                  </span>
                </div>

                {/* Mobile Compact Lang + Theme Controls */}
                <div className="flex sm:hidden items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLang(lang === 'si' ? 'en' : lang === 'en' ? 'ta' : 'si')
                    }
                    className="glass-button-subtle px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    {LANGUAGE_OPTIONS.find((l) => l.code === lang)?.short}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                    aria-label={t.themeLabel}
                    className="glass-button-subtle p-2 rounded-lg cursor-pointer"
                  >
                    {theme === 'light' ? (
                      <Moon className="w-4 h-4" />
                    ) : (
                      <Sun className="w-4 h-4 text-cyan-300" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3">
                {/* 2-Tab Switcher: Feedback Form | QR Code */}
                <div
                  role="tablist"
                  aria-label="Form and QR Views"
                  className="inline-flex items-center p-1 bg-white/45 dark:bg-[#090D16]/70 border border-white/60 dark:border-white/15 rounded-xl w-full sm:w-auto"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeView === 'feedback'}
                    onClick={() => navigateTo('feedback')}
                    className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      activeView === 'feedback'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                        : 'text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-sky-300'
                    }`}
                  >
                    <ClipboardCheck className="w-4 h-4 shrink-0" />
                    <span>{t.navForm}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeView === 'qr'}
                    onClick={() => navigateTo('qr')}
                    className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      activeView === 'qr'
                        ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm'
                        : 'text-slate-700 dark:text-slate-300 hover:text-violet-700 dark:hover:text-violet-300'
                    }`}
                  >
                    <QrCode className="w-4 h-4 shrink-0" />
                    <span>{t.navQr}</span>
                  </button>
                </div>

                {/* Desktop Compact Lang + Theme Controls */}
                <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                  <div className="inline-flex items-center p-0.5 bg-white/40 dark:bg-white/5 border border-white/60 dark:border-white/15 rounded-xl">
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => setLang(opt.code)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          lang === opt.code
                            ? 'bg-blue-600 text-white dark:bg-cyan-500/30 dark:text-cyan-200'
                            : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                        }`}
                      >
                        {opt.short}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                    aria-label={t.themeLabel}
                    className="glass-button-subtle p-2 rounded-xl cursor-pointer"
                  >
                    {theme === 'light' ? (
                      <Moon className="w-4 h-4" />
                    ) : (
                      <Sun className="w-4 h-4 text-cyan-300" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </header>
        ) : (
          /* Compact Mobile Top Header for Management Views */
          <header className="no-print lg:hidden glass-surface border-x-0 border-t-0 sticky top-0 z-30">
            <div className="px-4 h-14 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(true)}
                  aria-label={t.openMenu}
                  className="p-2 -ml-1 rounded-xl text-slate-800 dark:text-slate-100 hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('portal')}
                  className="text-sm font-bold text-slate-900 dark:text-white truncate text-left cursor-pointer"
                >
                  {t.brandTitle}
                </button>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLang(lang === 'si' ? 'en' : lang === 'en' ? 'ta' : 'si')
                  }
                  className="glass-button-subtle px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  {LANGUAGE_OPTIONS.find((l) => l.code === lang)?.short}
                </button>
                <button
                  type="button"
                  onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                  aria-label={t.themeLabel}
                  className="glass-button-subtle p-2 rounded-lg cursor-pointer"
                >
                  {theme === 'light' ? (
                    <Moon className="w-4 h-4" />
                  ) : (
                    <Sun className="w-4 h-4 text-cyan-300" />
                  )}
                </button>
              </div>
            </div>
          </header>
        )}

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeView === 'portal' && (
                <PortalHomeView
                  lang={lang}
                  onNavigate={navigateTo}
                  isAuthenticated={isSessionValid}
                  userEmail={authSession?.email}
                />
              )}

              {activeView === 'feedback' && (
                <FeedbackForm
                  lang={lang}
                  dataMode={dataMode}
                  catalog={formCatalog}
                  showPortalBack={false}
                  onSubmitted={handleFeedbackSubmitted}
                  onOpenConnection={() => setIsConnectionOpen(true)}
                  onOpenSetup={() => navigateTo('setup')}
                  onOpenQr={() => navigateTo('qr')}
                  onBackPortal={() => navigateTo('portal')}
                />
              )}

              {activeView === 'qr' && (
                <QrCodeView
                  lang={lang}
                  dataMode={dataMode}
                  refreshSignal={refreshSignal}
                  showPortalBack={false}
                  onOpenFeedback={() => navigateTo('feedback')}
                  onOpenConnection={() => setIsConnectionOpen(true)}
                  onBackPortal={() => navigateTo('portal')}
                />
              )}

              {activeView === 'dashboard' &&
                (canAccessDashboard ? (
                  <DashboardView
                    lang={lang}
                    theme={theme}
                    refreshSignal={refreshSignal}
                    authToken={authSession?.token}
                    userEmail={authSession?.email}
                    catalog={formCatalog}
                    onCatalogSaved={setFormCatalog}
                    onModeDetected={setDataMode}
                    onOpenConnection={() => setIsConnectionOpen(true)}
                    onLogout={handleLogout}
                    onUnauthorized={handleUnauthorized}
                  />
                ) : (
                  <OtpLoginView
                    lang={lang}
                    dataMode={dataMode}
                    onAuthenticated={handleAuthenticated}
                    onBypassPreview={() => setPreviewBypass(true)}
                    onOpenConnection={() => setIsConnectionOpen(true)}
                    onBackPortal={() => navigateTo('portal')}
                  />
                ))}

              {activeView === 'setup' && (
                <SetupGuideView
                  lang={lang}
                  onOpenConnection={() => setIsConnectionOpen(true)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="no-print glass-surface border-x-0 border-b-0 mt-10">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span>{t.footerText}</span>
            {isPublicTabShell ? (
              <button
                type="button"
                onClick={() => navigateTo('dashboard')}
                className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline-offset-2 hover:underline cursor-pointer"
              >
                {t.navDashboard}
              </button>
            ) : (
              <div className="flex items-center gap-3 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={() => navigateTo('feedback')}
                  className="hover:text-slate-900 dark:hover:text-white underline-offset-2 hover:underline cursor-pointer"
                >
                  {t.navForm} (?view=form)
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => navigateTo('qr')}
                  className="hover:text-slate-900 dark:hover:text-white underline-offset-2 hover:underline cursor-pointer"
                >
                  {t.navQr} (?view=qr)
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard')}
                  className="hover:text-slate-900 dark:hover:text-white underline-offset-2 hover:underline cursor-pointer"
                >
                  {t.navDashboard} (?view=dashboard)
                </button>
              </div>
            )}
          </div>
        </footer>
      </div>

      <ConnectionModal
        isOpen={isConnectionOpen}
        onClose={() => setIsConnectionOpen(false)}
        onConnectionChanged={handleConnectionChanged}
      />
    </div>
  );
}
