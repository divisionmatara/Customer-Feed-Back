import {
  BRANCH_OPTIONS,
  RATING_LABELS,
  RATING_SCORE_MAP,
  TASK_OPTIONS,
} from '../constants/gasCode';
import {
  AuthSession,
  DashboardData,
  DataSourceMode,
  FeedbackFormPayload,
  FeedbackRecord,
  FormCatalog,
} from '../types/feedback';

const STORAGE_GAS_URL_KEY = 'mfg_gas_webapp_url';
const STORAGE_PUBLIC_ORIGIN_KEY = 'mfg_public_site_url';
const STORAGE_PREVIEW_RECORDS_KEY = 'mfg_preview_feedback_records';
const STORAGE_CSV_RECORDS_KEY = 'mfg_csv_feedback_records';
const STORAGE_FORM_CATALOG_KEY = 'mfg_form_catalog_v1';

// Sample preview records reflecting Matara Four Gravets structure (anonymized contacts)
const INITIAL_PREVIEW_RECORDS: FeedbackRecord[] = [
  {
    rowNumber: 35,
    timestamp: '2026-10-29 09:41',
    dateOnly: '2026-10-29',
    branch: 'ඉඩම් අංශය',
    task: 'ඉඩම් සේවා',
    visitCount: 'පළමු වතාව',
    quality: 'ඉතා හොඳයි',
    reason: '',
    staff: 'ඉතා හොඳයි',
    suggestions: 'සේවාව කඩිනම්ව ලැබුණි.',
    customerName: 'නියැදි පරිශීලක 01',
    contactNumber: '07X-XXXX101',
  },
  {
    rowNumber: 42,
    timestamp: '2026-11-05 10:11',
    dateOnly: '2026-11-05',
    branch: 'පාලන අංශය',
    task: 'වෙනත්: අස්වැසුම අංශයට පැමිණීම',
    visitCount: 'හතරවන වතාව හෝ ඊට වැඩි',
    quality: 'ඉතා අඩුයි',
    reason: 'තෝරා ගැනීමේ දුර්වලභාවය',
    staff: 'ඉතා අඩුයි',
    suggestions: 'මීට වැඩිය කාරුණික වෙන්න පුළුවන් නම් හොඳයි',
    customerName: 'නියැදි පරිශීලක 02',
    contactNumber: '07X-XXXX102',
  },
  {
    rowNumber: 51,
    timestamp: '2026-11-05 11:32',
    dateOnly: '2026-11-05',
    branch: 'රෙජිස්ට්‍රාර් අංශය',
    task: 'ආයතනික සේවා',
    visitCount: 'පළමු වතාව',
    quality: 'ඉතා හොඳයි',
    reason: '',
    staff: 'ඉතා හොඳයි',
    suggestions: '',
    customerName: 'නියැදි පරිශීලක 03',
    contactNumber: '07X-XXXX103',
  },
  {
    rowNumber: 52,
    timestamp: '2026-11-05 14:06',
    dateOnly: '2026-11-05',
    branch: 'සමාජ සේවා අංශය',
    task: 'ජනාධිපති අරමුදල',
    visitCount: 'දෙවන වතාව',
    quality: 'ඉතා හොඳයි',
    reason: '',
    staff: 'ඉතා හොඳයි',
    suggestions: 'ජනාධිපති අරමුදලට අදාළ කටයුතු ඉතා සුහදව ඉටුකර දුනි.',
    customerName: 'නියැදි පරිශීලක 04',
    contactNumber: '07X-XXXX104',
  },
  {
    rowNumber: 65,
    timestamp: '2026-11-06 11:36',
    dateOnly: '2026-11-06',
    branch: 'ගිණුම් අංශය',
    task: 'ආයතනික සේවා',
    visitCount: 'හතරවන වතාව හෝ ඊට වැඩි',
    quality: 'සාමාන්‍යයි',
    reason: '',
    staff: 'සාමාන්‍යයි',
    suggestions: 'කාලය තවදුරටත් ඉතිරි කළ හැකි නම් වඩා හොඳයි.',
    customerName: 'නියැදි පරිශීලක 05',
    contactNumber: '07X-XXXX105',
  },
  {
    rowNumber: 73,
    timestamp: '2026-11-11 09:35',
    dateOnly: '2026-11-11',
    branch: 'පාලන අංශය',
    task: 'වෙනත්: ව්‍යාපාර නාම ලියාපදිංචිය',
    visitCount: 'දෙවන වතාව',
    quality: 'ඉතා හොඳයි',
    reason: '',
    staff: 'ඉතා හොඳයි',
    suggestions: 'ඉතා හොඳට ඒ සේවය ඉටුකරයි.',
    customerName: 'නියැදි පරිශීලක 06',
    contactNumber: '07X-XXXX106',
  },
  {
    rowNumber: 78,
    timestamp: '2026-11-11 10:38',
    dateOnly: '2026-11-11',
    branch: 'විශ්‍රාම වැටුප් අංශය',
    task: 'ආයතනික සේවා',
    visitCount: 'දෙවන වතාව',
    quality: 'හොඳයි',
    reason: '',
    staff: 'හොඳයි',
    suggestions: '',
    customerName: 'නියැදි පරිශීලක 07',
    contactNumber: '07X-XXXX107',
  },
  {
    rowNumber: 86,
    timestamp: '2026-11-11 12:16',
    dateOnly: '2026-11-11',
    branch: 'රෙජිස්ට්‍රාර් අංශය',
    task: 'ආයතනික සේවා',
    visitCount: 'පළමු වතාව',
    quality: 'සාමාන්‍යයි',
    reason: 'පෝලිම් කාලය මඳක් වැඩියි',
    staff: 'සාමාන්‍යයි',
    suggestions: 'සහතික පත්‍ර නිකුත් කිරීම වේගවත් කළ හැකි නම් අගනේය.',
    customerName: 'නියැදි පරිශීලක 08',
    contactNumber: '07X-XXXX108',
  },
  {
    rowNumber: 128,
    timestamp: '2026-11-16 15:43',
    dateOnly: '2026-11-16',
    branch: 'රෙජිස්ට්‍රාර් අංශය',
    task: 'සහතික හා ලිපි ලබාගැනීම',
    visitCount: 'පළමු වතාව',
    quality: 'සාමාන්‍යයි',
    reason: '',
    staff: 'හොඳයි',
    suggestions: '',
    customerName: 'නියැදි පරිශීලක 09',
    contactNumber: '07X-XXXX109',
  },
  {
    rowNumber: 133,
    timestamp: '2026-11-17 10:13',
    dateOnly: '2026-11-17',
    branch: 'සමාජ සේවා අංශය',
    task: 'වෙනත්: ප්‍රජා විශෝධක නිලධාරීන් හමුවීම.',
    visitCount: 'දෙවන වතාව',
    quality: 'ඉතා අඩුයි',
    reason: 'නිලධාරීන් හමුවීමට රැඳී සිටීමට සිදු විය',
    staff: 'හොඳයි',
    suggestions: '',
    customerName: 'නියැදි පරිශීලක 10',
    contactNumber: '07X-XXXX110',
  },
  {
    rowNumber: 160,
    timestamp: '2026-11-20 12:23',
    dateOnly: '2026-11-20',
    branch: 'සමාජ සේවා අංශය',
    task: 'වෙනත්: සංස්කෘතික අංශයට පැමිණීම',
    visitCount: 'දෙවන වතාව',
    quality: 'ඉතා හොඳයි',
    reason: '',
    staff: 'ඉතා හොඳයි',
    suggestions: 'සියලුම නිලධාරීන්ගේ සුහද සේවය අගය කරමි.',
    customerName: 'නියැදි පරිශීලක 11',
    contactNumber: '07X-XXXX111',
  },
  {
    rowNumber: 182,
    timestamp: '2026-11-30 14:02',
    dateOnly: '2026-11-30',
    branch: 'ඉඩම් අංශය',
    task: 'වෙනත්: ඉඩම් අත්පත් කිරීම.',
    visitCount: 'දෙවන වතාව',
    quality: 'ඉතා හොඳයි',
    reason: '',
    staff: 'ඉතා හොඳයි',
    suggestions: 'නිලධාරීන් සියලු දෙනාම උදව් කළා. බෙහෙවින්ම ස්තුතිවන්ත වෙමි.',
    customerName: 'නියැදි පරිශීලක 12',
    contactNumber: '07X-XXXX112',
  },
];

