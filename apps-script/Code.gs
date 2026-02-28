/**
 * Home CRM — Google Apps Script Backend
 *
 * This script exposes a REST API over Google Sheets and handles:
 *   - CRUD for Projects, Contractors, Interactions, Calendar Events, Budget
 *   - Gmail label monitoring to auto-capture emails as interactions
 *
 * SETUP:
 *   1. Open your Google Sheet, go to Extensions > Apps Script
 *   2. Paste this entire file into Code.gs
 *   3. Deploy as Web App (Execute as: Me, Who has access: Anyone)
 *   4. Copy the Web App URL into your React app's .env.local
 */

// ─── SHEET NAMES ───────────────────────────────────────────────────────────────
const SHEETS = {
  PROJECTS: 'Projects',
  CONTRACTORS: 'Contractors',
  INTERACTIONS: 'Interactions',
  CALENDAR: 'Calendar',
  BUDGET: 'Budget',
}

// Column mappings (1-indexed)
const COLS = {
  Projects: ['id', 'name', 'category', 'status', 'startDate', 'targetCompletion', 'contractorIds', 'budget', 'notes'],
  Contractors: ['id', 'name', 'company', 'phone', 'email', 'trade', 'rating', 'status', 'notes'],
  Interactions: ['id', 'date', 'contractorId', 'projectId', 'type', 'summary', 'nextStep', 'loggedBy', 'source'],
  Calendar: ['id', 'date', 'time', 'title', 'projectId', 'contractorId', 'type', 'notes', 'createdBy'],
  Budget: ['id', 'projectId', 'category', 'vendor', 'description', 'quoteAmount', 'invoiceAmount', 'paidAmount', 'date', 'status', 'notes'],
}

// ─── CORS & ENTRY POINTS ───────────────────────────────────────────────────────

function doOptions(e) {
  return buildResponse({})
}

function doGet(e) {
  return handleRequest(e)
}

function doPost(e) {
  return handleRequest(e)
}

function handleRequest(e) {
  try {
    let data = {}
    if (e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents)
    } else if (e.parameter) {
      data = e.parameter
    }

    const action = data.action
    if (!action) throw new Error('Missing action parameter')

    let result
    switch (action) {
      // Projects
      case 'getProjects':       result = getEntities(SHEETS.PROJECTS); break
      case 'addProject':        result = addEntity(SHEETS.PROJECTS, data); break
      case 'updateProject':     result = updateEntity(SHEETS.PROJECTS, data); break

      // Contractors
      case 'getContractors':    result = getEntities(SHEETS.CONTRACTORS); break
      case 'addContractor':     result = addEntity(SHEETS.CONTRACTORS, data); break
      case 'updateContractor':  result = updateEntity(SHEETS.CONTRACTORS, data); break

      // Interactions
      case 'getInteractions':   result = getEntities(SHEETS.INTERACTIONS); break
      case 'addInteraction':    result = addEntity(SHEETS.INTERACTIONS, data); break

      // Calendar Events
      case 'getCalendarEvents':    result = getEntities(SHEETS.CALENDAR); break
      case 'addCalendarEvent':     result = addEntity(SHEETS.CALENDAR, data); break
      case 'updateCalendarEvent':  result = updateEntity(SHEETS.CALENDAR, data); break
      case 'deleteCalendarEvent':  result = deleteEntity(SHEETS.CALENDAR, data.id); break

      // Budget
      case 'getBudget':         result = getEntities(SHEETS.BUDGET); break
      case 'addBudgetItem':     result = addEntity(SHEETS.BUDGET, data); break
      case 'updateBudgetItem':  result = updateEntity(SHEETS.BUDGET, data); break

      // Setup
      case 'initSheets':        result = initializeSheets(); break

      default:
        throw new Error('Unknown action: ' + action)
    }

    return buildResponse({ success: true, data: result })
  } catch (err) {
    return buildResponse({ success: false, error: err.message })
  }
}

function buildResponse(data) {
  const output = ContentService.createTextOutput(JSON.stringify(data))
  output.setMimeType(ContentService.MimeType.JSON)
  return output
}

// ─── SHEET HELPERS ─────────────────────────────────────────────────────────────

function getSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  let sheet = ss.getSheetByName(name)
  if (!sheet) {
    sheet = ss.insertSheet(name)
    // Write header row
    const cols = COLS[name]
    if (cols) {
      sheet.getRange(1, 1, 1, cols.length).setValues([cols])
      sheet.getRange(1, 1, 1, cols.length).setFontWeight('bold')
      sheet.setFrozenRows(1)
    }
  }
  return sheet
}

function sheetToObjects(sheet) {
  const data = sheet.getDataRange().getValues()
  if (data.length < 2) return []
  const headers = data[0].map(h => String(h).trim())
  return data.slice(1).map(row => {
    const obj = {}
    headers.forEach((h, i) => {
      let val = row[i]
      // Parse arrays stored as JSON
      if (typeof val === 'string' && (val.startsWith('[') || val.startsWith('{'))) {
        try { val = JSON.parse(val) } catch (_) {}
      }
      // Convert empty string to null for optional numeric fields
      if (val === '') val = null
      obj[h] = val
    })
    return obj
  }).filter(obj => obj.id) // Skip empty rows
}

function getEntities(sheetName) {
  return sheetToObjects(getSheet(sheetName))
}

function addEntity(sheetName, data) {
  const sheet = getSheet(sheetName)
  const cols = COLS[sheetName]
  const row = cols.map(col => {
    const val = data[col]
    if (Array.isArray(val)) return JSON.stringify(val)
    return val !== undefined ? val : ''
  })
  sheet.appendRow(row)
  return data
}

function updateEntity(sheetName, data) {
  const sheet = getSheet(sheetName)
  const cols = COLS[sheetName]
  const allData = sheet.getDataRange().getValues()
  const idColIdx = cols.indexOf('id')

  for (let i = 1; i < allData.length; i++) {
    if (String(allData[i][idColIdx]) === String(data.id)) {
      const row = cols.map((col, j) => {
        if (data[col] !== undefined) {
          const val = data[col]
          return Array.isArray(val) ? JSON.stringify(val) : val
        }
        return allData[i][j] // keep existing value
      })
      sheet.getRange(i + 1, 1, 1, cols.length).setValues([row])
      return data
    }
  }
  throw new Error('Entity not found: ' + data.id)
}

function deleteEntity(sheetName, id) {
  const sheet = getSheet(sheetName)
  const cols = COLS[sheetName]
  const allData = sheet.getDataRange().getValues()
  const idColIdx = cols.indexOf('id')

  for (let i = 1; i < allData.length; i++) {
    if (String(allData[i][idColIdx]) === String(id)) {
      sheet.deleteRow(i + 1)
      return { deleted: id }
    }
  }
  throw new Error('Entity not found: ' + id)
}

// ─── SHEET INITIALIZATION ──────────────────────────────────────────────────────

function initializeSheets() {
  Object.keys(COLS).forEach(name => getSheet(name))
  return { initialized: Object.keys(COLS) }
}

/**
 * Run this function once from the Apps Script editor to set up all sheets.
 * Go to Apps Script > Run > initializeSheets
 */
function setupSheets() {
  initializeSheets()
  SpreadsheetApp.getUi().alert('All sheets created! You can now deploy the Web App.')
}

// ─── GMAIL TRIGGER — EMAIL AUTO-CAPTURE ────────────────────────────────────────

/**
 * Install the Gmail trigger to auto-capture emails with the "home-crm" label.
 *
 * HOW TO USE:
 *   1. In Gmail, create a label called "home-crm"
 *   2. Set up a filter: any emails to your home address → apply label "home-crm"
 *   3. Run installEmailTrigger() once from the Apps Script editor
 *   4. Grant Gmail permissions when prompted
 *
 * The trigger will run every 5 minutes, check for new emails with that label,
 * and log them as Interactions (Source = auto-email).
 */

const GMAIL_LABEL = 'home-crm'
const PROCESSED_LABEL = 'home-crm-processed'
const EMAIL_TRIGGER_FUNCTION = 'processGmailEmails'

