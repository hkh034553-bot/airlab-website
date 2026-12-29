/**
 * AIR Lab: updates the website from this Google Sheet.
 *
 * Setting it up (once):
 *   1. On the website's server, set SHEET_SECRET to a long random value (32 characters or more).
 *   2. In the sheet, open Extensions > Apps Script, replace everything there with this file, and save.
 *   3. Reload the sheet. In the new "AIR Lab" menu choose "Connect to website" and paste the same value.
 *
 * Using it: edit the sheet, then choose AIR Lab > Update website. It lists every change and asks before
 * making any. It never deletes anything from the website, and empty or "NA" cells are ignored.
 *
 * In the Role column, "Postgraduate" or "Undergraduate" puts a student under that heading on the Team page.
 */

const WEBSITE = 'https://airlab-website-peach.vercel.app'
const TABS = { people: 'Faculty & Interns', undergraduate: 'Undergraduate Projects', funded: 'Funded Projects' }
const LABELS = { team: 'Team', projects: 'Projects', grants: 'Grants' }

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('AIR Lab')
    .addItem('Update website', 'updateWebsite')
    .addSeparator()
    .addItem('Connect to website', 'connect')
    .addToUi()
}

function connect() {
  const ui = SpreadsheetApp.getUi()
  const answer = ui.prompt('Connect to website', 'Paste the SHEET_SECRET value set on the website:', ui.ButtonSet.OK_CANCEL)
  if (answer.getSelectedButton() !== ui.Button.OK) return
  PropertiesService.getScriptProperties().setProperty('SHEET_SECRET', answer.getResponseText().trim())
  ui.alert('Saved. You can now use "Update website".')
}

function updateWebsite() {
  const ui = SpreadsheetApp.getUi()
  try {
    const tabs = readTabs()
    const preview = send(tabs, false)
    const notes = preview.notes.length ? '\n\nLeft out:\n' + preview.notes.join('\n') : ''
    if (!preview.changes.length) {
      ui.alert('The website already matches the sheet.' + notes)
      return
    }
    const answer = ui.alert('Make these changes on the website?', describe(preview.changes) + notes, ui.ButtonSet.YES_NO)
    if (answer !== ui.Button.YES) return
    const done = send(tabs, true)
    ui.alert('Done: ' + done.changes.length + ' updated. The website shows it within a few minutes.')
  } catch (error) {
    ui.alert('The website was not updated', String(error.message || error), ui.ButtonSet.OK)
  }
}

function readTabs() {
  const book = SpreadsheetApp.getActiveSpreadsheet()
  const tabs = {}
  Object.keys(TABS).forEach(function (key) {
    const sheet = book.getSheetByName(TABS[key])
    if (!sheet) throw new Error('The tab "' + TABS[key] + '" is missing.')
    tabs[key] = sheet.getDataRange().getDisplayValues()
  })
  return tabs
}

function send(tabs, apply) {
  const secret = PropertiesService.getScriptProperties().getProperty('SHEET_SECRET')
  if (!secret) throw new Error('Choose "Connect to website" in the AIR Lab menu first.')
  const response = UrlFetchApp.fetch(WEBSITE + '/api/sheet', {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-sheet-secret': secret },
    payload: JSON.stringify({ tabs: tabs, apply: apply }),
    muteHttpExceptions: true,
  })
  let body = {}
  try {
    body = JSON.parse(response.getContentText())
  } catch (error) {
    // Not from the website's server; reported below.
  }
  if (response.getResponseCode() !== 200) throw new Error(body.error || 'The website answered with error ' + response.getResponseCode() + '.')
  return body
}

function describe(changes) {
  const short = function (value) {
    return value.length > 60 ? value.slice(0, 57) + '...' : value || '(empty)'
  }
  const lines = changes.map(function (change) {
    const fields = change.fields.map(function (f) {
      return '   ' + f.field + ': ' + (change.added ? short(f.to) : short(f.from) + '  becomes  ' + short(f.to))
    })
    return LABELS[change.slug] + ', ' + (change.added ? 'new: ' : '') + short(change.name) + '\n' + fields.join('\n')
  })
  const shown = lines.slice(0, 20)
  if (lines.length > shown.length) shown.push('and ' + (lines.length - shown.length) + ' more')
  return shown.join('\n\n')
}
