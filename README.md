# 🏠 Home CRM — Family Dashboard

A shared operating system for managing your brownstone, home improvement projects, and contractor relationships. Built for Jeff & Alexandra.

---

## Features

- **Dashboard** — Today's upcoming events, open next steps, active project cards, and recent activity feed
- **Projects** — Full project tracking with status, budget, timeline, and linked contractors
- **Contractors** — Contact rolodex with click-to-call/email, ratings, interaction history
- **Interaction Logger** — Log any call, email, or visit in 2 taps from anywhere in the app
- **Family Calendar** — Monthly view with color-coded appointments, deadlines, and follow-ups
- **Budget Tracker** — Per-project line items tracking quotes, invoices, and payments
- **Auto-email capture** — Gmail trigger auto-logs inbound contractor emails as interactions
- **Mobile responsive** — Full functionality on phone or desktop

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Database | Google Sheets |
| API | Google Apps Script Web App |
| Email capture | Gmail + Apps Script trigger |
| Auth | Simple shared password (session-based) |
| Deployment | Vercel or Netlify |

---

## Quick Start (Local Development)

```bash
cd home-crm
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:5173 and log in with the default password: **`brownstone2024`**

The app runs fully in **local mode** out of the box — all data is stored in your browser's localStorage and pre-seeded with sample data. No Google setup required to start using it.

---

## Full Setup Guide

### Step 1 — Create the Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com) and create a new spreadsheet
2. Name it **"Home CRM"**
3. You don't need to create tabs manually — the Apps Script will create them automatically

**Sheet structure (for reference):**

| Tab | Columns |
|---|---|
| **Projects** | id, name, category, status, startDate, targetCompletion, contractorIds, budget, notes |
| **Contractors** | id, name, company, phone, email, trade, rating, status, notes |
| **Interactions** | id, date, contractorId, projectId, type, summary, nextStep, loggedBy, source |
| **Calendar** | id, date, time, title, projectId, contractorId, type, notes, createdBy |
| **Budget** | id, projectId, category, vendor, description, quoteAmount, invoiceAmount, paidAmount, date, status, notes |

---

### Step 2 — Set Up the Apps Script Backend

1. In your Google Sheet, go to **Extensions → Apps Script**
2. Delete any existing code in `Code.gs`
3. Copy the entire contents of `apps-script/Code.gs` from this repo and paste it in
4. Click **Save** (the floppy disk icon)

**Initialize the sheets:**
1. In the Apps Script editor, select the function `setupSheets` from the dropdown
2. Click **Run**
3. Grant any permissions requested
4. You'll see an alert confirming the sheets were created

**Deploy as Web App:**
1. Click **Deploy → New deployment**
2. Click the gear icon next to "Type" and select **Web App**
3. Set:
   - Description: `Home CRM API`
   - Execute as: **Me**
   - Who has access: **Anyone** (required for the React app to call it)
4. Click **Deploy**
5. Copy the **Web App URL** (looks like `https://script.google.com/macros/s/...../exec`)

---

### Step 3 — Configure the React App

