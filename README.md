# FORGE

Personal Android discipline tracker. Challenge starts **1 January 2027** (Asia/Kolkata).
Data is saved on the phone first and synced to the Google Sheet "FORGE Data" through a free Apps Script web app.

Spec: [AGENTS.md](AGENTS.md) · [ARCHITECTURE.md](ARCHITECTURE.md) · [UI.md](UI.md) · [PROMPTS.md](PROMPTS.md)

---

## 1. Run on your phone (Expo Go)

```bash
npm install
cp .env.example .env      # fill in after step 2
npx expo start            # scan the QR code with Expo Go (same Wi-Fi)
npx expo start --tunnel   # use this if the phone cannot connect
```

Before 2027-01-01 the app shows the countdown. To use the full app earlier, set
`EXPO_PUBLIC_DEV_IGNORE_START=true` in `.env` and restart with `npx expo start -c`.

## 2. Connect the Google Sheet (one time, free)

1. Open the sheet → **Extensions → Apps Script**.
2. Delete the sample code and paste all of [`apps-script/Code.gs`](apps-script/Code.gs). Save.
3. **Project Settings (gear) → Script Properties → Add property**
   - Property: `FORGE_TOKEN`
   - Value: a long random secret, e.g. from `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`
4. Back in the editor, pick the function **`setup`** and click **Run**. Approve the permissions
   (Google shows "unverified app" because it is your own script: *Advanced → Go to … (unsafe)*).
   This creates the `DailyLog` tab with headers.
5. **Deploy → New deployment → type: Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Deploy, then copy the **Web app URL** (ends in `/exec`).
6. Put both values in `.env`:
   ```
   EXPO_PUBLIC_SHEET_URL=https://script.google.com/macros/s/XXXX/exec
   EXPO_PUBLIC_SHEET_TOKEN=<the same FORGE_TOKEN>
   ```
7. Restart Expo (`npx expo start -c`), open **Settings → Test connection**.

If you edit `Code.gs` later: **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**
(this keeps the same URL).

`.env` is git-ignored. If the token ever leaks, change `FORGE_TOKEN` in Script Properties, update `.env`, rebuild.

## 3. Build the APK (free EAS build)

```bash
npm install -g eas-cli
eas login                  # free Expo account
eas init                   # first time only: links the project
eas env:create --environment preview --name EXPO_PUBLIC_SHEET_URL --value "<url>" --visibility plaintext
eas env:create --environment preview --name EXPO_PUBLIC_SHEET_TOKEN --value "<token>" --visibility sensitive
eas build -p android --profile preview
```

EAS builds in the cloud, where your local `.env` is not uploaded (it is git-ignored), so the two
values must be stored as EAS environment variables as above. When the build finishes, open the link
on your phone, download the `.apk` and install it (allow "Install unknown apps" for your browser).

## 4. Checks

```bash
npx tsc --noEmit
npm test
```

## How sync works

- Save → written to AsyncStorage immediately (works in airplane mode) → date added to a queue.
- The queue is pushed on save, app start, app foreground, network reconnect and "Sync now".
  Failures retry with backoff (5 s, 30 s, 2 min, 10 min). Local data is never deleted.
- One row per date in the sheet; edits update the same row. The newer `updatedAt` always wins.
- **Settings → Restore from Sheet** (also automatic on first launch with empty storage) pulls all rows back.
