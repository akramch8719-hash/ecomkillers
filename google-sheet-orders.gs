/**
 * Sends COD orders to a Google Sheet.
 * 1. Create a Google Sheet, then Extensions > Apps Script. Paste this file and save.
 * 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 3. Copy the web app URL into orderEndpoint in config.mjs.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    var orders = d.type === 'order';
    var keys = orders
      ? ['id', 'name', 'phone', 'city', 'address', 'notes', 'offer', 'units', 'total', 'currency']
      : ['email'];
    var book = SpreadsheetApp.getActiveSpreadsheet();
    var tab = orders ? 'Orders' : 'Newsletter';
    var sheet = book.getSheetByName(tab) || book.insertSheet(tab);
    if (!sheet.getLastRow()) sheet.appendRow(['date'].concat(keys));
    sheet.appendRow([new Date()].concat(keys.map(function (k) {
      var v = String(d[k] == null ? '' : d[k]).slice(0, 500);
      return /^[=+\-@]/.test(v) ? "'" + v : v; // stops text running as a formula
    })));
    return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput('{"ok":false}').setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
