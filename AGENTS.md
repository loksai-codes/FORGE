# AGENTS.md — FORGE

Instructions for any AI coding agent (Claude Code, etc.) working in this repo.
Read this file fully before writing code. Also read `ARCHITECTURE.md` and `UI.md`.

> Claude Code reads `CLAUDE.md` automatically. Create `CLAUDE.md` with the single line `@AGENTS.md` so it loads this file.

---

## 1. What we are building

**FORGE** — a personal Android app for one user (the owner). A daily discipline tracker.
Challenge starts **January 1, 2027** (Asia/Kolkata time).

Every day the user logs:

| Key | Label shown in app | Type |
|---|---|---|
| `amazon` | Get into Amazon | yes / no |
| `leanBody` | 65 kg Lean Body | yes / no |
| `accent` | American Accent | yes / no |
| `noDelivery` | No Food Delivery | yes / no |
| `noJunk` | No Junk Food | yes / no |
| `noFap` | NoFap | yes / no |
| `money` | Money Spent | number, ₹ (INR), ≥ 0 |
| `weight` | Weight | number, kg, 1 decimal |
| `note` | Note | optional short text |

All data is saved on the phone first, then synced to the owner's Google Sheet:
`https://docs.google.com/spreadsheets/d/1XMkHL1wEMCFZATe2xB0FYGmdy7rnewF0Ar38_LFIV8o/edit`
(title "FORGE Data"). The sheet is the permanent backup.

## 2. Hard rules

1. **Zero cost.** Only free tools: Expo (free tier EAS build), Google Apps Script, Google Sheets. No paid APIs, no Firebase billing, no servers.
2. **Offline first.** Saving must never fail because of no internet. Save locally, queue the sync, retry later.
3. **Never lose data.** Never delete local entries because a sync failed. Never overwrite a newer entry with an older one (compare `updatedAt`).
4. **Copy rules — do NOT mention in any UI text, placeholder, sample data or icon label:**
   - strength training, gym, workout, lifting, reps
   - DSA, data structures, algorithms, LeetCode, system design
   Goal subtitles must stay neutral (see `UI.md`).
5. **Only three colours** (plus their opacity variants): `#F3EFE6` Warm Ivory, `#292929` Electric Black, `#E78260` Terracotta. No green/red/blue. Use the theme tokens in `src/theme`, never hard-coded hex in components.
6. **Secrets.** The Apps Script URL and token go in `.env` (`EXPO_PUBLIC_SHEET_URL`, `EXPO_PUBLIC_SHEET_TOKEN`). `.env` is in `.gitignore`. Commit `.env.example` only. Never commit the real token.
7. **Dates** are always local `YYYY-MM-DD` strings in Asia/Kolkata. Never use `toISOString()` for a date key (it shifts to UTC).
8. Keep it simple. One user, no login screen, no accounts, no analytics.

## 3. Tech stack (do not change without asking)

- Expo (latest stable SDK) + React Native + **TypeScript** (strict)
- `expo-router` for navigation (tabs)
- `@react-native-async-storage/async-storage` for local storage
- `zustand` for state
- `@react-native-community/netinfo` to detect connectivity
- `expo-notifications` for the daily local reminder
- `react-native-svg` for the progress ring, heatmap and charts (no heavy chart libs)
- `expo-font` with Instrument Serif + Inter (Google Fonts via `@expo-google-fonts/*`)
- Backend: Google Apps Script web app (`apps-script/Code.gs`)

## 4. Repo layout

```
FORGE/
├─ AGENTS.md  CLAUDE.md  ARCHITECTURE.md  UI.md  PROMPTS.md  README.md
├─ apps-script/
│  └─ Code.gs            # paste into Extensions → Apps Script
├─ app/                  # expo-router screens
│  ├─ _layout.tsx
│  ├─ countdown.tsx
│  ├─ checkin.tsx
│  └─ (tabs)/ index.tsx  stats.tsx  money.tsx  weight.tsx  settings.tsx
├─ src/
│  ├─ theme/             # colors, fonts, spacing
│  ├─ types.ts
│  ├─ storage/           # AsyncStorage read/write
│  ├─ sync/              # queue + Apps Script client
│  ├─ store/             # zustand store
│  ├─ lib/               # dates, streaks, stats
│  └─ components/
├─ .env.example
└─ app.json  eas.json  package.json
```

## 5. Working style

- Build in the phases listed in `PROMPTS.md`. Finish and test one phase before the next.
- After each phase: run `npx tsc --noEmit` and fix all errors.
- Write small unit tests (jest) for `src/lib` (dates, streaks, stats) — these are the logic most likely to break.
- Commit after each working phase with a clear message, e.g. `feat: today screen`.
- If a requirement is unclear, ask the owner instead of guessing.
- Do not add features not listed in these docs without asking.

## 6. Definition of done

- APK builds with `eas build -p android --profile preview`.
- Works with airplane mode on; syncs automatically when back online.
- Every saved day appears as one row in the Google Sheet (edits update the same row).
- Reinstalling the app and tapping "Restore from Sheet" brings back all history.
- Before 2027-01-01 the app shows the countdown screen.