function installEmailTrigger() {
  // Remove any existing trigger first
  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === EMAIL_TRIGGER_FUNCTION) {
      ScriptApp.deleteTrigger(trigger)
    }
  })

  // Install new trigger — runs every 5 minutes
  ScriptApp.newTrigger(EMAIL_TRIGGER_FUNCTION)
    .timeBased()
    .everyMinutes(5)
    .create()

  Logger.log('Gmail trigger installed! Processing emails with label: ' + GMAIL_LABEL)
  SpreadsheetApp.getUi().alert(
    'Email trigger installed! Any emails you label "' + GMAIL_LABEL + '" will be auto-logged as interactions within 5 minutes.'
  )
}

function uninstallEmailTrigger() {
  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === EMAIL_TRIGGER_FUNCTION) {
      ScriptApp.deleteTrigger(trigger)
      Logger.log('Trigger removed.')
    }
  })
}

/**
 * Main function called by the timer trigger.
 * Looks for emails labeled "home-crm" that haven't been processed yet.
 */
function processGmailEmails() {
  // Ensure processed label exists
  let processedLabel = GmailApp.getUserLabelByName(PROCESSED_LABEL)
  if (!processedLabel) {
    processedLabel = GmailApp.createLabel(PROCESSED_LABEL)
  }

  const homeLabel = GmailApp.getUserLabelByName(GMAIL_LABEL)
  if (!homeLabel) {
    Logger.log('Label "' + GMAIL_LABEL + '" not found. Create it in Gmail first.')
    return
  }

  const threads = homeLabel.getThreads()
  Logger.log('Found ' + threads.length + ' threads to process')

  threads.forEach(thread => {
    try {
      processThread(thread, processedLabel, homeLabel)
    } catch (err) {
      Logger.log('Error processing thread: ' + err.message)
    }
  })
}

function processThread(thread, processedLabel, homeLabel) {
  const messages = thread.getMessages()

  messages.forEach(message => {
    const msgId = message.getId()

    // Check if already processed (use PropertiesService to track)
    const props = PropertiesService.getScriptProperties()
    if (props.getProperty('processed_' + msgId)) return

    const senderEmail = extractEmail(message.getFrom())
    const senderName = extractName(message.getFrom())
    const subject = message.getSubject()
    const body = message.getPlainBody().substring(0, 500).replace(/\n+/g, ' ').trim()
    const date = Utilities.formatDate(message.getDate(), Session.getScriptTimeZone(), 'yyyy-MM-dd')

    // Try to match sender to a contractor
    const contractors = getEntities(SHEETS.CONTRACTORS)
    const matched = contractors.find(c =>
      c.email && c.email.toLowerCase() === senderEmail.toLowerCase()
    )

    // Build the interaction ID
    const interactionId = 'I-auto-' + Date.now() + '-' + Math.floor(Math.random() * 1000)

    const interaction = {
      id: interactionId,
      date: date,
      contractorId: matched ? matched.id : '',
      projectId: '',  // Can't auto-determine project — user should fill in
      type: 'email',
      summary: 'EMAIL from ' + (senderName || senderEmail) + '\nSubject: ' + subject + '\n\n' + body,
      nextStep: '',
      loggedBy: 'auto',
      source: 'auto-email',
    }

    addEntity(SHEETS.INTERACTIONS, interaction)
    Logger.log('Logged auto-email from: ' + senderEmail + (matched ? ' → ' + matched.name : ' (no contractor match)'))

    // Mark as processed
    props.setProperty('processed_' + msgId, 'true')
  })

  // Move thread from home-crm label to home-crm-processed
  thread.removeLabel(homeLabel)
  thread.addLabel(processedLabel)
}

function extractEmail(from) {
  const match = from.match(/<(.+?)>/)
  return match ? match[1] : from.trim()
}

function extractName(from) {
  const match = from.match(/^([^<]+)</)
  return match ? match[1].trim().replace(/"/g, '') : ''
}

// ─── UTILITY — RUN FROM EDITOR ─────────────────────────────────────────────────

/**
 * Test the Web App by calling it from within the editor.
 * Run this function to verify the API is working before deploying.
 */
function testAPI() {
  const result = getEntities(SHEETS.PROJECTS)
  Logger.log(JSON.stringify(result))
}

/**
 * Manually trigger email processing (for testing).
 */
function testEmailProcessing() {
  processGmailEmails()
}
