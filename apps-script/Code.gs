/**
 * FORGE — Google Apps Script backend.
 * Paste into the "FORGE Data" sheet: Extensions → Apps Script.
 * Set Script Property FORGE_TOKEN, run setup() once, then Deploy → Web app
 * (Execute as: Me, Who has access: Anyone). See README.md.
 */

var SPREADSHEET_ID = '1XMkHL1wEMCFZATe2xB0FYGmdy7rnewF0Ar38_LFIV8o';
var TAB = 'DailyLog';
var GOALS = ['amazon', 'leanBody', 'accent', 'noDelivery', 'noJunk', 'noFap'];
var HEADERS = [
  'Date', 'Amazon', 'Lean Body', 'Accent', 'No Delivery', 'No Junk', 'NoFap',
  'Score', 'Money (INR)', 'Weight (kg)', 'Note', 'Updated At',
];
var NCOLS = HEADERS.length; // 12 (A–L)
var COL_UPDATED = 12; // L
var MAX_BATCH = 100;

/** Run once from the editor. */
function setup() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(TAB);
  if (!sheet) {
    var first = ss.getSheetByName('Sheet1');
    sheet = first ? first.setName(TAB) : ss.insertSheet(TAB);
  }
  sheet.getRange(1, 1, 1, NCOLS).setValues([HEADERS]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  sheet.getRange('A:A').setNumberFormat('@'); // keep dates as plain text
  sheet.getRange('K:K').setNumberFormat('@'); // notes as plain text
  sheet.getRange('L:L').setNumberFormat('0'); // epoch ms
  if (!PropertiesService.getScriptProperties().getProperty('FORGE_TOKEN')) {
    Logger.log('WARNING: set Script Property FORGE_TOKEN before deploying.');
  }
  Logger.log('FORGE setup done.');
}

function doGet(e) {
  try {
    var p = (e && e.parameter) || {};
    if (!authorized(p.token)) return json({ ok: false, error: 'unauthorized' });
    if (p.action === 'ping') return json({ ok: true, time: Date.now() });
    if (p.action === 'all') return json({ ok: true, entries: readAll() });
    return json({ ok: false, error: 'bad_request' });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    var body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (x) {
      return json({ ok: false, error: 'bad_request' });
    }
    if (!authorized(body.token)) return json({ ok: false, error: 'unauthorized' });
    if (body.action !== 'upsert' || !Array.isArray(body.entries)) return json({ ok: false, error: 'bad_request' });
    if (body.entries.length > MAX_BATCH) return json({ ok: false, error: 'batch_too_large' });

    var lock = LockService.getScriptLock();
    lock.waitLock(30000);
    try {
      return json(upsert(body.entries));
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function authorized(token) {
  var expected = PropertiesService.getScriptProperties().getProperty('FORGE_TOKEN');
  return !!expected && typeof token === 'string' && token === expected;
}

function sheet_() {
  var sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(TAB);
  if (!sheet) throw new Error('DailyLog tab missing — run setup()');
  return sheet;
}

function isDateKey(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

/** Prefix text that Sheets would treat as a formula. */
function safeText(s) {
  s = String(s == null ? '' : s);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function numOrBlank(v) {
  return typeof v === 'number' && isFinite(v) ? v : '';
}

function toRow(entry) {
  var score = 0;
  var goals = GOALS.map(function (k) {
    var v = !!(entry.goals && entry.goals[k] === true);
    if (v) score++;
    return v;
  });
  return [entry.date]
    .concat(goals)
    .concat([score, numOrBlank(entry.money), numOrBlank(entry.weight), safeText(entry.note).slice(0, 201), Number(entry.updatedAt) || 0]);
}

function upsert(entries) {
  var sheet = sheet_();
  var last = sheet.getLastRow();
  var index = {}; // date -> { row, updatedAt }
  if (last >= 2) {
    var dates = sheet.getRange(2, 1, last - 1, 1).getDisplayValues();
    var updated = sheet.getRange(2, COL_UPDATED, last - 1, 1).getValues();
    for (var i = 0; i < dates.length; i++) {
      var d = String(dates[i][0]).trim();
      if (d) index[d] = { row: i + 2, updatedAt: Number(updated[i][0]) || 0 };
    }
  }

  var saved = [];
  var skipped = [];
  var appends = [];
  entries.forEach(function (entry) {
    if (!entry || !isDateKey(entry.date) || typeof entry.updatedAt !== 'number') return;
    var existing = index[entry.date];
    if (existing && existing.updatedAt > entry.updatedAt) {
      skipped.push(entry.date); // sheet already has a newer version
      return;
    }
    var row = toRow(entry);
    if (existing) {
      sheet.getRange(existing.row, 1, 1, NCOLS).setValues([row]);
      existing.updatedAt = entry.updatedAt;
    } else {
      appends.push(row);
      index[entry.date] = { row: -1, updatedAt: entry.updatedAt }; // dedupe within batch
    }
    saved.push(entry.date);
  });

  if (appends.length) {
    var start = sheet.getLastRow() + 1;
    sheet.getRange(start, 1, appends.length, 1).setNumberFormat('@');
    sheet.getRange(start, 1, appends.length, NCOLS).setValues(appends);
  }
  return { ok: true, saved: saved, skipped: skipped };
}

function readAll() {
  var sheet = sheet_();
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var values = sheet.getRange(2, 1, last - 1, NCOLS).getValues();
  var display = sheet.getRange(2, 1, last - 1, 1).getDisplayValues();
  var out = [];
  for (var i = 0; i < values.length; i++) {
    var r = values[i];
    var date = String(display[i][0]).trim();
    if (!isDateKey(date)) continue;
    var goals = {};
    GOALS.forEach(function (k, j) {
      var v = r[1 + j];
      goals[k] = v === true || String(v).toUpperCase() === 'TRUE';
    });
    out.push({
      date: date,
      goals: goals,
      money: r[8] === '' || r[8] === null ? null : Number(r[8]),
      weight: r[9] === '' || r[9] === null ? null : Number(r[9]),
      note: String(r[10] == null ? '' : r[10]),
      updatedAt: Number(r[11]) || 0,
    });
  }
  return out;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
