# AGENTS.md

Guidelines for contributors and AI coding agents working on **`saiva-vellalar-matrimony`** (தமிழ்நாடு சைவ வேளாளர் சங்கம் — திருமண மேலாண்மை, v1.1.0).

---

## 1. Project Overview & Non-Negotiable Constraints

- **Offline-first Windows desktop app** built with Electron 38, React 18, Material UI v5, SQLite (`better-sqlite3`), `sharp`, `jszip`, and bundled KeymanWeb Tamil typing.
- **No runtime internet dependencies**: Do not add Google Fonts `@import`s, external CDN scripts, remote API calls, or online-only icons/assets to the renderer. Use the local system Tamil font stack (`Nirmala UI`, `Noto Sans Tamil`, `Tamil Sangam MN`).
- **Backward-compatible in-place upgrades**:
  - Do **not** rename `name` or `productName` (`saiva-vellalar-matrimony`) in `package.json` — Windows installs resolve user data from `%APPDATA%\saiva-vellalar-matrimony\app_data\`.
  - Keep existing SQLite `Profiles` columns and JSON shapes (`Photos`, `Horoscope`) backward compatible so existing databases and older backup `.zip` files continue to load without manual migration.
- **Never commit user/local data**: Do **not** stage or commit anything under `src/app_data/` (`matrimony.db`, `backups/`, `backup_before_restore/`, `images/`).

---

## 2. Architecture & Dual Electron Entry Points

This repository has **two** Electron main-process entry points — changes to IPC handlers or startup logic must keep both in sync:

| Entry Point | Used By | Data Directory |
| --- | --- | --- |
| `public/electron.js` | `npm run dev` / `npm run dev:electron` | `<repo>/src/app_data/` |
| `src/main.js` | Electron Forge (`npm start`, `npm run package`, `npm run make`, packaged Windows app) | `app.getPath('userData')/app_data/` (dev Forge uses `<repo>/app_data/`) |

### Strict IPC Rules
1. Whenever adding, renaming, or changing an IPC channel, update **all three** files together:
   - `src/main/preload.js` (`contextBridge.exposeInMainWorld('electronAPI', ...)`)
   - `public/electron.js` (`ipcMain.handle(...)`)
   - `src/main.js` (`ipcMain.handle(...)`)
2. **Always `await` async service methods** inside `ipcMain.handle(...)`. Returning an unawaited `Promise` inside `{ success: true, data }` triggers `Error: An object could not be cloned` in Electron IPC.
3. Return plain serializable objects (`{ success, data, error }`). Sanitize renderer payloads with `sanitizeProfileData` (`src/utils/dataSanitization.js`) before sending over IPC.

### Core Services (`src/main/services/`)
- `DatabaseService.js` (CommonJS): SQLite via `better-sqlite3` with JSON file fallback (`profiles.json`), CRUD, `searchProfiles` (supports `query` multi-field search and `natchathiram`), and Natchathiram legacy normalization.
- `ExportService.js` (CommonJS): `createBackup()`, `restoreBackup()`, `listBackups()`, `deleteBackup()` (plus `exportData()`/`importData()` aliases). Restoring snapshots existing data to `backup_before_restore/` first.
- `FileService.js` (CommonJS): Saves profile photos under `images/` with optional `sharp` compression (gracefully falls back to saving the raw image if `sharp` fails).

---

## 3. UI, Theme & Navigation Conventions

- **Theme**: Import `NAVY_TEAL` tokens and `appTheme` from `src/theme.js` (`#13293D` sidebar, `#1E40AF` primary, `#0D9488` teal accent, `#F5F7FA` canvas, `#FFFFFF` bordered cards).
- **Shell**: All pages render inside `src/components/AppLayout.js` (persistent `248px` sidebar on `md+`, slide-out drawer on narrow viewports).
- **Navigation State (`src/App.js`)**:
  - Preserve `profileReturnPage` across `view` ↔ `edit` transitions so `Search → View → Edit → Save → Back` always returns to Search (never loops back into `EditProfile` with `profile = null`).
  - Keep `searchCriteria` lifted in `src/App.js` so filters survive navigating away to view/edit a profile. Reset filters only on explicit `அழி` or navigating back to `main`.
  - Pass `onDataChanged={loadProfileCount}` so the sidebar profile count badge stays accurate after add/edit/delete/status changes.
- **MUI Form Labels**: Do **not** include `*` manually in `TextField` or `InputLabel` label text when the `required` prop is set (MUI automatically appends `*`, otherwise users see `* *`).
- **Print Templates**: `ProfileView.js`, `YearlyReport.js`, and `AddressPrint.js` contain standalone HTML print templates inside `handlePrint()`. Preserve those print templates when updating screen UI layouts.
- **Defensive States**: Keep loading/error Back buttons in `ProfileView.js` and the `!profile` guard in `EditProfile.js` so users can never be stranded on a bare `Loading...` screen.

---

## 4. Offline Tamil Input & Horoscope Data Rules

