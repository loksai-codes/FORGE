# ARCHITECTURE.md — FORGE

## 1. Overview

```
┌──────────────────────────┐        HTTPS (JSON)        ┌─────────────────────────┐        ┌──────────────────┐
│  FORGE Android app (Expo)│  ───── POST upsert ─────▶  │ Google Apps Script       │ ─────▶ │ Google Sheet     │
│  - UI (expo-router)      │  ◀──── GET all rows ─────  │ web app (doPost / doGet) │ ◀───── │ "FORGE Data"     │
│  - zustand store         │                            │ token check, upsert      │        │ tab: DailyLog    │
│  - AsyncStorage (truth)  │                            └─────────────────────────┘        └──────────────────┘
│  - Sync queue + NetInfo  │
└──────────────────────────┘
```

- **Phone (AsyncStorage)** = working copy. The app reads only from local storage, so it is instant and works offline.
- **Google Sheet** = permanent backup and restore source.
- **Apps Script** = free mini-backend between them. Cost: ₹0.

## 2. Data model

```ts
// src/types.ts
export type GoalKey = 'amazon' | 'leanBody' | 'accent' | 'noDelivery' | 'noJunk' | 'noFap';

export interface DayEntry {
  date: string;            // 'YYYY-MM-DD' in Asia/Kolkata — primary key
  goals: Record<GoalKey, boolean>;
  money: number | null;    // INR, >= 0
  weight: number | null;   // kg, 1 decimal, 30–200
  note: string;            // optional, max 200 chars
  updatedAt: number;       // epoch ms, set on every local save
  synced: boolean;         // false until the sheet confirms
}
```

Goal order is fixed everywhere: `amazon, leanBody, accent, noDelivery, noJunk, noFap`.

### Local storage keys

| Key | Value |
|---|---|
| `forge:entries` | `Record<date, DayEntry>` |
| `forge:queue` | `string[]` — dates waiting to sync (deduplicated) |
| `forge:settings` | `{ reminderTime: '21:30', startWeight?: number, targetWeight: 65 }` |
| `forge:lastSyncAt` | epoch ms |

## 3. Google Sheet

Spreadsheet ID: `1XMkHL1wEMCFZATe2xB0FYGmdy7rnewF0Ar38_LFIV8o`

Tab **`DailyLog`** (the setup function renames `Sheet1` to this and writes the header). One row per date.

| Col | Header | Value |
|---|---|---|
| A | Date | `2027-01-01` (stored as plain text, not a Sheets date) |
| B | Amazon | TRUE / FALSE |
| C | Lean Body | TRUE / FALSE |
| D | Accent | TRUE / FALSE |
| E | No Delivery | TRUE / FALSE |
| F | No Junk | TRUE / FALSE |
| G | NoFap | TRUE / FALSE |
| H | Score | number 0–6 |
| I | Money (INR) | number or blank |
| J | Weight (kg) | number or blank |
| K | Note | text |
| L | Updated At | epoch ms (used for conflict resolution) |

Freeze row 1. Format column A as plain text (`@`) so Google does not convert it.

## 4. Apps Script API (`apps-script/Code.gs`)

Deployed as **Web app** → Execute as: *Me* → Who has access: *Anyone*.
("Anyone" is needed because the app is not signed in to Google. Every request must carry the secret token, so others cannot read or write.)

Token is stored in **Project Settings → Script Properties → `FORGE_TOKEN`**, never in code.

### `POST {SHEET_URL}`
Body (send as `Content-Type: text/plain` to avoid preflight issues; body is a JSON string):
```json
{ "token": "...", "action": "upsert", "entries": [ DayEntry, ... ] }
```
Server logic, for each entry:
1. Find the row where column A == `entry.date`.
2. If found and the sheet's `Updated At` > `entry.updatedAt` → skip (sheet is newer).
3. Else update that row, or append a new row if not found.
4. Use `LockService.getScriptLock()` around writes.

Response: `{ "ok": true, "saved": ["2027-01-01", ...], "skipped": [...] }`
Error: `{ "ok": false, "error": "unauthorized" | "bad_request" | "..." }`

### `GET {SHEET_URL}?token=...&action=all`
Response: `{ "ok": true, "entries": [ DayEntry without 'synced' ] }`

### `GET {SHEET_URL}?token=...&action=ping`
Response: `{ "ok": true, "time": <epoch ms> }` — used by Settings → "Test connection".

### `setup()` (run once manually from the editor)
Creates/renames the `DailyLog` tab, writes headers, freezes row 1, sets column A to text.

Note: Apps Script answers with a 302 redirect; `fetch` follows it automatically. Always parse the final body as JSON and check `ok`.

## 5. Sync flow

```
User taps Save
   │
   ▼
write entry to AsyncStorage (synced=false, updatedAt=now)
   │
   ▼
add date to forge:queue ──▶ UI shows "Saved on phone" instantly
   │
   ▼
flushQueue()  (also runs on: app start, app foreground, NetInfo back online, manual "Sync now")
   │  if offline → stop, try later
   ▼
POST upsert with all queued entries (batch, max 50)
   │
   ├─ ok   → mark saved dates synced=true, remove from queue, set lastSyncAt
   └─ fail → keep in queue, exponential backoff (5s, 30s, 2m, 10m), show "Not synced" badge
```

Only one `flushQueue` may run at a time (in-memory lock flag).

### Restore ("Restore from Sheet" in Settings)
1. GET `action=all`.
2. For each remote entry: keep whichever of local/remote has the larger `updatedAt`.
3. Push any local-newer entries back via the queue.

Also run restore automatically on first launch if local storage is empty and the URL is configured.

## 6. Business logic (`src/lib`)

- **Dates:** `todayKey()` returns local `YYYY-MM-DD` for Asia/Kolkata. `dayNumber(date)` = days since 2027-01-01 + 1.
- **Challenge start:** `START_DATE = '2027-01-01'`. If `todayKey() < START_DATE` → route to `/countdown`. A hidden dev flag `EXPO_PUBLIC_DEV_IGNORE_START=true` allows testing before the start.
- **Editable days:** today and the previous 7 days (to fix a forgotten entry). Older days are read-only.
- **Score:** number of the 6 goals that are true (0–6). "Perfect day" = 6/6.
- **Streak per goal:** count consecutive days with `true`, going backwards from today. If today has no entry yet, start counting from yesterday (so the streak does not look broken in the morning). A missing day breaks the streak.
- **Best streak:** longest run of `true` in history.
- **Monthly consistency:** `daysTrue / daysElapsedInMonth` (since start date).
- **Money:** today, this month total, daily average (over logged days), highest day.
- **Weight:** latest, change vs 7 days ago, distance to 65 kg, 7-day moving average for the chart.

## 7. Notifications

`expo-notifications` local daily reminder at 21:30 (editable in Settings): "Lock in Day N. Check in now." No push server needed.

## 8. Build & deploy (all free)

1. `apps-script/Code.gs` → paste into the sheet's Apps Script editor, set `FORGE_TOKEN`, run `setup()`, deploy as Web app, copy the `/exec` URL.
2. `.env` → `EXPO_PUBLIC_SHEET_URL=<exec url>`, `EXPO_PUBLIC_SHEET_TOKEN=<token>`.
3. Dev: `npx expo start` + Expo Go on the phone.
4. APK: `eas build -p android --profile preview` (`eas.json` preview profile uses `"android": { "buildType": "apk" }`). Download and install.

Note: `EXPO_PUBLIC_*` values are bundled into the APK. That is acceptable for a private, single-user app that is never published. If the token ever leaks, change `FORGE_TOKEN` in Script Properties and rebuild.
