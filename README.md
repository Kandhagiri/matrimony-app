# தமிழ்நாடு சைவ வேளாளர் சங்கம் — திருமண மேலாண்மை

Offline-first **Windows desktop application** built with **Electron**, **React**, and **SQLite** for managing matrimony profiles, South Indian horoscope charts, printable yearly reports, address labels, and ZIP backups.

- **Package name:** `saiva-vellalar-matrimony`
- **Current version:** `1.1.0`
- **Primary target:** Offline Windows machines (also runs locally on macOS for development)
- **License:** MIT

---

## Features

- **Navy & Teal Desktop Shell (`AppLayout`)**: Persistent dark navy sidebar (`#13293D`) with teal accent CTA (`#0D9488`), live profile count badge, offline SQLite indicator, and responsive drawer layout on narrower windows.
- **Dashboard (`முகப்பு`)**: Global quick search with Tamil input, live KPI cards (total profiles, active profiles, male/female ratio, married through service), recently added profiles list, and quick actions.
- **Search & Browse (`தேடல்`)**:
  - Offline **Tamil typing** defaulted on with a one-click **`தமிழ்` / `EN`** toggle and **`Alt+T`** shortcut.
  - Multi-field search across Profile ID, name, father's name, education, occupation, rasi, and natchathiram.
  - Gender and active/inactive status segmented filters, plus collapsible advanced filters (age range, salary range, natchathiram, education).
  - **Table View** and **Cards View** switcher, plus a **Quick Preview** slide-over drawer with compact horoscope chart.
  - Search filters and caller context persist across `Search → View → Edit → Save → Back`.
- **Profile Management**:
  - **4-step horizontal stepper** for adding and editing profiles (`அடிப்படை & குடும்பம்`, `கல்வி & தொழில்`, `ஜாதகம்`, `புகைப்படங்கள்`).
  - Executive 2-column profile view with breadcrumb navigation (`← தேடலுக்கு திரும்பு`), photo lightbox, print view, activate/deactivate status tracking (with reason & married-through-service flag), and delete confirmation.
  - Automatic photo compression via `sharp` (falls back safely to saving the original image if `sharp` is unavailable).
- **Horoscope Support (South Indian 4×4 Rasi Chart)**:
  - Interactive house editor for assigning grahas (`சூரியன்`–`கேது` and `லக்னம்`) with Rasi, Natchathiram, Patham, Disai, and Iruppu fields.
  - Automatic backward-compatible normalization of legacy Natchathiram spellings on read and save (`கார்த்திகை` → `கிருத்திகை`, `மிருகசீரிஷம்` → `மிருகசீரிடம்`, `அத்தம்` → `அஸ்தம்`).
- **Offline Tamil Input**: Bundled KeymanWeb (`public/js/release/keymanweb.js` + Tamil Typewriter `public/js/vmtamil.js`) with offline-safe system Tamil fonts (`Nirmala UI`, `Noto Sans Tamil`, `Tamil Sangam MN`). No internet connection is required at runtime.
- **Print Views**:
  - **Yearly Report (`வருடாந்திர பட்டியல்`)**: Gender filter, summary chips, and printable A4 report (6 profile cards + mini horoscope charts per page).
  - **Address Print (`முகவரி அச்சிடு`)**: Active-only toggle and A4 3×6 address sticker sheet preview & print.
- **Offline Backup & Restore (`காப்புப்பிரதி`)**: Exports the SQLite database, `images/`, and a `manifest.json` into timestamped `.zip` archives inside `app_data/backups/`. Restoring automatically creates a safety copy under `app_data/backup_before_restore/` first.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Desktop Runtime | Electron 38 (`^38.1.0`) |
| UI Framework | React 18 (`^18.2.0`), Material UI v5 (`@mui/material`, `@mui/icons-material`) |
| Local Database | SQLite via `better-sqlite3` (`^12.4.1`) with JSON file fallback (`profiles.json`) |
| Image Processing | `sharp` (`^0.34.4`) |
| Backup Archives | `jszip` (`^3.10.1`) |
| Packaging | Electron Forge (`^7.10.2`) + Webpack plugin + Squirrel maker (Windows) |
| Tamil Input | Bundled KeymanWeb & `vmtamil.js` |