export function isValidGasWebAppUrl(url: string): boolean {
  const cleaned = String(url || '').trim();
  return /^https:\/\/script\.google\.com\/macros\/(?:u\/\d+\/)?s\/[A-Za-z0-9_-]+\/exec(?:\?.*)?$/i.test(
    cleaned
  );
}

export function getEnvGasUrl(): string {
  return String(import.meta.env.VITE_GAS_WEBAPP_URL || '').trim();
}

export function getStoredGasUrl(): string {
  try {
    return localStorage.getItem(STORAGE_GAS_URL_KEY)?.trim() || '';
  } catch {
    return '';
  }
}

export function getActiveGasUrl(): string {
  return getStoredGasUrl() || getEnvGasUrl();
}

export function setStoredGasUrl(url: string): void {
  try {
    const cleaned = url.trim();
    if (cleaned) {
      localStorage.setItem(STORAGE_GAS_URL_KEY, cleaned);
    } else {
      localStorage.removeItem(STORAGE_GAS_URL_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function hydrateGasUrlFromSearch(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const url = new URL(window.location.href);
    const gasParam = url.searchParams.get('gas')?.trim() || '';
    if (!gasParam) return false;
    if (isValidGasWebAppUrl(gasParam)) {
      setStoredGasUrl(gasParam);
      url.searchParams.delete('gas');
      window.history.replaceState(null, '', url.toString());
      return true;
    }
  } catch {
    // Ignore invalid URL query params
  }
  return false;
}

export function isPreviewOrLocalOrigin(origin?: string): boolean {
  try {
    const target = origin || (typeof window !== 'undefined' ? window.location.origin : '');
    if (!target) return false;
    const host = new URL(target).hostname.toLowerCase();
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.run.app')
    );
  } catch {
    return false;
  }
}

export function getPublicSiteOrigin(): string {
  try {
    const saved = localStorage.getItem(STORAGE_PUBLIC_ORIGIN_KEY)?.trim() || '';
    if (saved) {
      const parsed = new URL(saved);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    }
  } catch {
    // Ignore
  }
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
}

export function setPublicSiteOrigin(rawUrl: string): string {
  const cleaned = rawUrl.trim();
  if (!cleaned) {
    try {
      localStorage.removeItem(STORAGE_PUBLIC_ORIGIN_KEY);
    } catch {
      // Ignore
    }
    return typeof window !== 'undefined' ? window.location.origin : '';
  }
  const withProto = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  const parsed = new URL(withProto);
  const origin = parsed.origin;
  try {
    localStorage.setItem(STORAGE_PUBLIC_ORIGIN_KEY, origin);
  } catch {
    // Ignore
  }
  return origin;
}

export function hasCustomCsvData(): boolean {
  try {
    return Boolean(localStorage.getItem(STORAGE_CSV_RECORDS_KEY));
  } catch {
    return false;
  }
}

export function clearCustomCsvData(): void {
  try {
    localStorage.removeItem(STORAGE_CSV_RECORDS_KEY);
  } catch {
    // Ignore
  }
}

export function getDataSourceMode(): DataSourceMode {
  if (getActiveGasUrl()) return 'live';
  if (hasCustomCsvData()) return 'csv';
  return 'preview';
}

function normalizeText(value: string): string {
  return value.trim();
}

function sanitizeList(items: unknown, fallback: readonly string[]): string[] {
  if (!Array.isArray(items)) return [...fallback];
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const item of items) {
    const val = String(item || '').trim().slice(0, 120);
    if (val && !seen.has(val) && cleaned.length < 100) {
      seen.add(val);
      cleaned.push(val);
    }
  }
  return cleaned.length > 0 ? cleaned : [...fallback];
}

export function getDefaultFormCatalog(): FormCatalog {
  return {
    branches: [...BRANCH_OPTIONS],
    tasks: [...TASK_OPTIONS],
  };
}

export function getStoredFormCatalog(): FormCatalog {
  try {
    const raw = localStorage.getItem(STORAGE_FORM_CATALOG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FormCatalog>;
      return {
        branches: sanitizeList(parsed.branches, BRANCH_OPTIONS),
        tasks: sanitizeList(parsed.tasks, TASK_OPTIONS),
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return getDefaultFormCatalog();
}

function storeFormCatalogLocally(catalog: FormCatalog): FormCatalog {
  const clean: FormCatalog = {
    branches: sanitizeList(catalog.branches, BRANCH_OPTIONS),
    tasks: sanitizeList(catalog.tasks, TASK_OPTIONS),
  };
  try {
    localStorage.setItem(STORAGE_FORM_CATALOG_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage write errors
  }
  return clean;
}

export async function fetchFormCatalog(): Promise<FormCatalog> {
  const localCatalog = getStoredFormCatalog();
  const activeUrl = getActiveGasUrl();
  if (!activeUrl) return localCatalog;

  try {
    const response = await fetch(activeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'getOptions' }),
      redirect: 'follow',
    });
    const text = await response.text();
    const parsed = JSON.parse(text) as { ok?: boolean; data?: Partial<FormCatalog> };
    if (parsed.ok && parsed.data && Array.isArray(parsed.data.branches) && Array.isArray(parsed.data.tasks)) {
      return storeFormCatalogLocally({
        branches: parsed.data.branches,
        tasks: parsed.data.tasks,
      });
    }
  } catch {
    // Fallback silently to local cached catalog if GAS hasn't been redeployed yet
  }
  return localCatalog;
}

export async function saveFormCatalog(
  catalog: FormCatalog,
  authToken?: string
): Promise<{ savedRemote: boolean; catalog: FormCatalog }> {
  const clean = storeFormCatalogLocally(catalog);
  const activeUrl = getActiveGasUrl();

  if (activeUrl && authToken) {
    try {
      const response = await fetch(activeUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'saveOptions',
          token: authToken,
          branches: clean.branches,
          tasks: clean.tasks,
        }),
        redirect: 'follow',
      });
      const text = await response.text();
      const parsed = JSON.parse(text) as {
        ok?: boolean;
        data?: Partial<FormCatalog>;
        error?: string;
      };
      if (parsed.ok && parsed.data) {
        const synced = storeFormCatalogLocally({
          branches: parsed.data.branches || clean.branches,
          tasks: parsed.data.tasks || clean.tasks,
        });
        return { savedRemote: true, catalog: synced };
      }
      if (parsed.error && parsed.error.includes('UNAUTHORIZED')) {
        throw new Error(parsed.error);
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('UNAUTHORIZED')) {
        throw err;
      }
      // If remote GAS script is an older version without saveOptions, preserve local save & notify
    }
  }

  return { savedRemote: false, catalog: clean };
}

