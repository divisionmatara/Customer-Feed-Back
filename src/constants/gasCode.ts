export const RATING_LABELS = [
  'ඉතා හොඳයි',
  'හොඳයි',
  'සාමාන්‍යයි',
  'අඩුයි',
  'ඉතා අඩුයි',
] as const;

export const RATING_SCORE_MAP: Record<string, number> = {
  'ඉතා හොඳයි': 5,
  'හොඳයි': 4,
  'සාමාන්‍යයි': 3,
  'සාමාන්යයි': 3,
  'අඩුයි': 2,
  'ඉතා අඩුයි': 1,
};

export const RATING_COLORS = [
  '#1D4ED8', // ඉතා හොඳයි (Deep Blue)
  '#15803D', // හොඳයි (Forest Green)
  '#D97706', // සාමාන්‍යයි (Amber)
  '#EA580C', // අඩුයි (Orange)
  '#DC2626', // ඉතා අඩුයි (Crimson)
  '#64748B', // ඇගයීමක් නැත (Slate)
] as const;

export const PATTERN_TYPES = [
  'diagonal',
  'dots',
  'crosshatch',
  'horizontal',
  'zigzag',
  'grid',
] as const;

export const BRANCH_OPTIONS = [
  'සමාජ සේවා අංශය',
  'රෙජිස්ට්‍රාර් අංශය',
  'පාලන අංශය',
  'ආයතන අංශය',
  'ඉඩම් අංශය',
  'ගිණුම් අංශය',
  'සංවර්ධන අංශය',
  'විශ්‍රාම වැටුප් අංශය',
  'අස්වැසුම අංශය',
] as const;

export const TASK_OPTIONS = [
  'සමාජ සේවා',
  'සහතික හා ලිපි ලබාගැනීම',
  'ආයතනික සේවා',
  'ඉඩම් සේවා',
  'ජනාධිපති අරමුදල',
  'සංවර්ධන සේවා',
  'වෙනත්',
] as const;

export const VISIT_COUNT_OPTIONS = [
  'පළමු වතාව',
  'දෙවන වතාව',
  'තුන්වන වතාව',
  'හතරවන වතාව හෝ ඊට වැඩි',
] as const;

