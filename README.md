# Lax Performance Hub

A multi-athlete lacrosse development and training tracker built as a zero-build, client-side web application. Track position-specific workouts, athletic movement sessions, daily check-ins, warm-ups, and team-wide progress with local persistence and optional Google Sheets drill syncing.

---

## Features

- **Multi-Athlete Management**: Select a single athlete for solo focus or toggle multiple athletes side-by-side in **Split** or **Unified** layouts.
- **Position-Specific Training Plans**: Built-in 5-day templates for **Attack**, **Midfield**, **Defense**, and **Goalie**, plus 2-day and 4-day **Athletic Movement** tracks.
- **Team Overview Dashboard**: Compare completion rates, daily check-ins, and weekly progress across the roster.
- **Workout & Rest Timer**: Integrated countdown timer with Web Audio cues (`js/audio.js`).
- **Daily Warm-Up & Cool-Down Guide**: Configurable pre-workout and post-workout routines with built-in timers.
- **Daily Check-Ins**: Log knee/joint readiness, RPE, and session notes per athlete and training day.
- **Local Persistence, Archiving & Backup**: Automatic `localStorage` saving (`lax_performance_hub_v1`), weekly history archiving, and full JSON export/import (`js/storage.js`).
- **Drills Database Connector**: Sync drills from a Google Sheet (`All Drills`) with automatic fallback to the built-in drill library (`js/drillsDb.js`).

---

## Tech Stack

- **Frontend**: HTML5, Vanilla JavaScript, CSS3
- **Styling & Icons**: [Tailwind CSS](https://tailwindcss.com/) (CDN), [Font Awesome 6](https://fontawesome.com/), [Inter](https://fonts.google.com/specimen/Inter) font, custom SVG favicon (`favicon.svg`)
- **Storage**: Browser `localStorage` + JSON import/export
- **Optional Backend Sync**: Google Sheets + Google Apps Script (`apps-script/SyncDrills.gs`)

---

## Project Structure

```text
Lax_Development_App/
├── index.html                 # Main application shell and modals
├── favicon.svg                # Lacrosse stick SVG favicon
├── serve.ps1                  # Lightweight PowerShell local HTTP server
├── css/
│   └── styles.css             # Custom styles and print rules
├── js/
│   ├── app.js                 # UI rendering, state handlers, timers, and modals
│   ├── audio.js               # Timer sound effects
│   ├── data.js                # Athlete color tokens and workout plan templates
│   ├── drillsDb.js            # Google Sheets drills connector & built-in fallback
│   └── storage.js             # localStorage persistence, migration, archiving, and JSON backup
└── apps-script/
    └── SyncDrills.gs          # Two-way Google Sheets Apps Script sync (All Drills <-> Section sheets)
```

---

## Running Locally

### Option 1: Included PowerShell Server (Windows)

Run the bundled static server from the repository root:

```powershell
.\serve.ps1
```

Then open [http://127.0.0.1:8765/](http://127.0.0.1:8765/) in your browser. You can pass a custom port if needed:

```powershell
.\serve.ps1 -Port 3000
```

### Option 2: Any Static Server

Serve the repository root with any static HTTP server (e.g., VS Code Live Server, `npx serve`, or `python -m http.server`).

---

## Google Sheets Drills Sync (Optional)

The app can pull drills from a published/accessible Google Sheet (`All Drills` tab) via `js/drillsDb.js`.

To enable two-way syncing inside your Google Sheet between individual Block/Section tabs and the master `All Drills` tab:

1. Open your Google Sheet and go to **Extensions → Apps Script**.
2. Replace the contents of `Code.gs` with [`apps-script/SyncDrills.gs`](apps-script/SyncDrills.gs) and save.
3. Reload the Google Sheet. A **Lax Drills DB** menu will appear with a manual **Sync All Drills -> Section Sheets** action, and edits will sync automatically via `onEdit`.
