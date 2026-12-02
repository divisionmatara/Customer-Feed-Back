/**
 * Matara Four Gravets Divisional Secretariat - Customer Satisfaction API
 * Cloudflare Pages + Google Apps Script + Google Sheets (No Node server)
 * - Public feedback submission (saveFeedback) preserving exact A-O columns.
 * - Email OTP authentication for Management Analytics Dashboard (requestOtp / verifyOtp).
 */

var SPREADSHEET_ID = '1DmGWFpxracrKNUlS4JQiOjvup5M2YYffzjn9CQ9iySM';
var SHEET_NAME = 'Form Responses 1';

function getTargetSpreadsheet_() {
  try {
    var active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (e) {}
  try {
    var propId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
    if (propId) return SpreadsheetApp.openById(String(propId).trim());
  } catch (e) {}
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

/**
 * IMPORTANT: Run this function ONCE inside Google Apps Script Editor
 * (Select "authorizeOtpEmail" -> Click "Run" -> Review permissions -> Allow)
 * to grant Gmail/MailApp (script.send_mail) and Spreadsheet permissions.
 * Then click Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy.
 */
function authorizeOtpEmail() {
  var owner = Session.getEffectiveUser().getEmail();
  var quota = MailApp.getRemainingDailyQuota();
  var ss = getTargetSpreadsheet_();
  var sheet = getTargetSheet_(ss);
  Logger.log(
    'Authorized Email: ' + owner +
    ' | Spreadsheet: ' + (ss ? ss.getName() + ' (' + ss.getId() + ')' : 'N/A') +
    ' | Remaining Mail Quota: ' + quota +
    ' | Sheet Rows: ' + (sheet ? sheet.getLastRow() : 0)
  );
  return {
    ok: true,
    authorizedEmail: owner,
    spreadsheetId: ss ? ss.getId() : SPREADSHEET_ID,
    spreadsheetName: ss ? ss.getName() : '',
    remainingMailQuota: quota
  };
}

var OTP_TTL_SECONDS = 300; // 5 minutes
var SESSION_TTL_SECONDS = 21600; // 6 hours
var MAX_OTP_ATTEMPTS = 5;
var OTP_RESEND_COOLDOWN_SECONDS = 45;

// Rating scale used for both service quality and staff behaviour.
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

var DEFAULT_BRANCH_OPTIONS = [
  'සමාජ සේවා අංශය',
  'රෙජිස්ට්‍රාර් අංශය',
  'පාලන අංශය',
  'ආයතන අංශය',
  'ඉඩම් අංශය',
  'ගිණුම් අංශය',
  'සංවර්ධන අංශය',
  'විශ්‍රාම වැටුප් අංශය',
  'අස්වැසුම අංශය'
];

var DEFAULT_TASK_OPTIONS = [
  'සමාජ සේවා',
  'සහතික හා ලිපි ලබාගැනීම',
  'ආයතනික සේවා',
  'ඉඩම් සේවා',
  'ජනාධිපති අරමුදල',
  'සංවර්ධන සේවා',
  'වෙනත්'
];

var CATALOG_PROPERTY_KEY = 'FORM_CATALOG_JSON';

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function sha256Hex_(value) {
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(value || ''),
    Utilities.Charset.UTF_8
  );
  return raw.map(function(b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function constantTimeEqual_(a, b) {
  a = String(a || '');
  b = String(b || '');
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Authorized dashboard emails:
 * Automatically includes the Apps Script owner email (Effective User) plus any
 * comma-separated emails configured in Script Properties -> ADMIN_EMAILS.
 */
function getAuthorizedEmails_() {
  var list = [];
  try {
    var ownerEmail = String(Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
    if (ownerEmail) list.push(ownerEmail);
  } catch (e) {}

  try {
    var extra = PropertiesService.getScriptProperties().getProperty('ADMIN_EMAILS');
    if (extra) {
      String(extra).split(',').forEach(function(item) {
        var cleaned = item.trim().toLowerCase();
        if (cleaned && list.indexOf(cleaned) === -1) {
          list.push(cleaned);
        }
      });
    }
  } catch (e) {}

  if (!list.length) {
    try {
      var sheetOwner = getTargetSpreadsheet_().getOwner();
      var fallbackEmail = sheetOwner ? String(sheetOwner.getEmail() || '').trim().toLowerCase() : '';
      if (fallbackEmail) list.push(fallbackEmail);
    } catch (e) {}
  }

  return list;
}

function generateSixDigitOtp_() {
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    Utilities.getUuid() + ':' + new Date().getTime() + ':' + Math.random()
  );
  var num = ((bytes[0] & 0x7f) << 24) |
            ((bytes[1] & 0xff) << 16) |
            ((bytes[2] & 0xff) << 8) |
            (bytes[3] & 0xff);
  var code = String(Math.abs(num) % 1000000);
  while (code.length < 6) code = '0' + code;
  return code;
}

function requestDashboardOtp_(email) {
  email = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('කරුණාකර වලංගු විද්‍යුත් තැපැල් ලිපිනයක් ඇතුළත් කරන්න.');
  }

  var allowed = getAuthorizedEmails_();
  if (allowed.indexOf(email) === -1) {
    throw new Error('මෙම විද්‍යුත් තැපැල් ලිපිනයට විශ්ලේෂණ පුවරුව සඳහා ප්‍රවේශ අවසර නොමැත.');
  }

  var cache = CacheService.getScriptCache();
  var emailHash = sha256Hex_(email);
  var rlKey = 'otp_rl_' + emailHash;
  if (cache.get(rlKey)) {
    throw new Error('නැවත OTP කේතයක් ඉල්ලීමට පෙර තත්පර 45ක් රැඳී සිටින්න.');
  }

  var otp = generateSixDigitOtp_();
  var otpRecord = {
    hash: sha256Hex_(email + ':' + otp),
    attempts: 0,
    expiresAt: Date.now() + OTP_TTL_SECONDS * 1000
  };

  var subject = 'මාතර කඩවත් සතර ප්‍රාදේශීය ලේකම් කාර්යාලය — OTP කේතය';
  var htmlBody =
    '<div style="font-family: Arial, Noto Sans Sinhala, sans-serif; max-width: 520px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">' +
    '<h2 style="margin: 0 0 12px; color: #0052cc;">විශ්ලේෂණ පුවරුව සඳහා පිවිසුම් කේතය (OTP)</h2>' +
    '<p style="color: #334155; font-size: 14px; line-height: 1.6;">පාරිභෝගික ප්‍රතිචාර විශ්ලේෂණ පුවරුවට පිවිසීම සඳහා පහත එක්-වරක මුරපදය (OTP) භාවිතා කරන්න:</p>' +
    '<div style="margin: 20px 0; padding: 14px 20px; background: #f1f5f9; border-radius: 8px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0f172a;">' + otp + '</div>' +
    '<p style="color: #64748b; font-size: 12px;">මෙම කේතය මිනිත්තු 5ක් ඇතුළත කල් ඉකුත් වේ. ඔබ මෙය ඉල්ලුම් නොකළේ නම් මෙම පණිවිඩය නොසලකා හරින්න.</p>' +
    '</div>';

  try {
    MailApp.sendEmail({
      to: email,
      subject: subject,
      htmlBody: htmlBody
    });
  } catch (mailErr) {
    var msg = mailErr && mailErr.message ? mailErr.message : String(mailErr);
    if (msg.indexOf('script.send_mail') !== -1 || msg.indexOf('MailApp') !== -1) {
      throw new Error(
        'MailApp අවසර ලබා දී නොමැත: Google Apps Script Editor හි "authorizeOtpEmail" function එක තෝරා Run (▶) ක්ලික් කර Google අවසර Allow කර, පසුව Deploy -> Manage deployments -> Edit -> New version -> Deploy කරන්න.'
      );
    }
    throw mailErr;
  }

  cache.put('otp_' + emailHash, JSON.stringify(otpRecord), OTP_TTL_SECONDS);
  cache.put(rlKey, '1', OTP_RESEND_COOLDOWN_SECONDS);

  return {
    sent: true,
    expiresInSeconds: OTP_TTL_SECONDS,
    message: 'OTP කේතය ඔබගේ විද්‍යුත් තැපෑල වෙත යොමු කරන ලදී.'
  };
}

function verifyDashboardOtp_(email, otp) {
  email = String(email || '').trim().toLowerCase();
  otp = String(otp || '').trim();

  if (!email || !/^\d{6}$/.test(otp)) {
    throw new Error('කරුණාකර ඉලක්කම් 6ක වලංගු OTP කේතය ඇතුළත් කරන්න.');
  }

  var cache = CacheService.getScriptCache();
  var emailHash = sha256Hex_(email);
  var otpKey = 'otp_' + emailHash;
  var raw = cache.get(otpKey);

  if (!raw) {
    throw new Error('OTP කේතය කල් ඉකුත් වී ඇත හෝ හමු නොවීය. නව කේතයක් ඉල්ලන්න.');
  }

  var record = JSON.parse(raw);
  if (!record || Date.now() > Number(record.expiresAt || 0)) {
    cache.remove(otpKey);
    throw new Error('OTP කේතය කල් ඉකුත් වී ඇත. නව කේතයක් ඉල්ලන්න.');
  }

  var attempts = Number(record.attempts || 0) + 1;
  if (attempts > MAX_OTP_ATTEMPTS) {
    cache.remove(otpKey);
    throw new Error('වැරදි උත්සාහයන් සීමාව ඉක්මවා ඇත. නව OTP කේතයක් ඉල්ලන්න.');
  }

  var candidateHash = sha256Hex_(email + ':' + otp);
  if (!constantTimeEqual_(candidateHash, record.hash)) {
    record.attempts = attempts;
    var remainingSec = Math.max(1, Math.ceil((record.expiresAt - Date.now()) / 1000));
    cache.put(otpKey, JSON.stringify(record), remainingSec);
    throw new Error('ඇතුළත් කළ OTP කේතය වැරදිය. නැවත පරීක්ෂා කරන්න.');
  }

  // Single-use OTP: invalidate immediately
  cache.remove(otpKey);

  var allowed = getAuthorizedEmails_();
  if (allowed.indexOf(email) === -1) {
    throw new Error('මෙම විද්‍යුත් තැපැල් ලිපිනයට ප්‍රවේශ අවසර නොමැත.');
  }

  var token = Utilities.getUuid() + '-' + Utilities.getUuid();
  var tokenHash = sha256Hex_(token);
  var sessionObj = {
    email: email,
    expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000
  };
  cache.put('sess_' + tokenHash, JSON.stringify(sessionObj), SESSION_TTL_SECONDS);

  return {
    token: token,
    email: email,
    expiresInSeconds: SESSION_TTL_SECONDS
  };
}

function requireDashboardSession_(token) {
  token = String(token || '').trim();
  if (!token) {
    throw new Error('UNAUTHORIZED: විශ්ලේෂණ පුවරුවට පිවිසීමට Email OTP මගින් තහවුරු වන්න.');
  }

  var cache = CacheService.getScriptCache();
  var raw = cache.get('sess_' + sha256Hex_(token));
  if (!raw) {
    throw new Error('UNAUTHORIZED: ඔබගේ පිවිසුම් වාරය කල් ඉකුත් වී ඇත. නැවත OTP මගින් පිවිසෙන්න.');
  }

  var session = JSON.parse(raw);
  if (!session || Date.now() > Number(session.expiresAt || 0)) {
    cache.remove('sess_' + sha256Hex_(token));
    throw new Error('UNAUTHORIZED: ඔබගේ පිවිසුම් වාරය කල් ඉකුත් වී ඇත.');
  }

  var allowed = getAuthorizedEmails_();
  if (allowed.indexOf(String(session.email || '').toLowerCase()) === -1) {
    throw new Error('UNAUTHORIZED: ප්‍රවේශ අවසර අවලංගු කර ඇත.');
  }

  return session;
}

function logoutDashboardSession_(token) {
  token = String(token || '').trim();
  if (token) {
    CacheService.getScriptCache().remove('sess_' + sha256Hex_(token));
  }
  return { loggedOut: true };
}

function sanitizeCatalogList_(list) {
  if (!Array.isArray(list)) return [];
  var seen = {};
  var result = [];
  list.forEach(function(item) {
    var cleaned = String(item || '').trim();
    if (!cleaned) return;
    if (cleaned.length > 120) cleaned = cleaned.slice(0, 120);
    if (!seen[cleaned] && result.length < 100) {
      seen[cleaned] = true;
      result.push(cleaned);
    }
  });
  return result;
}

function getFormOptions_() {
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(CATALOG_PROPERTY_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      var branches = sanitizeCatalogList_(parsed && parsed.branches);
      var tasks = sanitizeCatalogList_(parsed && parsed.tasks);
      if (branches.length > 0 && tasks.length > 0) {
        return {
          branches: branches,
          tasks: tasks
        };
      }
    }
  } catch (e) {}

  return {
    branches: DEFAULT_BRANCH_OPTIONS.slice(),
    tasks: DEFAULT_TASK_OPTIONS.slice()
  };
}

function saveFormOptions_(branches, tasks, adminEmail) {
  var cleanBranches = sanitizeCatalogList_(branches);
  var cleanTasks = sanitizeCatalogList_(tasks);

  if (!cleanBranches.length || !cleanTasks.length) {
    throw new Error('අවම වශයෙන් අංශ 1ක් සහ කාර්යයන් 1ක්වත් තිබිය යුතුය.');
  }

  var payload = {
    branches: cleanBranches,
    tasks: cleanTasks,
    updatedAt: new Date().toISOString(),
    updatedBy: String(adminEmail || '')
  };

  PropertiesService.getScriptProperties().setProperty(
    CATALOG_PROPERTY_KEY,
    JSON.stringify(payload)
  );

  return {
    branches: cleanBranches,
    tasks: cleanTasks
  };
}

/**
 * Public Health Check & Public Options GET endpoint (never leaks dashboard sheet records).
 */
function doGet(e) {
  var action = e && e.parameter ? String(e.parameter.action || '') : '';
  if (action === 'options') {
    return jsonResponse({
      ok: true,
      data: getFormOptions_()
    });
  }

  var ss = getTargetSpreadsheet_();
  var targetSheet = ss ? getTargetSheet_(ss) : null;

  return jsonResponse({
    ok: true,
    service: 'Matara Four Gravets Customer Satisfaction API',
    spreadsheetId: ss ? ss.getId() : SPREADSHEET_ID,
    spreadsheetName: ss ? ss.getName() : '',
    sheetName: targetSheet ? targetSheet.getName() : SHEET_NAME,
    otpProtectedDashboard: true,
    timestamp: new Date().toISOString()
  });
}

/**
 * POST Endpoint for Cloudflare Pages frontend:
 * Accepts text/plain JSON body to avoid CORS preflight issues in browsers.
 * - action: 'saveFeedback' (public)
 * - action: 'requestOtp' (public, allowlisted emails only)
 * - action: 'verifyOtp' (public, returns session token)
 * - action: 'dashboard' (requires valid OTP session token)
 * - action: 'logout' (invalidates session token)
 */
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

    if (action === 'requestOtp') {
      return jsonResponse({ ok: true, data: requestDashboardOtp_(body.email) });
    }

    if (action === 'verifyOtp') {
      return jsonResponse({ ok: true, data: verifyDashboardOtp_(body.email, body.otp) });
    }

    if (action === 'getOptions') {
      return jsonResponse({ ok: true, data: getFormOptions_() });
    }

    if (action === 'saveOptions') {
      var session = requireDashboardSession_(body.token);
      return jsonResponse({
        ok: true,
        data: saveFormOptions_(body.branches, body.tasks, session.email)
      });
    }

    if (action === 'dashboard') {
      requireDashboardSession_(body.token);
      var data = getDashboardData(body.year || 'all', body.month || 'all');
      return jsonResponse({ ok: true, data: data });
    }

    if (action === 'logout') {
      return jsonResponse({ ok: true, data: logoutDashboardSession_(body.token) });
    }

    return jsonResponse({ ok: false, error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err)
    });
  }
}