export function computeDashboardFromRecords(
  allRecords: FeedbackRecord[],
  year: string = 'all',
  month: string = 'all'
): DashboardData {
  const filtered = allRecords.filter((rec) => {
    if (year === 'all' && month === 'all') return true;
    if (!rec.dateOnly) return false;
    const y = rec.dateOnly.slice(0, 4);
    const m = String(Number(rec.dateOnly.slice(5, 7)));
    if (year !== 'all' && year !== y) return false;
    if (month !== 'all' && month !== m) return false;
    return true;
  });

  const branches = Array.from(
    new Set(filtered.map((r) => r.branch).filter(Boolean))
  ).sort();

  const average = (field: 'quality' | 'staff'): number => {
    const scored = filtered
      .map((r) => RATING_SCORE_MAP[r[field]])
      .filter((n): n is number => typeof n === 'number');
    if (!scored.length) return 0;
    return scored.reduce((a, b) => a + b, 0) / scored.length;
  };

  return {
    records: filtered,
    branches,
    ratingLabels: [...RATING_LABELS],
    staffRatingLabels: [...RATING_LABELS],
    total: filtered.length,
    averageQuality: average('quality'),
    averageStaff: average('staff'),
  };
}

function getPreviewRecords(): FeedbackRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREVIEW_RECORDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FeedbackRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore
  }
  return INITIAL_PREVIEW_RECORDS;
}

