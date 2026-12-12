/**
 * SV Developers – Site visit bookings → Google Sheet
 *
 * Paste this whole file into Extensions → Apps Script of the booking sheet,
 * run `setup` once, then Deploy → New deployment → Web app
 * (Execute as: Me, Who has access: Anyone). Full steps: README.md
 */

var SHEET_NAME = 'Site Visits';
var NOTIFY_EMAIL = ''; // optional: type the office email here to get an email for every booking
var TIMEZONE = 'Asia/Kolkata';

var HEADERS = [
  'Booking ID', 'Submitted at', 'Name', 'Phone', 'Project', 'Visit date', 'Visit time',
  'Status', 'Assigned to', 'Notes',
  'Form', 'Page', 'Landing page', 'Referrer',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid',
  'Duplicate of', 'User agent'
];

var PROJECTS = ['Sri Nivasam', 'Sri City', 'Sri Vanam', 'Siri Vanam', 'SV Apartment', 'Not sure yet'];
var STATUSES = ['New', 'Called', 'Visit confirmed', 'Visited', 'Not interested', 'No answer', 'Booked plot'];

/** Run once from the editor: creates the tab, headers, dropdowns and formatting. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone(TIMEZONE);
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#0a4f2e').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  var col = function (name) { return HEADERS.indexOf(name) + 1; };
  var rows = sh.getMaxRows() - 1;
  sh.getRange(2, col('Status'), rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(true).build());
  sh.getRange(2, col('Phone'), rows, 1).setNumberFormat('@');
  sh.getRange(2, col('Submitted at'), rows, 1).setNumberFormat('dd-mmm-yyyy hh:mm');
  sh.getRange(2, col('Visit date'), rows, 1).setNumberFormat('ddd, dd-mmm-yyyy');
  [140, 140, 160, 110, 120, 130, 170, 120, 120, 220].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  // new bookings are highlighted until someone changes Status
  var rule = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=$H2="New"').setBackground('#fff6d6')
    .setRanges([sh.getRange(2, 1, rows, HEADERS.length)]).build();
  sh.setConditionalFormatRules([rule]);
  return 'Sheet ready: ' + ss.getUrl();
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = parse_(e);
    if (d.website) return json_({ ok: true, id: 'ignored' });          // honeypot filled → bot

    var name = clean_(d.name, 80);
    var phone = String(d.phone || '').replace(/\D/g, '');
    if (phone.length === 12 && phone.indexOf('91') === 0) phone = phone.slice(2);
    if (name.length < 2) return json_({ ok: false, error: 'name' });
    if (!/^[6-9]\d{9}$/.test(phone)) return json_({ ok: false, error: 'phone' });
    var project = PROJECTS.indexOf(d.project) >= 0 ? d.project : clean_(d.project, 40);
    var visitDate = /^\d{4}-\d{2}-\d{2}$/.test(d.visit_date || '') ? d.visit_date : '';

    lock.waitLock(20000);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) { setup(); sh = ss.getSheetByName(SHEET_NAME); }

    var now = new Date();
    var id = 'SV-' + Utilities.formatDate(now, TIMEZONE, 'yyMMdd') + '-' +
      Utilities.getUuid().slice(0, 4).toUpperCase();
    var dup = findRecent_(sh, phone, now);

    sh.appendRow([
      id, now, name, phone, project,
      visitDate ? Utilities.parseDate(visitDate, TIMEZONE, 'yyyy-MM-dd') : '',
      clean_(d.visit_time, 40),
      'New', '', '',
      clean_(d.form_location, 20), clean_(d.page, 200), clean_(d.landing_page, 300), clean_(d.referrer, 300),
      clean_(d.utm_source, 100), clean_(d.utm_medium, 100), clean_(d.utm_campaign, 150),
      clean_(d.utm_term, 150), clean_(d.utm_content, 150), clean_(d.gclid, 200), clean_(d.fbclid, 200),
      dup, clean_(d.user_agent, 250)
    ]);
    // keep the phone as text so leading digits are never reformatted
    sh.getRange(sh.getLastRow(), HEADERS.indexOf('Phone') + 1).setNumberFormat('@').setValue(phone);
    lock.releaseLock();

    if (NOTIFY_EMAIL) {
      try {
        MailApp.sendEmail({
          to: NOTIFY_EMAIL,
          subject: 'New site visit: ' + name + ' – ' + (project || 'project not chosen'),
          body: [
            'Booking ID: ' + id,
            'Name: ' + name,
            'Phone: ' + phone,
            'Project: ' + project,
            'Visit: ' + (visitDate || 'not chosen') + ' ' + (d.visit_time || ''),
            'Form: ' + (d.form_location || '') + ' on ' + (d.page || ''),
            'Source: ' + [d.utm_source, d.utm_medium, d.utm_campaign].filter(String).join(' / ') +
              (d.gclid ? ' (Google Ads click)' : ''),
            dup ? 'Note: same number booked in the last 24 hours (' + dup + ')' : '',
            '',
            'Sheet: ' + ss.getUrl()
          ].join('\n')
        });
      } catch (mailErr) { console.warn('mail failed', mailErr); }
    }
    return json_({ ok: true, id: id });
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

/** Booking ID of the same phone number within the last 24 hours, if any. */
function findRecent_(sh, phone, now) {
  var last = sh.getLastRow();
  if (last < 2) return '';
  var n = Math.min(300, last - 1);
  var vals = sh.getRange(last - n + 1, 1, n, 4).getValues();
  for (var i = vals.length - 1; i >= 0; i--) {
    var t = vals[i][1];
    if (t instanceof Date && now - t > 24 * 3600 * 1000) break;
    if (String(vals[i][3]).replace(/\D/g, '') === phone) return vals[i][0];
  }
  return '';
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