---

## Prerequisites

- **Node.js 22 LTS** (recommended; includes `npm` 10+)
- **Native C/C++ build tools** (needed to rebuild `better-sqlite3` and `sharp` for Electron):
  - **Windows:** Visual Studio Build Tools (*Desktop development with C++*) and Python 3
  - **macOS:** Xcode Command Line Tools (`xcode-select --install`)

---

## Local Development Setup

```bash
# 1. Install dependencies (--legacy-peer-deps is required due to react-transliterate@1.1.9)
npm install --legacy-peer-deps

# 2. Rebuild native modules for Electron 38
npx electron-rebuild -f -w better-sqlite3,sharp

# 3. Start React dev server + Electron app
npm run dev
```

`npm run dev` starts the React development server at `http://localhost:3000` and launches Electron using `public/electron.js`.

> **Tip:** To avoid opening an extra browser tab alongside Electron:
> - **macOS/Linux:** `BROWSER=none npm run dev`
> - **Windows PowerShell:** `$env:BROWSER="none"; npm run dev`

### Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Run React dev server (`dev:react`) and Electron (`dev:electron`) concurrently |
| `npm run dev:react` | Start Create React App dev server on `http://localhost:3000` |
| `npm run dev:electron` | Launch Electron directly with `public/electron.js` |
| `npm run build` | Build production React bundle into `build/` |
| `npm start` | Run Electron Forge dev mode (`electron-forge start`) |
| `npm run package` | Package the app with Electron Forge into `out/` |
| `npm run make` | Build distributables / Windows Squirrel installer into `out/make/` |

---

## Building & Upgrading on Windows

Because `better-sqlite3` and `sharp` are native modules, run packaging commands **directly on Windows** when producing a Windows installer:

```bash
npm install --legacy-peer-deps
npx electron-rebuild -f -w better-sqlite3,sharp
npm run make
```

The Windows Squirrel installer is generated under `out/make/`.

### Safe Upgrade Notes