function getCsvRecords(): FeedbackRecord[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_CSV_RECORDS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FeedbackRecord[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function testGasConnection(url: string): Promise<{
  ok: boolean;
  message: string;
}> {
  const cleaned = url.trim();
  if (cleaned.includes('docs.google.com/spreadsheets')) {
    return {
      ok: false,
      message:
        'මෙය Google Sheet ලිපිනයයි. කරුණාකර Apps Script → Deploy → Web App වෙතින් ලැබෙන "https://script.google.com/macros/s/.../exec" URL එක ඇතුළත් කරන්න.',
    };
  }
  if (!cleaned.startsWith('https://script.google.com/')) {
    return {
      ok: false,
      message: 'වලංගු Google Apps Script Web App URL එකක් (https://script.google.com/macros/s/.../exec) ඇතුළත් කරන්න.',
    };
  }
  if (cleaned.includes('/dev')) {
    return {
      ok: false,
      message: 'මෙය Test (/dev) URL එකකි. Deploy → Manage deployments වෙතින් ලැබෙන "/exec" URL එක භාවිතා කරන්න.',
    };
  }
  if (!isValidGasWebAppUrl(cleaned)) {
    return {
      ok: false,
      message: 'Apps Script Web App URL එක "/exec" වලින් අවසන් විය යුතුය.',
    };
  }

  const pingUrl = `${cleaned}${cleaned.includes('?') ? '&' : '?'}action=ping`;
  let res: Response;
  try {
    res = await fetch(pingUrl, { method: 'GET', redirect: 'follow' });
  } catch {
    throw new Error(
      'Apps Script වෙත සම්බන්ධ වීමට නොහැකි විය. Deployment හි "Execute as: Me" සහ "Who has access: Anyone" ලෙස සකසා ඇත්දැයි පරීක්ෂා කරන්න.'
    );
  }
  const text = await res.text();

  let json: {
    ok?: boolean;
    service?: string;
    spreadsheetId?: string;
    spreadsheetName?: string;
    sheetName?: string;
    error?: string;
  };
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(
      'Apps Script වෙතින් JSON ප්‍රතිචාරයක් නොලැබුණි. Deployment හි "Who has access: Anyone" ලෙස තබා නව Version එකක් Deploy කර ඇත්දැයි පරීක්ෂා කරන්න.'
    );
  }

  if (!json.ok) {
    throw new Error(json.error || 'Apps Script සම්බන්ධතාව අසාර්ථක විය.');
  }

  const infoParts = [json.spreadsheetName, json.sheetName, json.spreadsheetId].filter(Boolean);
  const sheetInfo = infoParts.length ? ` (${infoParts.join(' · ')})` : '';

  return {
    ok: true,
    message: `${json.service || 'Google Apps Script සමඟ සාර්ථකව සම්බන්ධ විය.'}${sheetInfo}`,
  };
}

export async function requestDashboardOtp(email: string): Promise<{
  sent: boolean;
  expiresInSeconds: number;
  message: string;
}> {
  const activeUrl = getActiveGasUrl();
  if (!activeUrl) {
    throw new Error(
      'Email OTP යැවීම සඳහා Google Apps Script Web App URL එක සම්බන්ධ කර තිබිය යුතුය.'
    );
  }

  const response = await fetch(activeUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'requestOtp',
      email: email.trim(),
    }),
    redirect: 'follow',
  });

  const text = await response.text();
  let parsed: {
    ok?: boolean;
    data?: { sent: boolean; expiresInSeconds: number; message: string };
    error?: string;
  };
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(
      'Apps Script වෙතින් JSON ප්‍රතිචාරයක් නොලැබුණි. නව Code.gs Deploy කර "Who has access: Anyone" සකසා ඇත්දැයි පරීක්ෂා කරන්න.'
    );
  }

  if (!parsed.ok || !parsed.data) {
    throw new Error(parsed.error || 'OTP කේතය යැවීමේදී දෝෂයක් ඇති විය.');
  }

  return parsed.data;
}