export const GAS_CODE_TEMPLATE = `/**
 * Matara Four Gravets Divisional Secretariat - Customer Satisfaction API
 * Cloudflare Pages + Google Apps Script + Google Sheets (No Node server)
 * Preserves existing A-O columns in 'Form Responses 1' unchanged.
 */

var SPREADSHEET_ID = '1DmGWFpxracrKNUlS4JQiOjvup5M2YYffzjn9CQ9iySM';
var SHEET_NAME = 'Form Responses 1';

var RATING_SCORE_MAP = {
  'ඉතා හොඳයි': 5,
  'හොඳයි': 4,
  'සාමාන්‍යයි': 3,
  'සාමාන්යයි': 3,
  'අඩුයි': 2,
  'ඉතා අඩුයි': 1
};

var RATING_LABELS = [
  'ඉතා හොඳයි',
  'හොඳයි',
  'සාමාන්‍යයි',
  'අඩුයි',
  'ඉතා අඩුයි'
];

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    var params = (e && e.parameter) ? e.parameter : {};
    var action = String(params.action || 'ping');

    if (action === 'dashboard') {
      var data = getDashboardData(params.year || 'all', params.month || 'all');
      return jsonResponse({ ok: true, data: data });
    }

    return jsonResponse({
      ok: true,
      service: 'Matara Four Gravets Customer Satisfaction API',
      spreadsheetId: SPREADSHEET_ID,
      sheetName: SHEET_NAME,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err)
    });
  }
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var body = JSON.parse(raw);
    var action = String(body.action || 'saveFeedback');

    if (action === 'saveFeedback') {
      var result = saveFeedback(
        body.branch,
        body.task,
        body.visitCount,
        body.qualityRating,
        body.staffRating,
        body.reason,
        body.customerName,
        body.phone,
        body.suggestions
      );
      return jsonResponse({ ok: true, data: result });
    }

    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err)
    });
  }
}

function saveFeedback(
  branch, task, visitCount, qualityRating, staffRating,
  reason, customerName, phone, suggestions
) {
  branch = String(branch || '').trim();
  task = String(task || '').trim();
  visitCount = String(visitCount || '').trim();
  qualityRating = String(qualityRating || '').trim();
  staffRating = String(staffRating || '').trim();
  reason = String(reason || '').trim();
  customerName = String(customerName || '').trim();
  phone = String(phone || '').trim();
  suggestions = String(suggestions || '').trim();

  if (!branch || !task || !visitCount || !qualityRating ||
      !staffRating || !customerName || !phone) {
    throw new Error('කරුණාකර සියලු අනිවාර්ය තොරතුරු පුරවන්න.');
  }

  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Form Responses 1 Sheet එක හමු නොවීය.');

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var headers = [
      ['ශාඛාව', 10], ['සේවාලාභියාගේ නම', 11],
      ['දුරකථන අංකය', 12], ['අදහස් හා යෝජනා', 13],
      ['පැමිණි කාර්යය', 14], ['පැමිණි වාර ගණන', 15]
    ];
    headers.forEach(function(item) {
      var cell = sheet.getRange(1, item[1]);
      if (cell.isBlank()) cell.setValue(item[0]);
    });

    var lastRow = sheet.getLastRow();
    var nextNumber = 1;
    if (lastRow >= 2) {
      var numbers = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      numbers.forEach(function(row) {
        var n = Number(row[0]);
        if (Number.isFinite(n) && n >= nextNumber) nextNumber = n + 1;
      });
    }

    var contactDetails = 'නම: ' + customerName + ' | දුරකථන අංකය: ' + phone;
    sheet.appendRow([
      nextNumber, new Date(), '', qualityRating, reason, staffRating,
      suggestions, contactDetails, qualityRating, branch, customerName,
      phone, suggestions, task, visitCount
    ]);
    return { success: true, number: nextNumber };
  } finally {
    lock.releaseLock();
  }
}

function getDashboardData(year, month) {
  var sheet = SpreadsheetApp.openById(SPREADSHEET_ID)
    .getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Form Responses 1 Sheet එක හමු නොවීය.');

  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return {
      records: [], branches: [], ratingLabels: RATING_LABELS,
      staffRatingLabels: RATING_LABELS, total: 0,
      averageQuality: 0, averageStaff: 0
    };
  }

  var values = sheet.getRange(2, 1, lastRow - 1, 15).getValues();
  var tz = Session.getScriptTimeZone();
  var selectedYear = String(year || 'all');
  var selectedMonth = String(month || 'all');
  var records = [];

  values.forEach(function(row, i) {
    var timestamp = row[1];
    if (!(timestamp instanceof Date) || isNaN(timestamp.getTime())) return;

    var y = Utilities.formatDate(timestamp, tz, 'yyyy');
    var m = Utilities.formatDate(timestamp, tz, 'M');
    if (selectedYear !== 'all' && selectedYear !== y) return;
    if (selectedMonth !== 'all' && selectedMonth !== m) return;

    records.push({
      rowNumber: i + 2,
      timestamp: Utilities.formatDate(timestamp, tz, 'yyyy-MM-dd HH:mm'),
      dateOnly: Utilities.formatDate(timestamp, tz, 'yyyy-MM-dd'),
      branch: String(row[9] || '').trim(),
      task: String(row[13] || '').trim(),
      visitCount: String(row[14] || '').trim(),
      quality: String(row[3] || '').trim(),
      reason: String(row[4] || '').trim(),
      staff: String(row[5] || '').trim(),
      suggestions: String(row[6] || '').trim(),
      customerName: String(row[10] || '').trim(),
      contactNumber: String(row[11] || '').trim()
    });
  });

  var branches = Array.from(new Set(records.map(function(r) {
    return r.branch;
  }).filter(Boolean))).sort();

  function average(field) {
    var scored = records.map(function(r) {
      return RATING_SCORE_MAP[r[field]];
    }).filter(function(n) { return typeof n === 'number'; });
    if (!scored.length) return 0;
    return scored.reduce(function(a, b) { return a + b; }, 0) / scored.length;
  }

  return {
    records: records,
    branches: branches,
    ratingLabels: RATING_LABELS,
    staffRatingLabels: RATING_LABELS,
    total: records.length,
    averageQuality: average('quality'),
    averageStaff: average('staff')
  };
}`;