function getTargetSheet_(ss) {
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (sheet) return sheet;

  var sheets = ss.getSheets();
  var targetLower = SHEET_NAME.toLowerCase();
  for (var i = 0; i < sheets.length; i++) {
    var name = String(sheets[i].getName() || '').trim();
    if (name === SHEET_NAME || name.toLowerCase() === targetLower) {
      return sheets[i];
    }
  }
  for (var j = 0; j < sheets.length; j++) {
    var nm = String(sheets[j].getName() || '').toLowerCase();
    if (nm.indexOf('form responses') !== -1) {
      return sheets[j];
    }
  }
  return sheets.length ? sheets[0] : null;
}

function findLastFeedbackRow_(sheet, colMap) {
  var lastSheetRow = sheet.getLastRow();
  if (lastSheetRow < 2) return 1;

  var scanCols = Math.max(11, sheet.getLastColumn());
  var rows = sheet.getRange(2, 1, lastSheetRow - 1, scanCols).getValues();
  for (var i = rows.length - 1; i >= 0; i--) {
    var row = rows[i];
    var ts = String(row[colMap.timestamp] || '').trim();
    var br = String(row[colMap.branch] || '').trim();
    var tk = String(row[colMap.task] || '').trim();
    var ql = String(row[colMap.quality] || '').trim();
    var st = String(row[colMap.staff] || '').trim();
    var nm = String(row[colMap.customerName] || '').trim();
    if (ts || br || tk || ql || st || nm) {
      return i + 2;
    }
  }
  return 1;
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

  var ss = getTargetSpreadsheet_();
  var sheet = getTargetSheet_(ss);
  if (!sheet) throw new Error('Form Responses 1 Sheet එක හමු නොවීය.');

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    // Preserve existing headers; populate row 1 only for blank cells using A-K schema
    var headers = [
      ['අනු අංකය', 1],
      ['Timestamp', 2],
      ['ඔබ සේවය ලබාගත් අංශය...', 3],
      ['ඒම කාර්යයට පැමිණි වාර ගණන', 4],
      ['පැමිණි කාර්යය', 5],
      ['සේවා ගුණාත්මකභාවය කෙසේද ?', 6],
      ['අඩු නම්, ඊට හේතුව සඳහන් කරන්න', 7],
      ['සේවක හැසිරීම ගැන ඔබගේ අදහස ?', 8],
      ['ඔබගේ අදහස් හා යෝජනා ඇත්නම්,', 9],
      ['ඔබගේ නම', 10],
      ['දුරකථන අංකය', 11]
    ];
    headers.forEach(function(item) {
      var cell = sheet.getRange(1, item[1]);
      if (cell.isBlank()) cell.setValue(item[0]);
    });

    var lastCol = Math.max(11, sheet.getLastColumn());
    var headerRow = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    var colMap = resolveColumnMap_(headerRow);

    var lastRealRow = findLastFeedbackRow_(sheet, colMap);
    var nextNumber = 1;
    if (lastRealRow >= 2) {
      var numbers = sheet.getRange(2, colMap.index + 1, lastRealRow - 1, 1).getValues();
      numbers.forEach(function(row) {
        var n = Number(row[0]);
        if (typeof n === 'number' && !isNaN(n) && isFinite(n) && n >= nextNumber) {
          nextNumber = n + 1;
        }
      });
    }

    var targetRow = lastRealRow + 1;
    var rowWidth = Math.max(
      11,
      colMap.index + 1,
      colMap.timestamp + 1,
      colMap.branch + 1,
      colMap.visitCount + 1,
      colMap.task + 1,
      colMap.quality + 1,
      colMap.reason + 1,
      colMap.staff + 1,
      colMap.suggestions + 1,
      colMap.customerName + 1,
      colMap.contactNumber + 1
    );
    var existingRow = sheet.getRange(targetRow, 1, 1, rowWidth).getValues()[0];
    existingRow[colMap.index] = nextNumber;
    existingRow[colMap.timestamp] = new Date();
    existingRow[colMap.branch] = branch;
    existingRow[colMap.visitCount] = visitCount;
    existingRow[colMap.task] = task;
    existingRow[colMap.quality] = qualityRating;
    existingRow[colMap.reason] = reason;
    existingRow[colMap.staff] = staffRating;
    existingRow[colMap.suggestions] = suggestions;
    existingRow[colMap.customerName] = customerName;
    existingRow[colMap.contactNumber] = phone;

    sheet.getRange(targetRow, 1, 1, rowWidth).setValues([existingRow]);
    SpreadsheetApp.flush();
    return { success: true, number: nextNumber, row: targetRow };
  } finally {
    lock.releaseLock();
  }
}