export async function verifyDashboardOtp(
  email: string,
  otp: string
): Promise<AuthSession> {
  const activeUrl = getActiveGasUrl();
  if (!activeUrl) {
    throw new Error(
      'Email OTP තහවුරු කිරීම සඳහා Google Apps Script Web App URL එක සම්බන්ධ කර තිබිය යුතුය.'
    );
  }

  const response = await fetch(activeUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'verifyOtp',
      email: email.trim(),
      otp: otp.trim(),
    }),
    redirect: 'follow',
  });

  const text = await response.text();
  let parsed: {
    ok?: boolean;
    data?: { token: string; email: string; expiresInSeconds: number };
    error?: string;
  };
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(
      'Apps Script වෙතින් JSON ප්‍රතිචාරයක් නොලැබුණි. නව Code.gs Deploy කර ඇත්දැයි පරීක්ෂා කරන්න.'
    );
  }

  if (!parsed.ok || !parsed.data?.token) {
    throw new Error(parsed.error || 'OTP තහවුරු කිරීම අසාර්ථක විය.');
  }

  return {
    token: parsed.data.token,
    email: parsed.data.email,
    expiresAt: Date.now() + Number(parsed.data.expiresInSeconds || 21600) * 1000,
  };
}

export async function logoutDashboardSession(token: string): Promise<void> {
  const activeUrl = getActiveGasUrl();
  if (!activeUrl || !token) return;
  try {
    await fetch(activeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'logout', token }),
      redirect: 'follow',
    });
  } catch {
    // Best-effort server session invalidation
  }
}