- Upgrading from `v1.0.0` to `v1.1.0` uses the **exact same database path and schema** — no manual database migration is required.
- Before installing an upgrade on a production Windows machine, copy `%APPDATA%\saiva-vellalar-matrimony\app_data\` to a safe location as a precaution.
- Existing records and older backup `.zip` files remain fully compatible (legacy Natchathiram spellings are normalized automatically on load).

---

## Data Storage Locations

All profile records, images, and backups are stored locally and offline:

| Mode | Path |
| --- | --- |
| **Packaged Windows App** | `%APPDATA%\saiva-vellalar-matrimony\app_data\` |
| **Development (`public/electron.js`)** | `<repo>/src/app_data/` |
| **Forge Dev (`src/main.js`)** | `<repo>/app_data/` |

Inside `app_data/`:
- `matrimony.db` — SQLite database (`Profiles` table; falls back to `profiles.json` if SQLite fails to load)
- `images/` — Compressed profile photos (`<ProfileID>_<imageId>.jpg`)
- `backups/` — Generated `.zip` backups (`backup-<timestamp>.zip`)
- `backup_before_restore/` — Automatic snapshot taken right before restoring a backup

---

## Project Structure

```text
matrimony-app/
├── public/
│   ├── electron.js               # Electron main entry used by `npm run dev`
│   ├── index.html                # HTML shell loading offline KeymanWeb scripts
│   └── js/                       # Bundled KeymanWeb, vmtamil.js, and PramukhIME assets
├── src/
│   ├── App.js                    # Root component, navigation & search state, layout wrapper
│   ├── theme.js                  # Navy & Teal MUI theme tokens & offline font stack
│   ├── main.js                   # Electron main entry used by Electron Forge / packaged builds
│   ├── main/
│   │   ├── preload.js            # Context-isolated IPC bridge (`window.electronAPI`)
│   │   └── services/
│   │       ├── DatabaseService.js # SQLite CRUD, search, and Natchathiram normalization
│   │       ├── ExportService.js   # ZIP backup creation, listing, deletion, and restore
│   │       └── FileService.js     # Photo persistence & optional sharp compression
│   ├── components/
│   │   ├── AppLayout.js          # Persistent Navy & Teal sidebar shell
│   │   ├── MainMenu.js           # Dashboard with KPIs, quick search & recent profiles
│   │   ├── SearchPage.js         # Table/Cards search, filters & Quick Preview drawer
│   │   ├── ProfileView.js        # Profile detail view, breadcrumb, print/status/delete
│   │   ├── NewRecordForm.js      # 4-step new profile wizard
│   │   ├── EditProfile.js        # 4-step profile editor
│   │   ├── HoroscopeForm.js      # Interactive 4×4 Rasi chart editor
│   │   ├── HoroscopeDisplay.js   # Read-only & compact 4×4 Rasi chart display
│   │   ├── YearlyReport.js       # Printable yearly directory report
│   │   ├── AddressPrint.js       # Printable A4 address sticker sheet
│   │   ├── BackupRestore.js      # Backup history, creation & restore UI
│   │   ├── TranslatableTextField.js # KeymanWeb Tamil/EN toggle input (Alt+T)
│   │   └── TamilTextField.js     # Always-on Tamil KeymanWeb input
│   └── utils/
│       ├── dataSanitization.js   # IPC data sanitization & Natchathiram normalization
│       └── dateUtils.js          # Date formatting and age calculation helpers
├── forge.config.js               # Electron Forge & Squirrel configuration
├── webpack.main.config.js        # Main process webpack config
└── webpack.renderer.config.js    # Renderer process webpack config
```

---

## Troubleshooting

- **`ERESOLVE` peer dependency error during `npm install`**:
  `react-transliterate@1.1.9` declares a React 16 peer dependency while this project uses React 18. Install with `npm install --legacy-peer-deps`.
- **`NODE_MODULE_VERSION` / `ERR_DLOPEN_FAILED` error for `better-sqlite3`**:
  Rebuild native modules for the installed Electron version:
  ```bash
  npx electron-rebuild -f -w better-sqlite3,sharp
  ```
  *(Note: the `npm run rebuild` script in `package.json` uses `@electron/rebuild -f -w better-sqlite3 -w sharp`, which may fail under `@electron/rebuild` v4; prefer the comma-separated `npx electron-rebuild -f -w better-sqlite3,sharp` command above.)*
- **Backup/Restore IPC errors on older builds**:
  Fixed in `v1.1.0` (`await` added to async backup IPC handlers in `public/electron.js`, and method names aligned across `src/main.js` and `ExportService.js`).
- **Keep local data out of Git**:
  Avoid committing changes under `src/app_data/` (`matrimony.db`, `backups/`, `images/`, `backup_before_restore/`).

---

## Contributing

1. Branch off `main` for features or fixes (e.g., `feat/...` or `fix/...`) and open a Pull Request.
2. Always test against a temporary copy of `matrimony.db`, and stage files explicitly so nothing under `src/app_data/` (or temporary `build/` output) is committed.
3. Before opening a PR, verify that `CI=false npm run build` compiles cleanly and test the affected flows in Electron with zero console errors.
4. See [AGENTS.md](./AGENTS.md) for architecture rules, dual-entry-point IPC guidelines (`public/electron.js`, `src/main.js`, `src/main/preload.js`), Tamil input conventions, Natchathiram sync rules, and the full verification checklist.