- `public/index.html` initializes KeymanWeb in **manual attach mode** (`keyman.init({ attachType: 'manual' })`) with `Keyboard_vm_tamil_typewriter` (`public/js/vmtamil.js`).
- **Choosing the right input component**:
  - `src/components/TamilTextField.js`: Always-on Tamil typing (names, father/mother name, address, details).
  - `src/components/TranslatableTextField.js`: Toggleable **`தமிழ்` / `EN`** input with `Alt+T` shortcut (used in Search bars and optional bilingual fields). Supports `defaultTamil`, `hideHelperText`, and merges caller `InputProps`, `sx`, and `onKeyDown`.
  - Plain MUI `TextField` with `onFocus={(e) => disablePramukhIME(e.target)}`: Numeric, date (`dd/mm/yyyy`), salary, height, and phone fields.
- **Keyman attachment lifecycle**: Inside `TamilTextField` / `TranslatableTextField`, store `onChange` and toggle state in refs so Keyman attaches once on mount and inline parent callbacks never detach/re-attach Keyman on every keystroke. Also ensure external resets to `''` (like a Clear button) clear both `nativeInputRef.current.value` and React state.
- **Natchathiram consistency**:
  - The canonical 27-star list uses `கிருத்திகை`, `மிருகசீரிடம்`, and `அஸ்தம்`. Keep the list synced in `src/components/HoroscopeForm.js` and `src/components/SearchPage.js`.
  - Keep `NATCHATHIRAM_LEGACY_MAP` synced in **both**:
    - `src/utils/dataSanitization.js` (ESM, used by React renderer)
    - `src/main/services/DatabaseService.js` (CommonJS, used by Electron main process)
    Legacy values: `கார்த்திகை` → `கிருத்திகை`, `மிருகசீரிஷம்` → `மிருகசீரிடம்`, `அத்தம்` → `அஸ்தம்`.

---

## 5. Build, Run & Verification Commands

```bash
# Install dependencies (--legacy-peer-deps is required by react-transliterate@1.1.9 vs React 18)
npm install --legacy-peer-deps

# Rebuild native modules for Electron 38 (comma-separated list for @electron/rebuild v4)
npx electron-rebuild -f -w better-sqlite3,sharp

# Run locally (React dev server + Electron using public/electron.js)
BROWSER=none npm run dev          # macOS / Linux
# $env:BROWSER="none"; npm run dev  # Windows PowerShell

# Production React compile check (does not touch Electron native packaging)
CI=false npm run build

# Package Windows installer (must be run on Windows for native modules)
npm run make
```

### Known Gotchas
- **`npm run rebuild`** in `package.json` invokes `@electron/rebuild -f -w better-sqlite3 -w sharp`, which fails on `@electron/rebuild` v4 because the binary is `electron-rebuild` and `-w` requires a comma-separated list. Use `npx electron-rebuild -f -w better-sqlite3,sharp` instead.
- **`npm run build` outputs to `build/`**: Remove untracked generated files under `build/` (or restore tracked files with `git checkout -- build`) if you only ran it as a compile check.
- **Safe database testing**: Always copy `src/app_data/matrimony.db` into an isolated temporary folder before running automated UI tests or destructive backup/delete checks so real local data is never altered.
- **Version bumps**: When releasing an upgrade, update `"version"` in **both** `package.json` and `package-lock.json` (top-level and `packages[""]`) so Windows Squirrel recognizes the new build as an upgrade.
- **Testing KeymanWeb in headless/hidden Electron windows**: Calling `input.focus()` on an unfocused/hidden window may not fire DOM `focus` events unless you also dispatch `new FocusEvent('focus')` (or show/focus the window).

---

## 6. Verification Checklist for Changes

Before opening a PR, verify:
1. `CI=false npm run build` compiles cleanly with zero errors.
2. Core flows tested in Electron (against a **temp copy** of `matrimony.db`) with **0 console errors**:
   - Dashboard KPIs, quick search (`தமிழ்` / `EN` toggle), and recent profiles list.
   - Search Table & Cards views, gender/status/advanced filters, Tamil text search, Clear (`அழி`), and Quick Preview drawer.
   - `Search → View → Edit → Save → Back` returns to Search with filters preserved.
   - New Record & Edit Profile 4-step steppers and interactive South Indian 4×4 horoscope chart.
   - Yearly Report and Address Print screens render cleanly.
   - Backup & Restore lists backups, creates a `.zip` backup, and deletes it without IPC cloning errors.
3. `git status --short` shows **no** staged/modified `src/app_data/` or accidental `build/` files.

---

## 7. Git & PR Hygiene

- Branch off `main` for features and fixes (e.g., `fix/...`, `feat/...`, `ui-redesign-...`).
- Keep commits focused and stage source/config files explicitly rather than running `git add .` or `git add -A` (to avoid accidentally committing `src/app_data/` or temporary build output).
- Update `README.md` and this `AGENTS.md` when adding new IPC channels, scripts, storage paths, or architectural conventions.