1. Open `home-crm/.env.local` (copy from `.env.example` if it doesn't exist)
2. Add your Apps Script URL:

```env
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
VITE_APP_PASSWORD=brownstone2024
```

3. Restart the dev server:

```bash
npm run dev
```

The app will now read from and write to your Google Sheet.

---

### Step 4 — Set Up Gmail Auto-Capture (Optional)

This feature automatically logs inbound contractor emails as interactions.

**Create Gmail labels:**
1. In Gmail, click **Create new label** (gear → Labels)
2. Create a label called **`home-crm`**
3. Create a label called **`home-crm-processed`**

**Create a Gmail filter:**
1. In Gmail, go to **Settings → Filters and Blocked Addresses → Create a new filter**
2. Set the "To" field to your home email alias (e.g., `home@yourdomain.com`)
3. Check **Apply the label: home-crm**
4. Save the filter

**Install the trigger:**
1. In the Apps Script editor, select `installEmailTrigger` and click **Run**
2. Grant Gmail permissions when prompted

The trigger runs every 5 minutes. Any email labeled `home-crm` will be:
- Parsed for sender name, email, subject, and body snippet
- Matched against your Contractors sheet by sender email
- Logged as a new Interaction with `source = auto-email`
- Moved to the `home-crm-processed` label to avoid duplicates

---

### Step 5 — Deploy the React App

**Option A: Vercel (recommended)**

```bash
npm run build
npx vercel --prod
```

Or connect your GitHub repo to Vercel and it will auto-deploy on push.

**Add environment variables in Vercel:**
1. Go to your Vercel project → Settings → Environment Variables
2. Add `VITE_APPS_SCRIPT_URL` and `VITE_APP_PASSWORD`

**Option B: Netlify**

```bash
npm run build
# Deploy the `dist/` folder via drag-and-drop at netlify.com
```

Or use `netlify deploy --prod --dir=dist` with the Netlify CLI.

---

## Changing the Password

The default password is `brownstone2024`. To change it:

1. Edit `VITE_APP_PASSWORD` in your `.env.local`
2. Or update the default in `src/config.js`

The password is stored in `sessionStorage` — it expires when the browser tab is closed.

---

## Data Management

In **Settings**, you can:
- **Reset to Sample Data** — Restore the sample projects, contractors, and interactions
- **Clear All Data** — Start completely fresh

In local mode (no Apps Script), all data lives in `localStorage` on the current browser. To migrate data to Google Sheets later, use the Reset → then re-enter your real data.

---

## File Structure

```
home-crm/
├── src/
│   ├── App.jsx                          # Root app, routing, auth
│   ├── config.js                        # App constants, colors
│   ├── main.jsx                         # React entry point
│   ├── api/
│   │   └── index.js                     # API layer (remote + localStorage mock)
│   ├── contexts/
│   │   └── AppContext.jsx               # Global state (React Context + useReducer)
│   ├── data/
│   │   └── sampleData.js                # Sample projects, contractors, etc.
│   ├── utils/
│   │   └── index.js                     # Shared utilities (formatting, dates)
│   ├── styles/
│   │   └── main.css                     # All styles
│   └── components/
│       ├── auth/PasswordGate.jsx
│       ├── layout/Layout.jsx + Sidebar.jsx
│       ├── common/Modal.jsx + Badge.jsx + EmptyState.jsx + Toast.jsx
│       ├── dashboard/Dashboard.jsx
│       ├── projects/ProjectsList.jsx + ProjectDetail.jsx
│       ├── contractors/ContractorsList.jsx + ContractorDetail.jsx
│       ├── interactions/InteractionLogger.jsx
│       ├── calendar/CalendarView.jsx
│       ├── budget/BudgetTable.jsx
│       └── settings/Settings.jsx
├── apps-script/
│   └── Code.gs                          # Google Apps Script backend
├── index.html
├── package.json
├── vite.config.js
├── .env.example
└── README.md
```

---

## Sample Data

The app ships with realistic sample data pre-loaded:

**Projects:**
- Kitchen Renovation (active, $45K budget, 2 contractors)
- Basement Waterproofing (active, $12K budget)
- HVAC Tune-Up (complete)

**Contractors:**
- Marcus Rivera — General Contractor ⭐⭐⭐⭐⭐
- Sarah Chen — Cabinetry & Millwork ⭐⭐⭐⭐
- Tony Salerno — Waterproofing ⭐⭐⭐⭐
- Derek Williams — HVAC ⭐⭐⭐⭐⭐
- Raj Patel — Electrical ⭐⭐⭐ (inactive)

**Interactions:** 8 entries including auto-email examples, calls, in-person visits, and texts.

**Calendar Events:** 6 upcoming events with different types (appointments, deadlines, follow-ups).

**Budget Items:** 7 line items across the projects showing the full quote → invoice → paid workflow.

---

## Tips

- **Log interactions fast** — The "+ Log Interaction" button in the top-right header is always accessible
- **From any project or contractor** — Tap "+ Log Interaction" from within a project or contractor page to pre-fill the dropdowns
- **Calendar colors** — Blue = appointment, Red = deadline, Yellow = follow-up, Green = personal
- **Auto-email** — Interactions logged by the Gmail trigger show an "auto" badge in the timeline
- **Switching users** — Jeff and Alexandra can switch in the sidebar without logging out; interactions are tagged with who logged them

---

## Troubleshooting

**"Failed to load data"**: Check your `VITE_APPS_SCRIPT_URL` is correct and the Web App is deployed with "Anyone" access.

**Apps Script 401/403 errors**: Re-deploy the Web App. If you change the code, you must create a new deployment (not just save).

**Email trigger not running**: Make sure you ran `installEmailTrigger()` and granted Gmail permissions. Check Apps Script → Triggers to confirm it's listed.

**Data not syncing between devices**: You're in local mode — configure `VITE_APPS_SCRIPT_URL` to use Google Sheets as the shared backend.