function resolveColumnMap_(headerRow) {
  // Default to the exact A-K 11-column layout
  var map = {
    index: 0,
    timestamp: 1,
    branch: 2,
    visitCount: 3,
    task: 4,
    quality: 5,
    reason: 6,
    staff: 7,
    suggestions: 8,
    customerName: 9,
    contactNumber: 10
  };

  if (!Array.isArray(headerRow) || !headerRow.length) return map;

  var detected = {};
  headerRow.forEach(function(cell, idx) {
    var h = String(cell || '').trim();
    if (!h) return;
    var low = h.toLowerCase();

    if (h.indexOf('අනු') !== -1 || low === 'no' || low === 'id' || h === '#') {
      if (detected.index === undefined) detected.index = idx;
    } else if (low === 'timestamp' || h.indexOf('දිනය') !== -1) {
      if (detected.timestamp === undefined) detected.timestamp = idx;
    } else if (h.indexOf('අංශය') !== -1 || h.indexOf('ශාඛාව') !== -1) {
      if (detected.branch === undefined) detected.branch = idx;
    } else if (h.indexOf('වාර') !== -1) {
      if (detected.visitCount === undefined) detected.visitCount = idx;
    } else if (h.indexOf('පැමිණි කාර්යය') !== -1 || h.indexOf('කාර්යය') !== -1) {
      if (detected.task === undefined) detected.task = idx;
    } else if (h.indexOf('ගුණාත්මක') !== -1) {
      if (detected.quality === undefined) detected.quality = idx;
    } else if (h.indexOf('හේතුව') !== -1) {
      if (detected.reason === undefined) detected.reason = idx;
    } else if (h.indexOf('හැසිරීම') !== -1) {
      if (detected.staff === undefined) detected.staff = idx;
    } else if (h.indexOf('යෝජනා') !== -1) {
      if (detected.suggestions === undefined) detected.suggestions = idx;
    } else if (h.indexOf('දුරකථන') !== -1 || low.indexOf('phone') !== -1) {
      if (detected.contactNumber === undefined) detected.contactNumber = idx;
    } else if (
      h === 'ඔබගේ නම' ||
      h === 'සේවාලාභියාගේ නම' ||
      h === 'නම' ||
      (h.indexOf('නම') !== -1 && h.indexOf('නම්') === -1)
    ) {
      if (detected.customerName === undefined) detected.customerName = idx;
    }
  });

  Object.keys(detected).forEach(function(k) {
    map[k] = detected[k];
  });
  return map;
}

