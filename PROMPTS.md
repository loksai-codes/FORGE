# PROMPTS.md — Build FORGE with Claude Code

Paste these prompts into Claude Code **one at a time, in order**. Test each phase on your phone (Expo Go) before moving on. If something breaks, paste the error and say "fix this".

---

## Phase 0 — Setup (you do this, no AI)

```bash
git clone https://github.com/loksai-codes/FORGE.git
cd FORGE
# copy AGENTS.md, ARCHITECTURE.md, UI.md, PROMPTS.md into this folder
echo "@AGENTS.md" > CLAUDE.md
git add . && git commit -m "docs: project spec" && git push
claude
```

Install on your laptop: Node.js LTS, Git, Claude Code. On your phone: **Expo Go** (Play Store).

---

## Phase 1 — Project scaffold

```
Read AGENTS.md, ARCHITECTURE.md and UI.md fully.
Create the Expo app in this repo folder (TypeScript, expo-router with tabs), following the repo layout in AGENTS.md.
Install: async-storage, zustand, netinfo, expo-notifications, expo-haptics, react-native-svg, expo-font, @expo-google-fonts/instrument-serif, @expo-google-fonts/inter, jest + jest-expo.
Create src/theme (colors from UI.md as tokens, fonts, spacing), src/types.ts from ARCHITECTURE.md, .env.example, .gitignore (include .env), eas.json with a "preview" profile that builds an APK.
Add the 5 tabs with placeholder screens using the theme. Load fonts before rendering.
Run npx tsc --noEmit and fix errors. Then tell me how to open it in Expo Go.
```

## Phase 2 — Logic + local storage

```
Build src/lib (dates for Asia/Kolkata, dayNumber, START_DATE logic, score, per-goal current and best streak, monthly consistency, money stats, weight stats) exactly as in ARCHITECTURE.md section 6.
Build src/storage (AsyncStorage keys from ARCHITECTURE.md section 2) and the zustand store (load on start, saveDay, getDay, settings).
Write jest tests for src/lib: date keys near midnight IST, streak starting from yesterday if today is empty, missing day breaks streak, best streak, month consistency. Run tests until all pass.
```

## Phase 3 — Today screen

```
Build the Today screen exactly as UI.md section 6.2: greeting, "Day N of 2027", progress ring with react-native-svg, 6 goal cards with the exact titles/subtitles from UI.md section 4, done/not-done styles with flip animation and haptics, money and weight quick-entry, collapsible note, sticky Save/Update button, edit last 7 days.
Save goes through the store (local only for now). Respect the banned-words rule.
```

## Phase 4 — Google Sheet backend

```
Write apps-script/Code.gs implementing ARCHITECTURE.md sections 3 and 4: setup(), doGet (ping, all), doPost (upsert with updatedAt conflict check), token from Script Properties FORGE_TOKEN, LockService, JSON responses.
Spreadsheet ID: 1XMkHL1wEMCFZATe2xB0FYGmdy7rnewF0Ar38_LFIV8o (use SpreadsheetApp.openById).
Then give me step-by-step instructions to paste it, set the token, run setup(), deploy as a Web app, and put the URL + token in .env.
```

## Phase 5 — Sync

```
Build src/sync exactly as ARCHITECTURE.md section 5: queue in AsyncStorage, flushQueue with single-run lock, batching, exponential backoff, triggers (app start, foreground via AppState, NetInfo reconnect, manual), restore-from-sheet merge by updatedAt, auto-restore on first launch when local is empty.
Add the sync badge on Today and the offline toast from UI.md.
Test: save with airplane mode on, turn it off, confirm the row appears in the sheet. Edit the same day, confirm the same row updates (no duplicate).
```

## Phase 6 — Night check-in + reminder

```
Build /checkin as UI.md section 6.3 (8 swipe steps, custom keypad, final "Day locked in" screen). It saves through the same store + sync.
Add the daily local notification from ARCHITECTURE.md section 7 (default 21:30, tapping it opens /checkin). Ask for notification permission politely the first time.
```

## Phase 7 — Stats, Money, Weight

```
Build Stats (UI.md 6.4), Money (6.5) and Weight (6.6) screens using react-native-svg for the heatmap, bar chart and line chart. No chart libraries. Use only theme colours. Tap a heatmap cell to see that day's details.
```

## Phase 8 — Countdown + Settings

```
Build /countdown (UI.md 6.1) and route to it when today < 2027-01-01, unless EXPO_PUBLIC_DEV_IGNORE_START=true.
Build Settings (UI.md 6.7): test connection, sync now, last synced, pending count, restore from sheet, reminder time, starting/target weight, open Google Sheet, version.
```

## Phase 9 — Polish + APK

```
Add the app icon, adaptive icon and splash from UI.md section 8 (generate simple SVG-based PNGs). Set app name "FORGE" and package name com.loksai.forge in app.json.
Check every screen against UI.md, fix spacing and colours, and search the whole codebase for the banned words from AGENTS.md — remove any found.
Run tsc and tests. Then give me the exact commands to build the APK with EAS (free) and install it on my Android phone.
```

## Phase 10 — Final check

```
Act as a strict reviewer. Go through AGENTS.md "Definition of done" item by item and verify each one in the code. Check: offline save, no duplicate rows, newer-wins conflict, date keys in IST, no hard-coded hex outside theme, .env not committed. List anything failing and fix it.
```

---

## Handy follow-up prompts

- `The app crashes on start. Here is the error: <paste>. Find the cause and fix it.`
- `Data is not reaching the sheet. Add a debug log of the request and response in Settings → Test connection and help me find why.`
- `Make the Today screen match this Stitch screenshot: <attach image>.`
- `Commit and push the current working state with a good message.`