export async function fetchDashboardData(
  year: string = 'all',
  month: string = 'all',
  authToken?: string
): Promise<{ data: DashboardData; mode: DataSourceMode }> {
  const activeUrl = getActiveGasUrl();

  if (activeUrl) {
    // Send session token in POST body (text/plain for CORS) rather than URL query string
    const response = await fetch(activeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'dashboard',
        year,
        month,
        token: authToken || '',
      }),
      redirect: 'follow',
    });
    const text = await response.text();

    let parsed: { ok?: boolean; data?: DashboardData; error?: string };
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(
        'Google Apps Script වෙතින් JSON දත්ත ලබා ගැනීමට නොහැකි විය. "Who has access: Anyone" සහ නව Code.gs යෙදවීම පරීක්ෂා කරන්න.'
      );
    }

    if (!parsed.ok || !parsed.data) {
      throw new Error(parsed.error || 'Google Sheet දත්ත ලබා ගැනීමේ දෝෂයකි.');
    }

    if (parsed.data.catalog) {
      storeFormCatalogLocally(parsed.data.catalog);
    }

    return { data: parsed.data, mode: 'live' };
  }

  const csvRecords = getCsvRecords();
  if (csvRecords) {
    return {
      data: computeDashboardFromRecords(csvRecords, year, month),
      mode: 'csv',
    };
  }

  return {
    data: computeDashboardFromRecords(getPreviewRecords(), year, month),
    mode: 'preview',
  };
}

