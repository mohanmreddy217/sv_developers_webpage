/**
 * SV Developers – Site visit bookings → Google Sheet
 *
 * Paste this whole file into Extensions → Apps Script of the booking sheet,
 * run `setup` once, then Deploy → New deployment → Web app
 * (Execute as: Me, Who has access: Anyone). Full steps: README.md
 */

// The Google Sheet that stores bookings ("SV Developers - Site Visits" in the sv developers account).
// Leave blank only if this script is opened from the sheet via Extensions → Apps Script.
var SHEET_ID = '1Vt6lVmGQmhdvbZnH7pOkY2M6pQNfysMJA5q2z_eJ8KY';
var SHEET_NAME = 'Site Visits';
var NOTIFY_EMAIL = ''; // optional: type the office email here to get an email for every booking
var TIMEZONE = 'Asia/Kolkata';

var HEADERS = ['Date & time', 'Name', 'Phone', 'Project / page', 'Status', 'Notes',
               'Source', 'Campaign', 'Google Ads click'];
var STATUSES = ['New', 'Called', 'Visit fixed', 'Visited', 'Not interested', 'No answer', 'Booked plot'];

/** Run once from the editor: creates the tab, headers, Status dropdown and formatting. */
function setup() {
  var ss = book_();
  ss.setSpreadsheetTimeZone(TIMEZONE);
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#0a4f2e').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  var rows = sh.getMaxRows() - 1;
  sh.getRange(2, 1, rows, 1).setNumberFormat('dd-mmm-yyyy hh:mm');
  sh.getRange(2, 3, rows, 1).setNumberFormat('@');
  sh.getRange(2, 5, rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(true).build());
  [140, 170, 120, 150, 120, 240, 110, 150, 120].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  sh.setConditionalFormatRules([SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=$E2="New"').setBackground('#fff6d6')
    .setRanges([sh.getRange(2, 1, rows, HEADERS.length)]).build()]);
  return 'Sheet ready: ' + ss.getUrl();
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = parse_(e);
    if (d.website) return json_({ ok: true });                       // honeypot filled → bot

    var name = clean_(d.name, 80);
    var phone = String(d.phone || '').replace(/\D/g, '');
    if (phone.length === 12 && phone.indexOf('91') === 0) phone = phone.slice(2);
    if (name.length < 2) return json_({ ok: false, error: 'name' });
    if (!/^[6-9]\d{9}$/.test(phone)) return json_({ ok: false, error: 'phone' });
    var where = clean_(d.project, 40) || (d.page === '/' ? 'Home page' : clean_(d.page, 100));

    lock.waitLock(20000);
    var ss = book_();
    var sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) { setup(); sh = ss.getSheetByName(SHEET_NAME); }
    sh.appendRow([new Date(), name, "'" + phone, where, 'New', '',
                  clean_(d.utm_source, 100), clean_(d.utm_campaign, 150), d.gclid ? 'Yes' : '']);
    lock.releaseLock();

    if (NOTIFY_EMAIL) {
      try {
        MailApp.sendEmail(NOTIFY_EMAIL, 'New site visit request: ' + name + ' (' + phone + ')',
          'Name: ' + name + '\nPhone: ' + phone + '\nFrom: ' + where +
          '\n\nSheet: ' + ss.getUrl());
      } catch (mailErr) { console.warn('mail failed', mailErr); }
    }
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/** Opening the /exec URL in a browser shows this – a quick check that the deployment works. */
function doGet() {
  return json_({ ok: true, service: 'SV Developers site visit bookings' });
}

function book_() {
  return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function parse_(e) {
  if (e && e.postData && e.postData.contents) {
    try { return JSON.parse(e.postData.contents); } catch (x) {}
  }
  return (e && e.parameter) || {};
}

/** Trim, cap length, and block spreadsheet formula injection (=, +, -, @ at the start). */
function clean_(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max || 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