function parseSheetTimestamp_(rawTs, tz) {
  if (rawTs instanceof Date && !isNaN(rawTs.getTime())) {
    return {
      timestamp: Utilities.formatDate(rawTs, tz, 'yyyy-MM-dd HH:mm'),
      dateOnly: Utilities.formatDate(rawTs, tz, 'yyyy-MM-dd'),
      year: Utilities.formatDate(rawTs, tz, 'yyyy'),
      month: Utilities.formatDate(rawTs, tz, 'M')
    };
  }

  var str = String(rawTs || '').trim();
  if (!str) {
    return { timestamp: '', dateOnly: '', year: '', month: '' };
  }

  // Match DD/MM/YYYY or D/M/YYYY (common Google Sheets locale format)
  var dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[T\s]+(\d{1,2}):(\d{2}))?/);
  if (dmy) {
    var dd = ('0' + dmy[1]).slice(-2);
    var mm = ('0' + dmy[2]).slice(-2);
    var yyyy = dmy[3];
    var hh = ('0' + (dmy[4] || '00')).slice(-2);
    var min = ('0' + (dmy[5] || '00')).slice(-2);
    var dateOnlyDmy = yyyy + '-' + mm + '-' + dd;
    return {
      timestamp: dateOnlyDmy + ' ' + hh + ':' + min,
      dateOnly: dateOnlyDmy,
      year: yyyy,
      month: String(Number(mm))
    };
  }

  // Match YYYY-MM-DD or YYYY/MM/DD
  var ymd = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2}))?/);
  if (ymd) {
    var yyyy2 = ymd[1];
    var mm2 = ('0' + ymd[2]).slice(-2);
    var dd2 = ('0' + ymd[3]).slice(-2);
    var hh2 = ('0' + (ymd[4] || '00')).slice(-2);
    var min2 = ('0' + (ymd[5] || '00')).slice(-2);
    var dateOnlyYmd = yyyy2 + '-' + mm2 + '-' + dd2;
    return {
      timestamp: dateOnlyYmd + ' ' + hh2 + ':' + min2,
      dateOnly: dateOnlyYmd,
      year: yyyy2,
      month: String(Number(mm2))
    };
  }

  var parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    return {
      timestamp: Utilities.formatDate(parsed, tz, 'yyyy-MM-dd HH:mm'),
      dateOnly: Utilities.formatDate(parsed, tz, 'yyyy-MM-dd'),
      year: Utilities.formatDate(parsed, tz, 'yyyy'),
      month: Utilities.formatDate(parsed, tz, 'M')
    };
  }

  return { timestamp: str, dateOnly: '', year: '', month: '' };
}

