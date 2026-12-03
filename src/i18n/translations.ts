import { LanguageCode } from '../types/feedback';

export const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; label: string; short: string }> = [
  { code: 'si', label: 'සිංහල', short: 'සිං' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ta', label: 'தமிழ்', short: 'த' },
];

export const RATING_TRANSLATIONS: Record<string, Record<LanguageCode, string>> = {
  'ඉතා හොඳයි': { si: 'ඉතා හොඳයි', en: 'Excellent', ta: 'மிக நன்று' },
  'හොඳයි': { si: 'හොඳයි', en: 'Good', ta: 'நன்று' },
  'සාමාන්‍යයි': { si: 'සාමාන්‍යයි', en: 'Average', ta: 'சாதாரணம்' },
  'සාමාන්යයි': { si: 'සාමාන්‍යයි', en: 'Average', ta: 'சாதாரணம்' },
  'අඩුයි': { si: 'අඩුයි', en: 'Poor', ta: 'குறைவு' },
  'ඉතා අඩුයි': { si: 'ඉතා අඩුයි', en: 'Very Poor', ta: 'மிகக் குறைவு' },
  'ඇගයීමක් නැත': { si: 'ඇගයීමක් නැත', en: 'Not Rated', ta: 'மதிப்பீடு இல்லை' },
};

export const BRANCH_TRANSLATIONS: Record<string, Record<LanguageCode, string>> = {
  'සමාජ සේවා අංශය': {
    si: 'සමාජ සේවා අංශය',
    en: 'Social Services Branch',
    ta: 'சமூக சேவைப் பிரிவு',
  },
  'රෙජිස්ට්‍රාර් අංශය': {
    si: 'රෙජිස්ට්‍රාර් අංශය',
    en: 'Registrar Branch',
    ta: 'பதிவாளர் பிரிவு',
  },
  'පාලන අංශය': {
    si: 'පාලන අංශය',
    en: 'Administration Branch',
    ta: 'நிர்வாகப் பிரிவு',
  },
  'ආයතන අංශය': {
    si: 'ආයතන අංශය',
    en: 'Establishment Branch',
    ta: 'நிறுவனப் பிரிவு',
  },
  'ඉඩම් අංශය': {
    si: 'ඉඩම් අංශය',
    en: 'Land Branch',
    ta: 'காணிப் பிரிவு',
  },
  'ගිණුම් අංශය': {
    si: 'ගිණුම් අංශය',
    en: 'Accounts Branch',
    ta: 'கணக்குப் பிரிவு',
  },
  'සංවර්ධන අංශය': {
    si: 'සංවර්ධන අංශය',
    en: 'Development Branch',
    ta: 'அபிவிருத்திப் பிரிவு',
  },
  'විශ්‍රාම වැටුප් අංශය': {
    si: 'විශ්‍රාම වැටුප් අංශය',
    en: 'Pensions Branch',
    ta: 'ஓய்வூதியப் பிரிவு',
  },
  'අස්වැසුම අංශය': {
    si: 'අස්වැසුම අංශය',
    en: 'Aswesuma Branch',
    ta: 'அஸ்வெசும பிரிவு',
  },
};

export const TASK_TRANSLATIONS: Record<string, Record<LanguageCode, string>> = {
  'සමාජ සේවා': { si: 'සමාජ සේවා', en: 'Social Services', ta: 'சமூக சேவைகள்' },
  'සහතික හා ලිපි ලබාගැනීම': {
    si: 'සහතික හා ලිපි ලබාගැනීම',
    en: 'Certificates & Letters',
    ta: 'சான்றிதழ்கள் மற்றும் கடிதங்கள்',
  },
  'ආයතනික සේවා': {
    si: 'ආයතනික සේවා',
    en: 'Institutional Services',
    ta: 'நிறுவன சேவைகள்',
  },
  'ඉඩම් සේවා': { si: 'ඉඩම් සේවා', en: 'Land Services', ta: 'காணி சேவைகள்' },
  'ජනාධිපති අරමුදල': {
    si: 'ජනාධිපති අරමුදල',
    en: "President's Fund",
    ta: 'ஜனாதிபதி நிதியம்',
  },
  'සංවර්ධන සේවා': {
    si: 'සංවර්ධන සේවා',
    en: 'Development Services',
    ta: 'அபிவிருத்தி சேவைகள்',
  },
  'වෙනත්': { si: 'වෙනත්', en: 'Other', ta: 'மற்றவை' },
};

export const VISIT_COUNT_TRANSLATIONS: Record<string, Record<LanguageCode, string>> = {
  'පළමු වතාව': { si: 'පළමු වතාව', en: '1st Visit', ta: 'முதல் வருகை' },
  'දෙවන වතාව': { si: 'දෙවන වතාව', en: '2nd Visit', ta: 'இரண்டாவது வருகை' },
  'තුන්වන වතාව': { si: 'තුන්වන වතාව', en: '3rd Visit', ta: 'மூன்றாவது வருகை' },
  'හතරවන වතාව හෝ ඊට වැඩි': {
    si: 'හතරවන වතාව හෝ ඊට වැඩි',
    en: '4th Visit or More',
    ta: 'நான்காவது அல்லது அதற்கு மேல்',
  },
};

export const MONTH_TRANSLATIONS: Array<{ value: string; si: string; en: string; ta: string }> = [
  { value: '1', si: 'ජනවාරි', en: 'January', ta: 'ஜனவரி' },
  { value: '2', si: 'පෙබරවාරි', en: 'February', ta: 'பிப்ரவரி' },
  { value: '3', si: 'මාර්තු', en: 'March', ta: 'மார்ச்' },
  { value: '4', si: 'අප්‍රේල්', en: 'April', ta: 'ஏப்ரல்' },
  { value: '5', si: 'මැයි', en: 'May', ta: 'மே' },
  { value: '6', si: 'ජූනි', en: 'June', ta: 'ஜூன்' },
  { value: '7', si: 'ජූලි', en: 'July', ta: 'ஜூலை' },
  { value: '8', si: 'අගෝස්තු', en: 'August', ta: 'ஆகஸ்ட்' },
  { value: '9', si: 'සැප්තැම්බර්', en: 'September', ta: 'செப்டம்பர்' },
  { value: '10', si: 'ඔක්තෝබර්', en: 'October', ta: 'அக்டோபர்' },
  { value: '11', si: 'නොවැම්බර්', en: 'November', ta: 'நவம்பர்' },
  { value: '12', si: 'දෙසැම්බර්', en: 'December', ta: 'டிசம்பர்' },
];

export const SHORT_MONTHS: Record<LanguageCode, string[]> = {
  si: ['ජන', 'පෙබ', 'මාර්', 'අප්‍රේ', 'මැයි', 'ජූනි', 'ජූලි', 'අගෝ', 'සැප්', 'ඔක්', 'නොවැ', 'දෙසැ'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ta: ['ஜன', 'பிப்', 'மார்', 'ஏப்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆக', 'செப்', 'அக்', 'நவ', 'டிச'],
};

export function translateValue(
  raw: string,
  map: Record<string, Record<LanguageCode, string>>,
  lang: LanguageCode
): string {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return '';
  if (map[cleaned]) return map[cleaned][lang];
  return cleaned;
}

export function translateTaskValue(raw: string, lang: LanguageCode): string {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return '';
  if (TASK_TRANSLATIONS[cleaned]) return TASK_TRANSLATIONS[cleaned][lang];
  if (cleaned.startsWith('වෙනත්:')) {
    const rest = cleaned.slice('වෙනත්:'.length).trim();
    if (lang === 'en') return `Other: ${rest}`;
    if (lang === 'ta') return `மற்றவை: ${rest}`;
    return cleaned;
  }
  return cleaned;
}

export interface UiStrings {
  brandTitle: string;
  brandSubtitle: string;
  navPortal: string;
  navForm: string;
  navQr: string;
  navDashboard: string;
  navSetup: string;
  themeLabel: string;
  lightMode: string;
  darkMode: string;
  languageLabel: string;
  liveConnected: string;
  connectSheet: string;
  openMenu: string;
  closeMenu: string;
  footerText: string;

  // Portal
  portalKicker: string;
  portalTitle: string;
  portalSubtitle: string;
  portalOpenKicker: string;
  portalOpenTitle: string;
  portalOpenDesc: string;
  portalOpenBtn: string;
  portalQrBtn: string;
  portalDashKickerActive: string;
  portalDashKickerLocked: string;
  portalDashTitle: string;
  portalDashDescActive: string;
  portalDashDescLocked: string;
  portalDashBtnActive: string;
  portalDashBtnLocked: string;

  // Feedback Form
  formKicker: string;
  formTitle: string;
  formDesc: string;
  formPreviewNotice: string;
  formViewSetup: string;
  formSec1: string;
  formBranchLabel: string;
  formBranchPlaceholder: string;
  formBranchOtherOpt: string;
  formBranchOtherPlaceholder: string;
  formVisitLabel: string;
  formVisitPlaceholder: string;
  formTaskLabel: string;
  formTaskPlaceholder: string;
  formTaskOtherPlaceholder: string;
  formSec2: string;
  formQualityLabel: string;
  formReasonLabel: string;
  formReasonPlaceholder: string;
  formStaffLabel: string;
  formSec3: string;
  formNameLabel: string;
  formNamePlaceholder: string;
  formPhoneLabel: string;
  formPhonePlaceholder: string;
  formSuggestionsLabel: string;
  formSuggestionsPlaceholder: string;
  formRequiredHint: string;
  formSubmitBtn: string;
  formSubmittingBtn: string;
  formRequiredError: string;
  formSuccessKicker: string;
  formSuccessTitle: string;
  formSuccessDesc: string;
  formSavedLive: string;
  formSavedPreview: string;
  formSerialLabel: string;
  formNewBtn: string;
  formBackPortal: string;

  // QR View
  qrKicker: string;
  qrTitle: string;
  qrDesc: string;
  qrUrlLabel: string;
  qrCopy: string;
  qrCopied: string;
  qrDownloadPng: string;
  qrPrintPoster: string;
  qrPosterHeadline: string;
  qrPosterDesc: string;
  qrGenerating: string;

  // OTP Login
  otpKicker: string;
  otpTitle: string;
  otpDesc: string;
  otpPreviewNotice: string;
  otpPreviewContinue: string;
  otpEmailLabel: string;
  otpSendBtn: string;
  otpSendingBtn: string;
  otpChangeEmail: string;
  otpCodeLabel: string;
  otpVerifyBtn: string;
  otpVerifyingBtn: string;
  otpResendCountdown: (sec: number) => string;
  otpResendBtn: string;
  otpInvalidEmail: string;
  otpInvalidCode: string;

  // Dashboard
  dashKicker: string;
  dashTitle: string;
  dashSignedInAs: string;
  dashSignOut: string;
  dashYear: string;
  dashAllYears: string;
  dashMonth: string;
  dashAllMonths: string;
  dashBranch: string;
  dashAllBranches: string;
  dashRefresh: string;
  dashReset: string;
  dashPrintCharts: string;
  dashPrintDetails: string;
  dashExportWord: string;
  dashExportExcel: string;
  dashExportCsv: string;
  dashKpiTotal: string;
  dashKpiAvgQuality: string;
  dashKpiAvgStaff: string;
  dashKpiBranches: string;
  dashKpiSatisfactionRate: string;
  dashQualityLabel: string;
  dashStaffLabel: string;
  dashOverviewTitle: string;
  dashOverviewDesc: string;
  dashBranchCompareTitle: string;
  dashBranchCompareDesc: string;
  dashTaskBreakdownTitle: string;
  dashTaskBreakdownDesc: string;
  dashVisitInsightTitle: string;
  dashVisitInsightDesc: string;
  dashPieSectionTitle: string;
  dashPieSectionDesc: string;
  dashNoData: string;
  dashTotalResponses: string;
  dashRankingTitle: string;
  dashRankingDesc: string;
  dashLowReasonsTitle: string;
  dashLowReasonsDesc: string;
  dashNoLowReasons: string;
  dashMonthlyTitle: string;
  dashAnnualTitle: string;
  dashTableTitle: string;
  dashShowingCount: string;
  dashSearchPlaceholder: string;
  dashResponsesUnit: string;

  // Table Headers
  colIndex: string;
  colTimestamp: string;
  colBranch: string;
  colTask: string;
  colVisits: string;
  colQuality: string;
  colReason: string;
  colStaff: string;
  colSuggestions: string;
  colName: string;
  colPhone: string;
  colCount: string;
  colAvgQuality: string;
  colAvgStaff: string;

  // Catalog Editor (Branches & Tasks)
  dashEditListsBtn: string;
  catalogTitle: string;
  catalogSubtitle: string;
  catalogBranchesTitle: string;
  catalogTasksTitle: string;
  catalogAddBranchPlaceholder: string;
  catalogAddTaskPlaceholder: string;
  catalogAddBtn: string;
  catalogSaveBtn: string;
  catalogSavingBtn: string;
  catalogResetBtn: string;
  catalogCancelBtn: string;
  catalogSavedRemote: string;
  catalogSavedLocalOnly: string;
  catalogMinOneError: string;
  catalogOtherTaskHint: string;

  // Summary Pie Charts
  dashSummaryPieSectionTitle: string;
  dashSummaryPieSectionDesc: string;
  dashOverallQualityPieTitle: string;
  dashOverallStaffPieTitle: string;
  dashBranchSharePieTitle: string;

  // Chart Print Filter Modal & Mode Notice
  csvModeNotice: string;
  printModalTitle: string;
  printModalDesc: string;
  printPresetsLabel: string;
  printPresetExecutive: string;
  printPresetBarOnly: string;
  printPresetAllCharts: string;
  printPresetPiesOnly: string;
  printDataFiltersTitle: string;
  printChartsSelectTitle: string;
  printOrientationLabel: string;
  printLandscapeOpt: string;
  printPortraitOpt: string;
  printEstimateLabel: string;
  printPagesUnit: string;
  printNowBtn: string;
  printPreparingBtn: string;
  printSelectAll: string;
  printClearAll: string;
  printNoneSelectedError: string;
  printItemKpis: string;
  printItemOverview: string;
  printItemBranchCompare: string;
  printItemTaskBreakdown: string;
  printItemVisitInsight: string;
  printItemSummaryPies: string;
  printItemMonthlyTrend: string;
  printItemAnnualTrend: string;
  printItemBranchPies: string;
  printItemRanking: string;
  printItemLowReasons: string;
  printBranchPieTabLabel: string;
}

export const UI_TRANSLATIONS: Record<LanguageCode, UiStrings> = {
  si: {
    brandTitle: 'මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය',
    brandSubtitle: 'පාරිභෝගික සේවා ඇගයීම් පද්ධතිය',
    navPortal: 'මුල් පිටුව',
    navForm: 'ප්‍රතිචාර පෝරමය',
    navQr: 'QR කේතය',
    navDashboard: 'විශ්ලේෂණ පුවරුව',
    navSetup: 'පිහිටුවීම',
    themeLabel: 'තේමාව',
    lightMode: 'ආලෝක (Light)',
    darkMode: 'අඳුරු (Dark)',
    languageLabel: 'භාෂාව',
    liveConnected: 'සජීවී සම්බන්ධතාව',
    connectSheet: 'Google Sheet සම්බන්ධ කරන්න',
    openMenu: 'මෙනුව විවෘත කරන්න',
    closeMenu: 'මෙනුව වසන්න',
    footerText: 'මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය · පාරිභෝගික තෘප්තිමත්භාවය මැනීමේ පද්ධතිය',

    portalKicker: 'මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය',
    portalTitle: 'පාරිභෝගික ප්‍රතිචාර හා විශ්ලේෂණ පද්ධතිය',
    portalSubtitle: 'පාරිභෝගිකයින් සඳහා විවෘත ප්‍රතිචාර පෝරමය හා කවුන්ටර QR කේතයද, කළමනාකරණය සඳහා Email OTP මගින් ආරක්ෂිත විශ්ලේෂණ පුවරුවද මෙතැනින් තෝරාගන්න.',
    portalOpenKicker: 'විවෘත ප්‍රවේශය · පෝරමය සහ QR කේතය',
    portalOpenTitle: 'පාරිභෝගික ප්‍රතිචාර පෝරමය සහ QR කේතය',
    portalOpenDesc: 'කිසිදු පිවිසුමකින් තොරව පාරිභෝගිකයින්ට සෘජුවම සේවා ඇගයීම් යොමු කිරීමට විවෘත පෝරමය සහ කවුන්ටරවල ප්‍රදර්ශනය කරන QR කේතය විවෘත කරන්න.',
    portalOpenBtn: 'පෝරමය විවෘත කරන්න',
    portalQrBtn: 'QR කේතය සහ Poster',
    portalDashKickerActive: 'තහවුරු කළ සැසිය · සක්‍රීයයි',
    portalDashKickerLocked: 'Email OTP ආරක්ෂිත · කළමනාකරණ පුවරුව',
    portalDashTitle: 'විශ්ලේෂණ පුවරුව සහ වාර්තා',
    portalDashDescActive: 'ශාඛා කාර්යසාධනය, සවිස්තරාත්මක ප්‍රස්තාර, අඩු ඇගයීම් හේතු සහ Word / Excel / PDF වාර්තා බලන්න.',
    portalDashDescLocked: 'අනුමත විද්‍යුත් තැපැල් ලිපිනයට ලැබෙන ඉලක්කම් 6ක OTP කේතය මගින් ආරක්ෂිතව පිවිස සියලු විශ්ලේෂණ දත්ත පරීක්ෂා කරන්න.',
    portalDashBtnActive: 'විශ්ලේෂණ පුවරුවට යන්න',
    portalDashBtnLocked: 'Email OTP මගින් පිවිසෙන්න',

    formKicker: 'විවෘත ප්‍රවේශය · පාරිභෝගික ඇගයීම',
    formTitle: 'පාරිභෝගික තෘප්තිමත්භාවය ඇගයීමේ පෝරමය',
    formDesc: 'ඔබ අද දින ලබාගත් සේවාව පිළිබඳ අවංක අදහස් පහතින් සටහන් කරන්න. කිසිදු පිවිසුමකින් තොරව සෘජුවම ප්‍රතිචාර යොමු කළ හැක.',
    formPreviewNotice: 'දැනට පවතින්නේ පෙරදසුන් (Preview) ආකාරයයි. සජීවී Google Sheet වෙත දත්ත යැවීම සඳහා Apps Script Web App URL එක සම්බන්ධ කරන්න.',
    formViewSetup: 'පිහිටුවීම් බලන්න',
    formSec1: '01. සේවාව ලබාගත් අංශය සහ කාර්යය',
    formBranchLabel: 'ඔබ සේවය ලබාගත් අංශය (ශාඛාව)',
    formBranchPlaceholder: '-- අංශය තෝරන්න --',
    formBranchOtherOpt: 'වෙනත් අංශයක් (සඳහන් කරන්න)',
    formBranchOtherPlaceholder: 'අංශයේ නම ඇතුළත් කරන්න',
    formVisitLabel: 'මෙම කාර්යය සඳහා පැමිණි වාර ගණන',
    formVisitPlaceholder: '-- වාර ගණන තෝරන්න --',
    formTaskLabel: 'පැමිණි කාර්යය',
    formTaskPlaceholder: '-- කාර්යය තෝරන්න --',
    formTaskOtherPlaceholder: 'ඔබ පැමිණි කාර්යය කෙටියෙන් සඳහන් කරන්න',
    formSec2: '02. සේවා ගුණාත්මකභාවය සහ කාර්ය මණ්ඩල ඇගයීම',
    formQualityLabel: 'සේවා ගුණාත්මකභාවය කෙසේද?',
    formReasonLabel: 'සේවා ගුණාත්මකභාවය පිළිබඳ අඩුපාඩුවක් ඇත්නම්, ඊට හේතුව සඳහන් කරන්න',
    formReasonPlaceholder: 'කරුණාකර හේතුව පැහැදිලිව සඳහන් කරන්න...',
    formStaffLabel: 'කාර්ය මණ්ඩලයේ හැසිරීම සහ සහයෝගය කෙසේද?',
    formSec3: '03. සේවාලාභියාගේ තොරතුරු සහ යෝජනා',
    formNameLabel: 'සේවාලාභියාගේ නම',
    formNamePlaceholder: 'ඔබගේ නම ඇතුළත් කරන්න',
    formPhoneLabel: 'දුරකථන අංකය',
    formPhonePlaceholder: '07X XXX XXXX',
    formSuggestionsLabel: 'ඔබගේ අදහස් හා යෝජනා (ඇත්නම්)',
    formSuggestionsPlaceholder: 'සේවාව තවදුරටත් වැඩිදියුණු කිරීම සඳහා ඔබගේ අදහස් ලියන්න...',
    formRequiredHint: 'ලකුණු කර ඇති ක්ෂේත්‍ර අනිවාර්ය වේ.',
    formSubmitBtn: 'ප්‍රතිචාරය යොමු කරන්න',
    formSubmittingBtn: 'යොමු කරමින් පවතී...',
    formRequiredError: 'කරුණාකර සියලු අනිවාර්ය තොරතුරු (*) සම්පූර්ණ කරන්න.',
    formSuccessKicker: 'ප්‍රතිචාරය සටහන් විය',
    formSuccessTitle: 'ඔබගේ වටිනා ප්‍රතිචාරය සාර්ථකව සටහන් විය',
    formSuccessDesc: 'මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලයේ සේවා ගුණාත්මකභාවය ඉහළ නැංවීමට ඔබ දැක්වූ සහයෝගය අගය කරමු.',
    formSavedLive: 'Google Sheet වෙත සජීවීව සුරැකිණි',
    formSavedPreview: 'පෙරදසුන් ආකාරයෙන් (Browser Storage) සුරැකිණි',
    formSerialLabel: 'අනු අංකය',
    formNewBtn: 'නව ප්‍රතිචාරයක් ඇතුළත් කරන්න',
    formBackPortal: 'මුල් පිටුවට',

    qrKicker: 'විවෘත ප්‍රවේශය · QR කවුන්ටර සබැඳිය',
    qrTitle: 'පාරිභෝගික ප්‍රතිචාර QR කේතය',
    qrDesc: 'මෙම QR කේතය කාර්යාල කවුන්ටරවල හෝ දැන්වීම් පුවරුවල ප්‍රදර්ශනය කරන්න. පාරිභෝගිකයින් එය Scan කළ සැණින් කිසිදු OTP හෝ මුරපදයකින් තොරව විවෘත ප්‍රතිචාර පෝරමය වෙත යොමු කෙරේ.',
    qrUrlLabel: 'විවෘත පෝරමයේ සෘජු ලිපිනය',
    qrCopy: 'පිටපත් කරන්න',
    qrCopied: 'පිටපත් විය',
    qrDownloadPng: 'PNG බාගන්න',
    qrPrintPoster: 'QR Poster Print කරන්න',
    qrPosterHeadline: 'ඔබගේ වටිනා අදහස් අපට දන්වන්න',
    qrPosterDesc: 'අපගේ සේවාවන් තවදුරටත් විධිමත් කිරීම සඳහා පහත QR කේතය ඔබගේ ජංගම දුරකථනයෙන් Scan කරන්න.',
    qrGenerating: 'QR කේතය සකසමින්...',

    otpKicker: 'Email OTP · කළමනාකරණ තහවුරු කිරීම',
    otpTitle: 'විශ්ලේෂණ පුවරුවට පිවිසීම',
    otpDesc: 'පාරිභෝගික ප්‍රතිචාර දත්ත හා වාර්තා ආරක්ෂා කිරීම සඳහා අනුමත විද්‍යුත් තැපැල් ලිපිනයට එවනු ලබන එක්-වරක මුරපදය (OTP) මගින් තහවුරු වන්න.',
    otpPreviewNotice: 'සජීවී Email OTP ක්‍රියාත්මක වීමට Apps Script URL එක සම්බන්ධ කර තිබිය යුතුය.',
    otpPreviewContinue: 'පෙරදසුන් දත්ත පමණක් බලන්න',
    otpEmailLabel: 'අනුමත විද්‍යුත් තැපැල් ලිපිනය',
    otpSendBtn: 'Email වෙත OTP කේතය එවන්න',
    otpSendingBtn: 'OTP කේතය යවමින්...',
    otpChangeEmail: 'වෙනස් කරන්න',
    otpCodeLabel: 'විද්‍යුත් තැපෑලට ලැබුණු ඉලක්කම් 6ක OTP කේතය',
    otpVerifyBtn: 'තහවුරු කර විශ්ලේෂණ පුවරුවට පිවිසෙන්න',
    otpVerifyingBtn: 'තහවුරු කරමින්...',
    otpResendCountdown: (sec) => `නැවත OTP ඉල්ලීමට තත්පර ${sec}ක් රැඳී සිටින්න`,
    otpResendBtn: 'OTP කේතය නැවත එවන්න',
    otpInvalidEmail: 'කරුණාකර වලංගු විද්‍යුත් තැපැල් ලිපිනයක් ඇතුළත් කරන්න.',
    otpInvalidCode: 'කරුණාකර ඉලක්කම් 6ක OTP කේතය ඇතුළත් කරන්න.',

    dashKicker: 'OTP තහවුරු කළ විශ්ලේෂණය',
    dashTitle: 'පාරිභෝගික ප්‍රතිචාර විශ්ලේෂණ පුවරුව',
    dashSignedInAs: 'පිවිසි ගිණුම',
    dashSignOut: 'පිටවන්න',
    dashYear: 'වර්ෂය',
    dashAllYears: 'සියලු වර්ෂ',
    dashMonth: 'මාසය',
    dashAllMonths: 'සියලු මාස',
    dashBranch: 'ශාඛාව',
    dashAllBranches: 'සියලු ශාඛා',
    dashRefresh: 'දත්ත යාවත්කාලීන කරන්න',
    dashReset: 'සියල්ල පෙන්වන්න',
    dashPrintCharts: 'Chart වාර්තාව (PDF/Print)',
    dashPrintDetails: 'විස්තර වගුව Print',
    dashExportWord: 'Word (.docx)',
    dashExportExcel: 'Excel (.xlsx)',
    dashExportCsv: 'CSV',
    dashKpiTotal: 'මුළු ප්‍රතිචාර සංඛ්‍යාව',
    dashKpiAvgQuality: 'සේවා ගුණාත්මකභාවයේ සාමාන්‍යය',
    dashKpiAvgStaff: 'කාර්ය මණ්ඩල හැසිරීමේ සාමාන්‍යය',
    dashKpiBranches: 'ප්‍රතිචාර ලැබුණු ශාඛා',
    dashKpiSatisfactionRate: 'ධනාත්මක තෘප්තිමත් අනුපාතය (4★–5★)',
    dashQualityLabel: 'සේවා ගුණාත්මකභාවය',
    dashStaffLabel: 'කාර්ය මණ්ඩල හැසිරීම',
    dashOverviewTitle: 'සමස්ත ඇගයීම් ව්‍යාප්තිය (සේවා vs කාර්ය මණ්ඩලය)',
    dashOverviewDesc: 'සියලු ප්‍රතිචාරවලින් එක් එක් ඇගයීම් මට්ටම සඳහා ලැබුණු සංඛ්‍යාත්මක සංසන්දනය.',
    dashBranchCompareTitle: 'ශාඛා අනුව සාමාන්‍ය ලකුණු සංසන්දනය (/ 5.0)',
    dashBranchCompareDesc: 'සෑම ශාඛාවකම සේවා ගුණාත්මකභාවය හා කාර්ය මණ්ඩල හැසිරීම සෘජුව සංසන්දනය කරන්න.',
    dashTaskBreakdownTitle: 'පැමිණි කාර්යය අනුව ප්‍රතිචාර ප්‍රමාණය',
    dashTaskBreakdownDesc: 'පැමිණි කාර්යය (Column E) අනුව ලැබුණු ප්‍රතිචාර ප්‍රමාණය.',
    dashVisitInsightTitle: 'පැමිණි වාර ගණන අනුව තෘප්තිමත්භාවය (/ 5.0)',
    dashVisitInsightDesc: 'පළමු වර හා නැවත පැමිණි සේවාලාභීන්ගේ සාමාන්‍ය ඇගයීම් සංසන්දනය.',
    dashPieSectionTitle: 'ශාඛා අනුව Pattern Pie Charts',
    dashPieSectionDesc: 'මුද්‍රණයේදී පවා පැහැදිලිව වෙන්කර හඳුනාගැනීමට Pattern සහ ප්‍රතිශත ඇතුළත් කර ඇත.',
    dashNoData: 'තෝරාගත් කාලසීමාව සඳහා දත්ත නොමැත.',
    dashTotalResponses: 'මුළු ප්‍රතිචාර',
    dashRankingTitle: 'ශාඛා කාර්යසාධන ශ්‍රේණිගත කිරීම',
    dashRankingDesc: 'සේවා ගුණාත්මකභාවය සහ කාර්ය මණ්ඩල හැසිරීමේ සාමාන්‍ය ලකුණු මත පදනම් වේ.',
    dashLowReasonsTitle: 'අඩු ඇගයීම් සඳහා සඳහන් කළ හේතු',
    dashLowReasonsDesc: '“අඩුයි” සහ “ඉතා අඩුයි” ලෙස සේවා ගුණාත්මකභාවය ඇගයූ ප්‍රතිචාරවල සඳහන් හේතු.',
    dashNoLowReasons: 'අඩු ඇගයීම් සඳහා සඳහන් කළ හේතු නොමැත.',
    dashMonthlyTitle: 'මාසික ප්‍රතිචාර සංසන්දනය',
    dashAnnualTitle: 'වාර්ෂික ප්‍රතිචාර සංසන්දනය',
    dashTableTitle: 'ප්‍රතිචාර විස්තර',
    dashShowingCount: 'පෙන්වන ප්‍රතිචාර',
    dashSearchPlaceholder: 'ශාඛාව, ඇගයීම, නම හෝ දිනය සොයන්න...',
    dashResponsesUnit: 'ප්‍රතිචාර',

    colIndex: 'අංකය',
    colTimestamp: 'දිනය / වේලාව',
    colBranch: 'ශාඛාව',
    colTask: 'කාර්යය',
    colVisits: 'වාර ගණන',
    colQuality: 'සේවා ඇගයීම',
    colReason: 'අඩු ඇගයීමට හේතුව',
    colStaff: 'කාර්ය මණ්ඩල හැසිරීම',
    colSuggestions: 'යෝජනා',
    colName: 'නම',
    colPhone: 'දුරකථන අංකය',
    colCount: 'සංඛ්‍යාව',
    colAvgQuality: 'සේවා සාමාන්‍යය',
    colAvgStaff: 'හැසිරීම් සාමාන්‍යය',

    dashEditListsBtn: 'අංශ හා කාර්යයන් සංස්කරණය',
    catalogTitle: 'පෝරමයේ අංශ සහ කාර්යයන් ලැයිස්තු සංස්කරණය',
    catalogSubtitle: 'පාරිභෝගික ප්‍රතිචාර පෝරමයේ පෙන්වන “ඔබ සේවය ලබාගත් අංශ (ශාඛාව)” සහ “පැමිණි කාර්යයන්” ලැයිස්තු මෙතැනින් එක් කිරීම, වෙනස් කිරීම හෝ ඉවත් කිරීම කළ හැක.',
    catalogBranchesTitle: 'ඔබ සේවය ලබාගත් අංශ (ශාඛාව)',
    catalogTasksTitle: 'පැමිණි කාර්යයන්',
    catalogAddBranchPlaceholder: 'නව අංශයක නම ඇතුළත් කරන්න...',
    catalogAddTaskPlaceholder: 'නව කාර්යයක නම ඇතුළත් කරන්න...',
    catalogAddBtn: 'එක් කරන්න',
    catalogSaveBtn: 'වෙනස්කම් සුරකින්න',
    catalogSavingBtn: 'සුරකිමින්...',
    catalogResetBtn: 'මුල් ලැයිස්තුවට',
    catalogCancelBtn: 'වසන්න',
    catalogSavedRemote: 'සියලුම පරිශීලකයින්ට පෙනෙන පරිදි Google Apps Script තුළ සාර්ථකව සුරැකිණි.',
    catalogSavedLocalOnly: 'මෙම බ්‍රවුසරයේ සුරැකිණි. සියලු QR පරිශීලකයින්ටද යාවත්කාලීන වීමට නව Code.gs එක Deploy කරන්න.',
    catalogMinOneError: 'අවම වශයෙන් අංශ 1ක් සහ කාර්යයන් 1ක්වත් තිබිය යුතුය.',
    catalogOtherTaskHint: '“වෙනත්” තේරීම තබා ගැනීමෙන් පාරිභෝගිකයින්ට අතින් කාර්යය ලිවීමේ පහසුකම දිගටම ලැබේ.',

    dashSummaryPieSectionTitle: 'සමස්ත ප්‍රතිශත විශ්ලේෂණය (Pie Charts)',
    dashSummaryPieSectionDesc: 'සේවා ගුණාත්මකභාවය, කාර්ය මණ්ඩල හැසිරීම සහ ශාඛා අනුව ප්‍රතිචාර බෙදී යාම.',
    dashOverallQualityPieTitle: 'සේවා ගුණාත්මකභාවයේ ප්‍රතිශත',
    dashOverallStaffPieTitle: 'කාර්ය මණ්ඩල හැසිරීමේ ප්‍රතිශත',
    dashBranchSharePieTitle: 'ශාඛා අනුව ප්‍රතිචාර ප්‍රතිශත',

    csvModeNotice: 'CSV Mode — මෙම දත්ත පෙන්වන්නේ ආයාත කළ CSV ගොනුවෙන් සහ මෙම බ්‍රව්සරයෙන් පමණි (Google Sheet සජීවීව සම්බන්ධ නැත).',
    printModalTitle: 'Chart වාර්තාව පෙරා (Filter) Print කරන්න',
    printModalDesc: 'අවශ්‍ය වර්ෂය/මාසය/ශාඛාව සහ මුද්‍රණය කළ යුතු Charts තෝරා අවම කඩදාසි ප්‍රමාණයකින් පැහැදිලිව Print හෝ PDF කරන්න.',
    printPresetsLabel: 'ඉක්මන් සැකසුම් (Presets)',
    printPresetExecutive: 'සාරාංශය (පිටු 1–2)',
    printPresetBarOnly: 'Bar Charts පමණක් (පිටු 1)',
    printPresetAllCharts: 'සියලුම Charts (සංයුක්ත)',
    printPresetPiesOnly: 'Pie Charts පමණක්',
    printDataFiltersTitle: 'දත්ත පෙරහන් (Data Filters)',
    printChartsSelectTitle: 'Print කළ යුතු Charts තෝරන්න',
    printOrientationLabel: 'පිටු දිශාව (Orientation)',
    printLandscapeOpt: 'තිරස් (A4 Landscape — අවම පිටු)',
    printPortraitOpt: 'සිරස් (A4 Portrait)',
    printEstimateLabel: 'ඇස්තමේන්තු මුද්‍රණය',
    printPagesUnit: 'A4 පිටු',
    printNowBtn: 'තෝරාගත් Charts Print / PDF කරන්න',
    printPreparingBtn: 'Print සඳහා සකසමින්...',
    printSelectAll: 'සියල්ල තෝරන්න',
    printClearAll: 'ඉවත් කරන්න',
    printNoneSelectedError: 'මුද්‍රණය කිරීම සඳහා අවම වශයෙන් එක් Chart එකක් හෝ තෝරන්න.',
    printItemKpis: 'KPI සාරාංශ කාඩ්පත් (5)',
    printItemOverview: 'සමස්ත ඇගයීම් ව්‍යාප්තිය (Bar)',
    printItemBranchCompare: 'ශාඛා අනුව ලකුණු සංසන්දනය (Bar)',
    printItemTaskBreakdown: 'පැමිණි කාර්යය අනුව ප්‍රතිචාර (Bar)',
    printItemVisitInsight: 'පැමිණි වාර ගණන අනුව තෘප්තිමත්භාවය (Bar)',
    printItemSummaryPies: 'සමස්ත ප්‍රතිශත Pie Charts (3)',
    printItemMonthlyTrend: 'මාසික ප්‍රතිචාර සංසන්දනය (Bar)',
    printItemAnnualTrend: 'වාර්ෂික ප්‍රතිචාර සංසන්දනය (Bar)',
    printItemBranchPies: 'ශාඛා අනුව Pattern Pie Charts',
    printItemRanking: 'ශාඛා කාර්යසාධන ශ්‍රේණිගත කිරීම (වගුව)',
    printItemLowReasons: 'අඩු ඇගයීම් සඳහා හේතු (වගුව)',
    printBranchPieTabLabel: 'ශාඛා Pie Chart මාතෘකාව',
  },

  en: {
    brandTitle: 'Matara Four Gravets Divisional Secretariat',
    brandSubtitle: 'Customer Satisfaction & Analytics',
    navPortal: 'Portal Home',
    navForm: 'Feedback Form',
    navQr: 'QR Code',
    navDashboard: 'Analytics Dashboard',
    navSetup: 'Setup Guide',
    themeLabel: 'Theme',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    languageLabel: 'Language',
    liveConnected: 'Live Connected',
    connectSheet: 'Connect Google Sheet',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    footerText: 'Matara Four Gravets Divisional Secretariat · Customer Satisfaction System',

    portalKicker: 'Matara Four Gravets Divisional Secretariat',
    portalTitle: 'Customer Feedback & Analytics Portal',
    portalSubtitle: 'Launch the open-access public satisfaction form and counter QR poster, or sign in via Email OTP to inspect branch analytics and export official reports.',
    portalOpenKicker: 'Open Access · Public Form & QR',
    portalOpenTitle: 'Customer Feedback Form & QR Code',
    portalOpenDesc: 'Zero-login public feedback submission form and printable counter QR poster for instant citizen feedback across all service counters.',
    portalOpenBtn: 'Open Feedback Form',
    portalQrBtn: 'QR Code & Poster',
    portalDashKickerActive: 'Verified Session · Active',
    portalDashKickerLocked: 'Email OTP Protected · Management',
    portalDashTitle: 'Analytics Dashboard & Reports',
    portalDashDescActive: 'Inspect branch performance comparisons, detailed rating charts, low-rating root causes, and export Word, Excel, or PDF reports.',
    portalDashDescLocked: 'Verify via a 6-digit one-time passcode sent to an authorized email address to view live sheet analytics and download reports.',
    portalDashBtnActive: 'Open Analytics Dashboard',
    portalDashBtnLocked: 'Sign In with Email OTP',

    formKicker: 'Open Access · Citizen Feedback',
    formTitle: 'Customer Satisfaction Evaluation Form',
    formDesc: 'Share your honest feedback about the service you received today. No login is required.',
    formPreviewNotice: 'Currently running in Preview Mode. Link your Apps Script Web App URL to save responses directly to Google Sheets.',
    formViewSetup: 'View Setup',
    formSec1: '01. Service Branch & Purpose',
    formBranchLabel: 'Branch / Division Visited',
    formBranchPlaceholder: '-- Select Branch --',
    formBranchOtherOpt: 'Other Branch (Specify)',
    formBranchOtherPlaceholder: 'Enter branch name',
    formVisitLabel: 'Number of Visits for This Task',
    formVisitPlaceholder: '-- Select Visit Count --',
    formTaskLabel: 'Service / Task Requested',
    formTaskPlaceholder: '-- Select Task --',
    formTaskOtherPlaceholder: 'Briefly describe your task',
    formSec2: '02. Service Quality & Staff Rating',
    formQualityLabel: 'How was the overall service quality?',
    formReasonLabel: 'If there were any shortcomings, please mention the reason',
    formReasonPlaceholder: 'Please specify the reason clearly...',
    formStaffLabel: 'How was the staff behaviour and support?',
    formSec3: '03. Contact Information & Suggestions',
    formNameLabel: 'Customer Name',
    formNamePlaceholder: 'Enter your name',
    formPhoneLabel: 'Phone Number',
    formPhonePlaceholder: '07X XXX XXXX',
    formSuggestionsLabel: 'Your Suggestions (Optional)',
    formSuggestionsPlaceholder: 'Write any suggestions to help us improve our service...',
    formRequiredHint: 'Fields marked with * are required.',
    formSubmitBtn: 'Submit Feedback',
    formSubmittingBtn: 'Submitting...',
    formRequiredError: 'Please complete all required fields (*).',
    formSuccessKicker: 'Feedback Recorded',
    formSuccessTitle: 'Thank you! Your feedback has been recorded.',
    formSuccessDesc: 'We appreciate your support in improving public service quality at Matara Four Gravets Divisional Secretariat.',
    formSavedLive: 'Saved live to Google Sheet',
    formSavedPreview: 'Saved locally in Browser Preview',
    formSerialLabel: 'Reference #',
    formNewBtn: 'Submit Another Response',
    formBackPortal: 'Back to Portal',

    qrKicker: 'Open Access · Counter QR Link',
    qrTitle: 'Customer Feedback QR Code',
    qrDesc: 'Display this QR code at office counters or notice boards. Citizens scanning it are routed directly to the open feedback form without any login.',
    qrUrlLabel: 'Direct Open Form URL',
    qrCopy: 'Copy',
    qrCopied: 'Copied',
    qrDownloadPng: 'Download PNG',
    qrPrintPoster: 'Print QR Poster',
    qrPosterHeadline: 'Share Your Valuable Feedback',
    qrPosterDesc: 'Scan this QR code with your smartphone camera to rate our service quality.',
    qrGenerating: 'Generating QR code...',

    otpKicker: 'Email OTP · Management Verification',
    otpTitle: 'Sign In to Analytics Dashboard',
    otpDesc: 'To protect citizen feedback records, verify your identity using the 6-digit one-time passcode sent to an authorized management email.',
    otpPreviewNotice: 'Connect your deployed Apps Script Web App URL to enable live Email OTP verification.',
    otpPreviewContinue: 'View Preview Data Only',
    otpEmailLabel: 'Authorized Email Address',
    otpSendBtn: 'Send OTP to Email',
    otpSendingBtn: 'Sending OTP...',
    otpChangeEmail: 'Change',
    otpCodeLabel: '6-Digit OTP Code from Email',
    otpVerifyBtn: 'Verify & Open Dashboard',
    otpVerifyingBtn: 'Verifying...',
    otpResendCountdown: (sec) => `Wait ${sec}s before requesting a new OTP`,
    otpResendBtn: 'Resend OTP Code',
    otpInvalidEmail: 'Please enter a valid email address.',
    otpInvalidCode: 'Please enter a valid 6-digit OTP code.',

    dashKicker: 'OTP Verified Analytics',
    dashTitle: 'Customer Feedback Analytics Dashboard',
    dashSignedInAs: 'Signed in as',
    dashSignOut: 'Sign Out',
    dashYear: 'Year',
    dashAllYears: 'All Years',
    dashMonth: 'Month',
    dashAllMonths: 'All Months',
    dashBranch: 'Branch',
    dashAllBranches: 'All Branches',
    dashRefresh: 'Refresh Data',
    dashReset: 'Show All',
    dashPrintCharts: 'Chart Report (PDF/Print)',
    dashPrintDetails: 'Print Table',
    dashExportWord: 'Word (.docx)',
    dashExportExcel: 'Excel (.xlsx)',
    dashExportCsv: 'CSV',
    dashKpiTotal: 'Total Responses',
    dashKpiAvgQuality: 'Avg. Service Quality',
    dashKpiAvgStaff: 'Avg. Staff Behaviour',
    dashKpiBranches: 'Active Branches',
    dashKpiSatisfactionRate: 'Positive Satisfaction (4★–5★)',
    dashQualityLabel: 'Service Quality',
    dashStaffLabel: 'Staff Behaviour',
    dashOverviewTitle: 'Overall Rating Distribution (Service vs. Staff)',
    dashOverviewDesc: 'Side-by-side distribution of all feedback counts across every rating tier.',
    dashBranchCompareTitle: 'Branch Score Comparison (/ 5.0)',
    dashBranchCompareDesc: 'Compare mean service quality and staff behaviour scores across branches.',
    dashTaskBreakdownTitle: 'Responses by Service / Task',
    dashTaskBreakdownDesc: 'Most requested public services and feedback volume by task.',
    dashVisitInsightTitle: 'Visit Frequency vs. Satisfaction (/ 5.0)',
    dashVisitInsightDesc: 'Average service score grouped by first-time and repeat office visits.',
    dashPieSectionTitle: 'Branch-Level Pattern Pie Charts',
    dashPieSectionDesc: 'High-contrast patterns and percentages included for clear monochrome printing.',
    dashNoData: 'No feedback records found for the selected filters.',
    dashTotalResponses: 'Total',
    dashRankingTitle: 'Branch Performance Ranking',
    dashRankingDesc: 'Ranked by mean service quality and staff behaviour scores.',
    dashLowReasonsTitle: 'Reasons Cited for Low Ratings',
    dashLowReasonsDesc: 'Reasons submitted with "Poor" or "Very Poor" service evaluations.',
    dashNoLowReasons: 'No low-rating reasons recorded for this period.',
    dashMonthlyTitle: 'Monthly Response Volume',
    dashAnnualTitle: 'Annual Response Volume',
    dashTableTitle: 'Detailed Feedback Records',
    dashShowingCount: 'Showing records',
    dashSearchPlaceholder: 'Search branch, rating, name, or date...',
    dashResponsesUnit: 'responses',

    colIndex: '#',
    colTimestamp: 'Timestamp',
    colBranch: 'Branch',
    colTask: 'Task',
    colVisits: 'Visits',
    colQuality: 'Service Rating',
    colReason: 'Reason (Low Rating)',
    colStaff: 'Staff Rating',
    colSuggestions: 'Suggestions',
    colName: 'Customer Name',
    colPhone: 'Phone Number',
    colCount: 'Count',
    colAvgQuality: 'Avg. Quality',
    colAvgStaff: 'Avg. Staff',

    dashEditListsBtn: 'Edit Branches & Tasks',
    catalogTitle: 'Manage Form Branches & Tasks',
    catalogSubtitle: 'Add, rename, reorder, or remove items shown in the "Branch / Division Visited" and "Service / Task Requested" dropdowns on the public feedback form.',
    catalogBranchesTitle: 'Branches / Divisions',
    catalogTasksTitle: 'Services / Tasks',
    catalogAddBranchPlaceholder: 'Enter new branch name...',
    catalogAddTaskPlaceholder: 'Enter new task name...',
    catalogAddBtn: 'Add',
    catalogSaveBtn: 'Save Changes',
    catalogSavingBtn: 'Saving...',
    catalogResetBtn: 'Reset Defaults',
    catalogCancelBtn: 'Close',
    catalogSavedRemote: 'Saved to Google Apps Script for all public form and QR users.',
    catalogSavedLocalOnly: 'Saved in this browser. Deploy the updated Code.gs to sync changes across all QR users.',
    catalogMinOneError: 'Please keep at least 1 branch and 1 task in the lists.',
    catalogOtherTaskHint: 'Keeping "වෙනත්" (Other) lets citizens enter a custom task description when selected.',

    dashSummaryPieSectionTitle: 'Executive Summary Share (Pie Charts)',
    dashSummaryPieSectionDesc: 'Proportion breakdown across overall service quality, staff behaviour, and participating branches.',
    dashOverallQualityPieTitle: 'Overall Service Quality Share',
    dashOverallStaffPieTitle: 'Overall Staff Behaviour Share',
    dashBranchSharePieTitle: 'Responses by Branch Share',

    csvModeNotice: 'CSV Mode — Showing imported CSV data from browser storage only (not live Google Sheet).',
    printModalTitle: 'Filter & Print Dashboard Charts',
    printModalDesc: 'Filter by year, month, or branch and choose exactly which charts to print cleanly with minimal paper usage.',
    printPresetsLabel: 'Quick Presets',
    printPresetExecutive: 'Summary (1–2 Pages)',
    printPresetBarOnly: 'Bar Charts Only (1 Page)',
    printPresetAllCharts: 'All Charts (Compact)',
    printPresetPiesOnly: 'Pie Charts Only',
    printDataFiltersTitle: 'Data Scope Filters',
    printChartsSelectTitle: 'Select Charts to Include',
    printOrientationLabel: 'Page Orientation',
    printLandscapeOpt: 'Landscape (A4 — Fewest Pages)',
    printPortraitOpt: 'Portrait (A4 Vertical)',
    printEstimateLabel: 'Estimated Print Output',
    printPagesUnit: 'A4 pages',
    printNowBtn: 'Print / Save Selected Charts PDF',
    printPreparingBtn: 'Preparing Print Layout...',
    printSelectAll: 'Select All',
    printClearAll: 'Clear All',
    printNoneSelectedError: 'Please select at least one chart or summary section to print.',
    printItemKpis: 'KPI Summary Strip (5 Metrics)',
    printItemOverview: 'Overall Rating Distribution (Bar)',
    printItemBranchCompare: 'Branch Score Comparison (Bar)',
    printItemTaskBreakdown: 'Responses by Task (Bar)',
    printItemVisitInsight: 'Visit Frequency vs Satisfaction (Bar)',
    printItemSummaryPies: 'Executive Summary Pie Charts (3)',
    printItemMonthlyTrend: 'Monthly Response Volume (Bar)',
    printItemAnnualTrend: 'Annual Response Volume (Bar)',
    printItemBranchPies: 'Branch-Level Pattern Pie Charts',
    printItemRanking: 'Branch Performance Ranking (Table)',
    printItemLowReasons: 'Low-Rating Reasons (Table)',
    printBranchPieTabLabel: 'Branch Pie Metric',
  },

  ta: {
    brandTitle: 'மாத்தறை கடவத் சத்தர பிரதேச செயலகம்',
    brandSubtitle: 'வாடிக்கையாளர் திருப்தி மற்றும் பகுப்பாய்வு',
    navPortal: 'முகப்பு',
    navForm: 'கருத்துப் படிவம்',
    navQr: 'QR குறியீடு',
    navDashboard: 'பகுப்பாய்வுப் பலகை',
    navSetup: 'அமைப்பு வழிகாட்டி',
    themeLabel: 'தோற்றம்',
    lightMode: 'ஒளி (Light)',
    darkMode: 'இருள் (Dark)',
    languageLabel: 'மொழி',
    liveConnected: 'நேரடி இணைப்பு',
    connectSheet: 'Google Sheet இணைக்கவும்',
    openMenu: 'பட்டியலைத் திறக்கவும்',
    closeMenu: 'பட்டியலை மூடவும்',
    footerText: 'மாத்தறை கடவத் சத்தர பிரதேச செயலகம் · வாடிக்கையாளர் திருப்தி மதிப்பீட்டு முறைமை',

    portalKicker: 'மாத்தறை கடவத் சத்தர பிரதேச செயலகம்',
    portalTitle: 'வாடிக்கையாளர் கருத்து மற்றும் பகுப்பாய்வு முறைமை',
    portalSubtitle: 'பொதுமக்களுக்கான திறந்த கருத்துப் படிவம் மற்றும் QR குறியீட்டையோ அல்லது Email OTP மூலம் பாதுகாக்கப்பட்ட பகுப்பாய்வுப் பலகையையோ இங்கிருந்து தேர்வு செய்யவும்.',
    portalOpenKicker: 'திறந்த அணுகல் · படிவம் & QR',
    portalOpenTitle: 'வாடிக்கையாளர் கருத்துப் படிவம் & QR குறியீடு',
    portalOpenDesc: 'எந்த உள்நுழைவும் இன்றி பொதுமக்கள் நேரடியாக சேவை மதிப்பீடுகளை சமர்ப்பிக்க திறந்த படிவம் மற்றும் QR சுவரொட்டியைத் திறக்கவும்.',
    portalOpenBtn: 'படிவத்தைத் திறக்கவும்',
    portalQrBtn: 'QR குறியீடு & சுவரொட்டி',
    portalDashKickerActive: 'சரிபார்க்கப்பட்ட அமர்வு · செயலில்',
    portalDashKickerLocked: 'Email OTP பாதுகாப்பு · நிர்வாகப் பலகை',
    portalDashTitle: 'பகுப்பாய்வுப் பலகை & அறிக்கைகள்',
    portalDashDescActive: 'பிரிவுகளின் செயல்திறன், விரிவான வரைபடங்கள் மற்றும் Word / Excel / PDF அறிக்கைகளைப் பார்க்கவும்.',
    portalDashDescLocked: 'அங்கீகரிக்கப்பட்ட மின்னஞ்சலுக்கு வரும் 6-இலக்க OTP குறியீடு மூலம் உள்நுழைந்து நேரடி பகுப்பாய்வுகளைப் பார்க்கவும்.',
    portalDashBtnActive: 'பகுப்பாய்வுப் பலகைக்குச் செல்லவும்',
    portalDashBtnLocked: 'Email OTP மூலம் உள்நுழையவும்',

    formKicker: 'திறந்த அணுகல் · பொதுமக்கள் கருத்து',
    formTitle: 'வாடிக்கையாளர் திருப்தி மதிப்பீட்டுப் படிவம்',
    formDesc: 'இன்று நீங்கள் பெற்ற சேவை குறித்த உங்கள் நேர்மையான கருத்துகளைப் பதிவிடவும். உள்நுழைவு தேவையில்லை.',
    formPreviewNotice: 'தற்போது முன்னோட்ட (Preview) நிலையில் உள்ளது. நேரடியாக Google Sheet-இல் சேமிக்க Apps Script URL-ஐ இணைக்கவும்.',
    formViewSetup: 'அமைப்பைப் பார்க்கவும்',
    formSec1: '01. சேவைப் பிரிவு மற்றும் நோக்கம்',
    formBranchLabel: 'நீங்கள் சேவை பெற்ற பிரிவு',
    formBranchPlaceholder: '-- பிரிவைத் தேர்ந்தெடுக்கவும் --',
    formBranchOtherOpt: 'மற்ற பிரிவு (குறிப்பிடவும்)',
    formBranchOtherPlaceholder: 'பிரிவின் பெயரை உள்ளிடவும்',
    formVisitLabel: 'இச்சேவைக்காக வருகை தந்த முறை',
    formVisitPlaceholder: '-- வருகை எண்ணிக்கையைத் தேர்ந்தெடுக்கவும் --',
    formTaskLabel: 'பெற வந்த சேவை / பணி',
    formTaskPlaceholder: '-- பணியைத் தேர்ந்தெடுக்கவும் --',
    formTaskOtherPlaceholder: 'உங்கள் பணியைச் சுருக்கமாகக் குறிப்பிடவும்',
    formSec2: '02. சேவைத் தரம் மற்றும் ஊழியர் மதிப்பீடு',
    formQualityLabel: 'சேவையின் தரம் எவ்வாறு இருந்தது?',
    formReasonLabel: 'சேவையில் குறைபாடுகள் இருந்தால், காரணத்தைக் குறிப்பிடவும்',
    formReasonPlaceholder: 'காரணத்தைத் தெளிவாகக் குறிப்பிடவும்...',
    formStaffLabel: 'ஊழியர்களின் நடத்தை மற்றும் ஒத்துழைப்பு எவ்வாறு இருந்தது?',
    formSec3: '03. வாடிக்கையாளர் விவரம் மற்றும் பரிந்துரைகள்',
    formNameLabel: 'வாடிக்கையாளர் பெயர்',
    formNamePlaceholder: 'உங்கள் பெயரை உள்ளிடவும்',
    formPhoneLabel: 'தொலைபேசி எண்',
    formPhonePlaceholder: '07X XXX XXXX',
    formSuggestionsLabel: 'உங்கள் ஆலோசனைகள் (இருப்பின்)',
    formSuggestionsPlaceholder: 'சேவையை மேம்படுத்த உங்கள் கருத்துகளை எழுதவும்...',
    formRequiredHint: '* குறியிடப்பட்ட புலங்கள் கட்டாயமானவை.',
    formSubmitBtn: 'கருத்தைச் சமர்ப்பிக்கவும்',
    formSubmittingBtn: 'சமர்ப்பிக்கப்படுகிறது...',
    formRequiredError: 'அனைத்து கட்டாய விவரங்களையும் (*) பூர்த்தி செய்யவும்.',
    formSuccessKicker: 'கருத்து பதிவானது',
    formSuccessTitle: 'உங்கள் மதிப்புமிக்க கருத்து வெற்றிகரமாகப் பதிவானது',
    formSuccessDesc: 'மாத்தறை கடவத் சத்தர பிரதேச செயலகத்தின் சேவைத் தரத்தை உயர்த்த உதவியதற்கு நன்றி.',
    formSavedLive: 'Google Sheet-இல் நேரடியாகச் சேமிக்கப்பட்டது',
    formSavedPreview: 'முன்னோட்டச் சேமிப்பில் பதிவு செய்யப்பட்டது',
    formSerialLabel: 'குறிப்பு எண்',
    formNewBtn: 'புதிய கருத்தைச் சமர்ப்பிக்கவும்',
    formBackPortal: 'முகப்பிற்குச் செல்லவும்',

    qrKicker: 'திறந்த அணுகல் · கவுண்டர் QR இணைப்பு',
    qrTitle: 'வாடிக்கையாளர் கருத்து QR குறியீடு',
    qrDesc: 'இக்குறியீட்டை அலுவலக கவுண்டர்களில் காட்சிப்படுத்தவும். பொதுமக்கள் Scan செய்தவுடன் உள்நுழைவு இன்றி நேரடியாகப் படிவத்திற்குச் செல்வர்.',
    qrUrlLabel: 'நேரடி படிவ இணைப்பு',
    qrCopy: 'நகலெடு',
    qrCopied: 'நகலெடுக்கப்பட்டது',
    qrDownloadPng: 'PNG பதிவிறக்கவும்',
    qrPrintPoster: 'QR சுவரொட்டி அச்சிடவும்',
    qrPosterHeadline: 'உங்கள் மதிப்புமிக்க கருத்துகளைத் தெரிவிக்கவும்',
    qrPosterDesc: 'எமது சேவைத் தரத்தை மதிப்பிட கீழே உள்ள QR குறியீட்டை உங்கள் தொலைபேசியில் Scan செய்யவும்.',
    qrGenerating: 'QR குறியீடு உருவாக்கப்படுகிறது...',

    otpKicker: 'Email OTP · நிர்வாகச் சரிபார்ப்பு',
    otpTitle: 'பகுப்பாய்வுப் பலகையில் உள்நுழையவும்',
    otpDesc: 'தரவுப் பாதுகாப்பிற்காக அங்கீகரிக்கப்பட்ட மின்னஞ்சலுக்கு அனுப்பப்படும் 6-இலக்க OTP குறியீடு மூலம் சரிபார்க்கவும்.',
    otpPreviewNotice: 'நேரடி Email OTP செயற்பட Apps Script Web App URL இணைக்கப்பட வேண்டும்.',
    otpPreviewContinue: 'முன்னோட்டத் தரவை மட்டும் பார்க்கவும்',
    otpEmailLabel: 'அங்கீகரிக்கப்பட்ட மின்னஞ்சல் முகவரி',
    otpSendBtn: 'மின்னஞ்சலுக்கு OTP அனுப்பவும்',
    otpSendingBtn: 'OTP அனுப்பப்படுகிறது...',
    otpChangeEmail: 'மாற்றவும்',
    otpCodeLabel: 'மின்னஞ்சலில் பெறப்பட்ட 6-இலக்க OTP குறியீடு',
    otpVerifyBtn: 'சரிபார்த்து பலகையைத் திறக்கவும்',
    otpVerifyingBtn: 'சரிபார்க்கப்படுகிறது...',
    otpResendCountdown: (sec) => `புதிய OTP கோர ${sec} விநாடிகள் காத்திருக்கவும்`,
    otpResendBtn: 'OTP குறியீட்டை மீண்டும் அனுப்பவும்',
    otpInvalidEmail: 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
    otpInvalidCode: 'சரியான 6-இலக்க OTP குறியீட்டை உள்ளிடவும்.',

    dashKicker: 'OTP சரிபார்க்கப்பட்ட பகுப்பாய்வு',
    dashTitle: 'வாடிக்கையாளர் கருத்து பகுப்பாய்வுப் பலகை',
    dashSignedInAs: 'உள்நுழைந்த கணக்கு',
    dashSignOut: 'வெளியேறு',
    dashYear: 'ஆண்டு',
    dashAllYears: 'அனைத்து ஆண்டுகளும்',
    dashMonth: 'மாதம்',
    dashAllMonths: 'அனைத்து மாதங்களும்',
    dashBranch: 'பிரிவு',
    dashAllBranches: 'அனைத்து பிரிவுகளும்',
    dashRefresh: 'தரவைப் புதுப்பிக்கவும்',
    dashReset: 'அனைத்தையும் காட்டு',
    dashPrintCharts: 'வரைபட அறிக்கை (PDF/Print)',
    dashPrintDetails: 'அட்டவணை அச்சு',
    dashExportWord: 'Word (.docx)',
    dashExportExcel: 'Excel (.xlsx)',
    dashExportCsv: 'CSV',
    dashKpiTotal: 'மொத்த கருத்துகள்',
    dashKpiAvgQuality: 'சராசரி சேவைத் தரம்',
    dashKpiAvgStaff: 'சராசரி ஊழியர் நடத்தை',
    dashKpiBranches: 'செயலில் உள்ள பிரிவுகள்',
    dashKpiSatisfactionRate: 'நேர்மறை திருப்தி விகிதம் (4★–5★)',
    dashQualityLabel: 'சேவைத் தரம்',
    dashStaffLabel: 'ஊழியர் நடத்தை',
    dashOverviewTitle: 'ஒட்டுமொத்த மதிப்பீட்டுப் பரவல் (சேவை vs ஊழியர்)',
    dashOverviewDesc: 'அனைத்து மதிப்பீட்டு நிலைகளிலும் பெறப்பட்ட மொத்த கருத்துகளின் ஒப்பீடு.',
    dashBranchCompareTitle: 'பிரிவுகளின் சராசரி மதிப்பெண் ஒப்பீடு (/ 5.0)',
    dashBranchCompareDesc: 'ஒவ்வொரு பிரிவின் சேவைத் தரம் மற்றும் ஊழியர் நடத்தை சராசரி ஒப்பீடு.',
    dashTaskBreakdownTitle: 'சேவைப் பணிகளின் அடிப்படையில் கருத்துகள்',
    dashTaskBreakdownDesc: 'அதிகமாகப் பெறப்பட்ட சேவைகள் மற்றும் அவற்றின் எண்ணிக்கை.',
    dashVisitInsightTitle: 'வருகை எண்ணிக்கை மற்றும் திருப்தி (/ 5.0)',
    dashVisitInsightDesc: 'முதல் வருகை மற்றும் மீண்டும் வருகை தந்தவர்களின் சராசரி மதிப்பீடு.',
    dashPieSectionTitle: 'பிரிவு வாரியான Pattern Pie Charts',
    dashPieSectionDesc: 'கருப்பு-வெள்ளை அச்சிலும் தெளிவாகத் தெரியும் வகையில் வடிவங்கள் சேர்க்கப்பட்டுள்ளன.',
    dashNoData: 'தேர்ந்தெடுக்கப்பட்ட காலத்திற்கான தரவு இல்லை.',
    dashTotalResponses: 'மொத்தம்',
    dashRankingTitle: 'பிரிவு செயல்திறன் தரவரிசை',
    dashRankingDesc: 'சேவைத் தரம் மற்றும் ஊழியர் நடத்தை சராசரி அடிப்படையில்.',
    dashLowReasonsTitle: 'குறைந்த மதிப்பீட்டிற்கான காரணங்கள்',
    dashLowReasonsDesc: '"குறைவு" அல்லது "மிகக் குறைவு" மதிப்பீடுகளுடன் குறிப்பிடப்பட்ட காரணங்கள்.',
    dashNoLowReasons: 'குறைந்த மதிப்பீட்டிற்கான காரணங்கள் எதுவும் இல்லை.',
    dashMonthlyTitle: 'மாதாந்திர கருத்து எண்ணிக்கை',
    dashAnnualTitle: 'ஆண்டு வாரியான கருத்து எண்ணிக்கை',
    dashTableTitle: 'விரிவான கருத்துப் பதிவுகள்',
    dashShowingCount: 'காட்டப்படும் பதிவுகள்',
    dashSearchPlaceholder: 'பிரிவு, மதிப்பீடு, பெயர் அல்லது திகதி தேடுக...',
    dashResponsesUnit: 'கருத்துகள்',

    colIndex: '#',
    colTimestamp: 'திகதி / நேரம்',
    colBranch: 'பிரிவு',
    colTask: 'பணி',
    colVisits: 'வருகைகள்',
    colQuality: 'சேவை மதிப்பீடு',
    colReason: 'குறைபாடு காரணம்',
    colStaff: 'ஊழியர் மதிப்பீடு',
    colSuggestions: 'ஆலோசனைகள்',
    colName: 'பெயர்',
    colPhone: 'தொலைபேசி',
    colCount: 'எண்ணிக்கை',
    colAvgQuality: 'சேவை சராசரி',
    colAvgStaff: 'நடத்தை சராசரி',

    dashEditListsBtn: 'பிரிவு & பணிகளைத் திருத்து',
    catalogTitle: 'படிவப் பிரிவுகள் மற்றும் பணிகளைத் திருத்துக',
    catalogSubtitle: 'கருத்துப் படிவத்தில் காட்டப்படும் "நீங்கள் சேவை பெற்ற பிரிவு" மற்றும் "பெற வந்த சேவை / பணி" பட்டியல்களை இங்கே சேர்க்கலாம், திருத்தலாம் அல்லது நீக்கலாம்.',
    catalogBranchesTitle: 'சேவைப் பிரிவுகள்',
    catalogTasksTitle: 'சேவை / பணிகள்',
    catalogAddBranchPlaceholder: 'புதிய பிரிவின் பெயரை உள்ளிடவும்...',
    catalogAddTaskPlaceholder: 'புதிய பணியின் பெயரை உள்ளிடவும்...',
    catalogAddBtn: 'சேர்',
    catalogSaveBtn: 'மாற்றங்களைச் சேமி',
    catalogSavingBtn: 'சேமிக்கப்படுகிறது...',
    catalogResetBtn: 'இயல்புநிலைக்கு மீட்டமை',
    catalogCancelBtn: 'மூடு',
    catalogSavedRemote: 'அனைத்து QR பயனர்களுக்கும் தெரியும் வகையில் Google Apps Script-இல் சேமிக்கப்பட்டது.',
    catalogSavedLocalOnly: 'இந்த உலாவியில் சேமிக்கப்பட்டது. அனைத்து QR பயனர்களுக்கும் ஒத்திசைக்க புதிய Code.gs ஐ Deploy செய்யவும்.',
    catalogMinOneError: 'குறைந்தது 1 பிரிவு மற்றும் 1 பணி இருக்க வேண்டும்.',
    catalogOtherTaskHint: '"වෙනත්" (மற்றவை) விருப்பத்தை வைத்திருப்பது பயனர்கள் தனிப்பயன் பணியை உள்ளிட உதவும்.',

    dashSummaryPieSectionTitle: 'ஒட்டுமொத்த சதவீதப் பகுப்பாய்வு (Pie Charts)',
    dashSummaryPieSectionDesc: 'சேவைத் தரம், ஊழியர் நடத்தை மற்றும் பிரிவு வாரியான கருத்துப் பகிர்வு.',
    dashOverallQualityPieTitle: 'சேவைத் தரத்தின் சதவீதம்',
    dashOverallStaffPieTitle: 'ஊழியர் நடத்தையின் சதவீதம்',
    dashBranchSharePieTitle: 'பிரிவு வாரியான கருத்துப் பகிர்வு',

    csvModeNotice: 'CSV நிலை — உலாவியில் இறக்குமதி செய்யப்பட்ட CSV தரவு மட்டுமே காட்டப்படுகிறது (நேரடி Google Sheet இணைப்பில்லை).',
    printModalTitle: 'வரைபட அறிக்கையை வடிகட்டி அச்சிடவும்',
    printModalDesc: 'தேவையான ஆண்டு/மாதம்/பிரிவு மற்றும் வரைபடங்களைத் தேர்ந்தெடுத்து குறைந்த காகிதத்தில் தெளிவாக அச்சிடவும்.',
    printPresetsLabel: 'விரைவுத் தேர்வுகள்',
    printPresetExecutive: 'சுருக்கம் (1–2 பக்கங்கள்)',
    printPresetBarOnly: 'Bar வரைபடங்கள் மட்டும் (1 பக்கம்)',
    printPresetAllCharts: 'அனைத்து வரைபடங்களும்',
    printPresetPiesOnly: 'Pie வரைபடங்கள் மட்டும்',
    printDataFiltersTitle: 'தரவு வடிகட்டிகள்',
    printChartsSelectTitle: 'அச்சிட வேண்டிய வரைபடங்கள்',
    printOrientationLabel: 'பக்க அமைப்பு',
    printLandscapeOpt: 'கிடைமட்டம் (A4 Landscape — குறைந்த பக்கங்கள்)',
    printPortraitOpt: 'செங்குத்து (A4 Portrait)',
    printEstimateLabel: 'மதிப்பிடப்பட்ட அச்சு',
    printPagesUnit: 'A4 பக்கங்கள்',
    printNowBtn: 'தேர்ந்தெடுத்த வரைபடங்களை Print / PDF செய்க',
    printPreparingBtn: 'அச்சுக்குத் தயாராகிறது...',
    printSelectAll: 'அனைத்தையும் தேர்ந்தெடு',
    printClearAll: 'அனைத்தையும் நீக்கு',
    printNoneSelectedError: 'அச்சிட குறைந்தது ஒரு வரைபடத்தையாவது தேர்ந்தெடுக்கவும்.',
    printItemKpis: 'KPI சுருக்க அட்டைகள் (5)',
    printItemOverview: 'ஒட்டுமொத்த மதிப்பீட்டுப் பரவல் (Bar)',
    printItemBranchCompare: 'பிரிவு மதிப்பெண் ஒப்பீடு (Bar)',
    printItemTaskBreakdown: 'பணி வாரியான கருத்துகள் (Bar)',
    printItemVisitInsight: 'வருகை எண்ணிக்கை & திருப்தி (Bar)',
    printItemSummaryPies: 'ஒட்டுமொத்த சதவீத Pie Charts (3)',
    printItemMonthlyTrend: 'மாதாந்திர கருத்து எண்ணிக்கை (Bar)',
    printItemAnnualTrend: 'ஆண்டு வாரியான கருத்துகள் (Bar)',
    printItemBranchPies: 'பிரிவு வாரியான Pattern Pie Charts',
    printItemRanking: 'பிரிவு செயல்திறன் தரவரிசை (அட்டவணை)',
    printItemLowReasons: 'குறைந்த மதிப்பீட்டுக் காரணங்கள் (அட்டவணை)',
    printBranchPieTabLabel: 'பிரிவு Pie அளவு',
  },
};
