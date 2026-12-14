# FORGE

Personal Android discipline tracker. Challenge starts 1 January 2027 (Asia/Kolkata).

Spec: [AGENTS.md](AGENTS.md) · [ARCHITECTURE.md](ARCHITECTURE.md) · [UI.md](UI.md) · build phases in [PROMPTS.md](PROMPTS.md).

## Run

```bash
npm install
cp .env.example .env   # fill in later (Phase 4)
npx expo start         # scan the QR code with Expo Go on Android
```

## Checks

```bash
npx tsc --noEmit
npm test
```

## APK

```bash
eas build -p android --profile preview
```