/**
 * Returns dashboard records using the A-K layout (with automatic header detection):
 * A=අනු අංකය, B=Timestamp, C=අංශය, D=වාර ගණන, E=පැමිණි කාර්යය,
 * F=සේවා ගුණාත්මකභාවය, G=හේතුව, H=සේවක හැසිරීම, I=යෝජනා, J=නම, K=දුරකථන අංකය.
 */
function getDashboardData(year, month) {
  var ss = getTargetSpreadsheet_();
  var sheet = getTargetSheet_(ss);
  if (!sheet) throw new Error('Form Responses 1 Sheet එක හමු නොවීය.');

  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return {
      records: [], branches: [], ratingLabels: RATING_LABELS,
      staffRatingLabels: RATING_LABELS, total: 0,
      averageQuality: 0, averageStaff: 0,
      catalog: getFormOptions_()
    };
  }

  var lastCol = Math.max(11, sheet.getLastColumn());
  var headerRow = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var colMap = resolveColumnMap_(headerRow);
  var values = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
  var tz = Session.getScriptTimeZone();
  var selectedYear = String(year || 'all');
  var selectedMonth = String(month || 'all');
  var records = [];

  values.forEach(function(row, i) {
    var branchVal = String(row[colMap.branch] || '').trim();
    var qualityVal = String(row[colMap.quality] || '').trim();
    var staffVal = String(row[colMap.staff] || '').trim();
    var nameVal = String(row[colMap.customerName] || '').trim();
    var tsInfo = parseSheetTimestamp_(row[colMap.timestamp], tz);

    // Skip completely empty rows
    if (!tsInfo.timestamp && !branchVal && !qualityVal && !staffVal && !nameVal) return;

    if (selectedYear !== 'all' && tsInfo.year !== selectedYear) return;
    if (selectedMonth !== 'all' && tsInfo.month !== selectedMonth) return;

    records.push({
      rowNumber: i + 2,
      timestamp: tsInfo.timestamp,
      dateOnly: tsInfo.dateOnly,
      branch: branchVal,
      task: String(row[colMap.task] || '').trim(),
      visitCount: String(row[colMap.visitCount] || '').trim(),
      quality: qualityVal,
      reason: String(row[colMap.reason] || '').trim(),
      staff: staffVal,
      suggestions: String(row[colMap.suggestions] || '').trim(),
      customerName: nameVal,
      contactNumber: String(row[colMap.contactNumber] || '').trim()
    });
  });

  var branchSet = {};
  var branches = [];
  records.forEach(function(r) {
    if (r.branch && !branchSet[r.branch]) {
      branchSet[r.branch] = true;
      branches.push(r.branch);
    }
  });
  branches.sort();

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
    averageStaff: average('staff'),
    catalog: getFormOptions_()
  };
}