export async function submitFeedback(
  payload: FeedbackFormPayload
): Promise<{ mode: DataSourceMode; number?: number; row?: number }> {
  const activeUrl = getActiveGasUrl();

  if (activeUrl) {
    // Use text/plain;charset=utf-8 to avoid browser CORS preflight OPTIONS on Google Apps Script
    let response: Response;
    try {
      response = await fetch(activeUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          action: 'saveFeedback',
          ...payload,
        }),
        redirect: 'follow',
      });
    } catch {
      throw new Error(
        'Google Apps Script වෙත සම්බන්ධ වීමට නොහැකි විය. Deployment හි "Execute as: Me" සහ "Who has access: Anyone" ලෙස සකසා ඇත්දැයි පරීක්ෂා කරන්න.'
      );
    }

    const text = await response.text();
    let parsed: {
      ok?: boolean;
      data?: { success?: boolean; number?: number; row?: number };
      error?: string;
    };
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(
        'Google Apps Script වෙත දත්ත යැවීමේදී ප්‍රතිචාරය කියවිය නොහැකි විය. Web App URL (/exec) සහ Deploy අවසර ("Who has access: Anyone") පරීක්ෂා කරන්න.'
      );
    }

    if (!parsed.ok) {
      throw new Error(parsed.error || 'ප්‍රතිචාරය සුරැකීම අසාර්ථක විය.');
    }

    return { mode: 'live', number: parsed.data?.number, row: parsed.data?.row };
  }

  // Local preview / CSV fallback storage when GAS URL is not yet linked
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const dateOnly = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const timestamp = `${dateOnly} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

  const currentList = getCsvRecords() || getPreviewRecords();
  const nextRow = currentList.reduce((max, r) => Math.max(max, r.rowNumber), 1) + 1;

  const newRecord: FeedbackRecord = {
    rowNumber: nextRow,
    timestamp,
    dateOnly,
    branch: normalizeText(payload.branch),
    task: normalizeText(payload.task),
    visitCount: normalizeText(payload.visitCount),
    quality: normalizeText(payload.qualityRating),
    reason: normalizeText(payload.reason),
    staff: normalizeText(payload.staffRating),
    suggestions: normalizeText(payload.suggestions),
    customerName: normalizeText(payload.customerName),
    contactNumber: normalizeText(payload.phone),
  };

  const updated = [...currentList, newRecord];
  const targetKey = getCsvRecords() ? STORAGE_CSV_RECORDS_KEY : STORAGE_PREVIEW_RECORDS_KEY;
  localStorage.setItem(targetKey, JSON.stringify(updated));

  return {
    mode: getCsvRecords() ? 'csv' : 'preview',
    number: nextRow,
  };
}

/**
 * RFC-4180 style CSV parser supporting quoted multiline cells exported from Google Sheets.
 * Maps the exact A-O column structure used by getDashboardData().
 */
export function parseAndStoreSheetCsv(csvText: string): number {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentField);
        currentField = '';
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += ch;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  const parsedRecords: FeedbackRecord[] = [];
  const headerRow = rows[0] || [];
  const colMap = {
    timestamp: 1,
    branch: 2,
    visitCount: 3,
    task: 4,
    quality: 5,
    reason: 6,
    staff: 7,
    suggestions: 8,
    customerName: 9,
    contactNumber: 10,
  };

  const detected: Partial<typeof colMap> = {};
  headerRow.forEach((cell, idx) => {
    const h = String(cell || '').trim();
    if (!h) return;
    const low = h.toLowerCase();
    if (low === 'timestamp' || h.includes('දිනය')) {
      if (detected.timestamp === undefined) detected.timestamp = idx;
    } else if (h.includes('අංශය') || h.includes('ශාඛාව')) {
      if (detected.branch === undefined) detected.branch = idx;
    } else if (h.includes('වාර')) {
      if (detected.visitCount === undefined) detected.visitCount = idx;
    } else if (h.includes('පැමිණි කාර්යය') || h.includes('කාර්යය')) {
      if (detected.task === undefined) detected.task = idx;
    } else if (h.includes('ගුණාත්මක')) {
      if (detected.quality === undefined) detected.quality = idx;
    } else if (h.includes('හේතුව')) {
      if (detected.reason === undefined) detected.reason = idx;
    } else if (h.includes('හැසිරීම')) {
      if (detected.staff === undefined) detected.staff = idx;
    } else if (h.includes('යෝජනා')) {
      if (detected.suggestions === undefined) detected.suggestions = idx;
    } else if (h.includes('දුරකථන') || low.includes('phone')) {
      if (detected.contactNumber === undefined) detected.contactNumber = idx;
    } else if (
      h === 'ඔබගේ නම' ||
      h === 'සේවාලාභියාගේ නම' ||
      h === 'නම' ||
      (h.includes('නම') && !h.includes('නම්'))
    ) {
      if (detected.customerName === undefined) detected.customerName = idx;
    }
  });
  Object.assign(colMap, detected);

  // Skip header row (index 0)
  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    if (!cols || cols.length < 6) continue;

    const rawTs = (cols[colMap.timestamp] || '').trim();
    let dateOnly = '';
    let timestamp = rawTs;
    const dmyMatch = rawTs.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[T\s]+(\d{1,2}):(\d{2}))?/);
    if (dmyMatch) {
      const dd = dmyMatch[1].padStart(2, '0');
      const mm = dmyMatch[2].padStart(2, '0');
      const yyyy = dmyMatch[3];
      const hh = (dmyMatch[4] || '00').padStart(2, '0');
      const min = (dmyMatch[5] || '00').padStart(2, '0');
      dateOnly = `${yyyy}-${mm}-${dd}`;
      timestamp = `${dateOnly} ${hh}:${min}`;
    } else if (/^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}/.test(rawTs)) {
      const ymdMatch = rawTs.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2}))?/);
      if (ymdMatch) {
        dateOnly = `${ymdMatch[1]}-${ymdMatch[2].padStart(2, '0')}-${ymdMatch[3].padStart(2, '0')}`;
        timestamp = `${dateOnly} ${(ymdMatch[4] || '00').padStart(2, '0')}:${(ymdMatch[5] || '00').padStart(2, '0')}`;
      }
    }

    const branchVal = (cols[colMap.branch] || '').trim();
    const qualityVal = (cols[colMap.quality] || '').trim();
    const staffVal = (cols[colMap.staff] || '').trim();
    if (!dateOnly && !branchVal && !qualityVal && !staffVal) continue;

    parsedRecords.push({
      rowNumber: r + 1,
      timestamp,
      dateOnly,
      branch: branchVal,
      task: (cols[colMap.task] || '').trim(),
      visitCount: (cols[colMap.visitCount] || '').trim(),
      quality: qualityVal,
      reason: (cols[colMap.reason] || '').trim(),
      staff: staffVal,
      suggestions: (cols[colMap.suggestions] || '').trim(),
      customerName: (cols[colMap.customerName] || '').trim(),
      contactNumber: (cols[colMap.contactNumber] || '').trim(),
    });
  }

  localStorage.setItem(STORAGE_CSV_RECORDS_KEY, JSON.stringify(parsedRecords));
  return parsedRecords.length;
}
