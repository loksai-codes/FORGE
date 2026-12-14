# UI.md — FORGE

Style: minimal, premium, editorial — like a modern landing page. Calm ivory space, bold serif headlines with an italic terracotta word, black cards for "done".

## 1. Colours (only these)

| Token | Hex | Use |
|---|---|---|
| `ivory` | `#F3EFE6` | App background, text on black cards |
| `black` | `#292929` | Main text, completed cards, tab bar, keypad |
| `terracotta` | `#E78260` | Primary buttons, streak flames, progress ring, highlights, italic accent words |

Derived (opacity only — no new hues):
- `ivoryDeep` = black at 6% over ivory → input fields, empty heatmap cells
- `muted` = black at 55% → subtitles, labels
- `line` = black at 12% → dividers, borders
- `terracottaSoft` = terracotta at 15–60% → heatmap levels, chart fill

No green, red or blue anywhere. Up/down changes use arrows + black/terracotta, not colours.

## 2. Typography

| Role | Font | Size |
|---|---|---|
| Display (Day number, big numbers) | Instrument Serif | 44–64 |
| Heading | Instrument Serif | 28–32 |
| Accent word | Instrument Serif *Italic*, terracotta | same as heading |
| Body / labels | Inter Regular / Medium | 14–16 |
| Small caps labels | Inter Medium, uppercase, letter-spacing 1.2 | 11–12 |

## 3. Shape & spacing

- Card radius 20, button radius 999 (pill), screen padding 20, gap 12.
- Shadows very soft (`opacity 0.06`, blur 16). Completed cards have no shadow.
- Touch targets ≥ 48 px. Haptic tick (`expo-haptics`) on every toggle.

## 4. Copy (exact text)

Goal cards — title / subtitle:

| Key | Title | Subtitle |
|---|---|---|
| amazon | Get into Amazon | Prep done today |
| leanBody | 65 kg Lean Body | On track today |
| accent | American Accent | Practice done |
| noDelivery | No Food Delivery | Zero orders today |
| noJunk | No Junk Food | Clean eating today |
| noFap | NoFap | Stayed strong today |

**Banned words anywhere in the UI:** strength training, gym, workout, lifting, reps, DSA, data structures, algorithms, LeetCode, system design.

Sync badge texts: "Synced" · "Saved on phone" · "Not synced — tap to retry".

## 5. Navigation

Bottom tab bar (black background, ivory icons, terracotta active dot):
**Today · Stats · Money · Weight · Settings**

Extra screens: `/countdown` (before Jan 1, 2027) and `/checkin` (full-screen night flow, opened from the Today screen or the reminder notification).

## 6. Screens

### 6.1 Countdown (before 2027-01-01)
- Ivory background, centred.
- Small caps: "STARTS 1 JANUARY 2027".
- Serif heading: "The new *you* starts in".
- Big countdown `17d : 04h : 22m`, terracotta colons, ticks every minute.
- The 6 goals as small black pills.
- Terracotta button: "Set starting weight" → number input, saved to settings.

### 6.2 Today (home)
- Header: "Good evening" (morning/afternoon/evening by time) + date in muted text. Sync badge top-right.
- Big serif: "*Day 14* of 2027" ("Day 14" terracotta italic).
- Progress ring (react-native-svg), terracotta stroke on `line` track, centre text "5/6" + "goals done".
- 6 goal cards in a vertical list: icon left, title + subtitle, round check on right.
  - Not done: ivory card, black text, outlined check.
  - Done: black card, ivory text, terracotta filled check. Animate the flip (200 ms).
  - NoFap card also shows "🔥 14" streak chip.
- Two quick-entry cards side by side: "Money spent today ₹ ___" and "Weight today ___ kg" (numeric keyboard).
- Optional note field, collapsed by default ("+ Add note").
- Sticky bottom pill button, terracotta: "Save Today". After save → text changes to "Day locked in ✓" for 2 s.
- If today is already saved, fields are prefilled and the button reads "Update Today".
- Small link: "Edit a past day" → date chips for the last 7 days.

### 6.3 Night check-in (`/checkin`)
- One question per screen, horizontal swipe, progress dots at top (step x of 8).
- Questions: "Did you prep for Amazon today?", "Were you on track for 65 kg lean today?", "Did you practise your American accent?", "Did you avoid ordering food online?", "Did you avoid junk food?", "Did you stay on NoFap today?", "How much did you spend today?", "What's your weight today?"
- Yes/No screens: two large pills — positive answer terracotta filled, other outlined black. For "avoid" questions the positive answer is "Yes ✓".
- Number screens: huge serif number display with ₹ or kg, custom black keypad with ivory keys, "Skip" link.
- Final screen: "Day *locked* in." large serif, terracotta flame, today's score and best streak. Button "Done".

### 6.4 Stats
- Heading "Your *Streaks*".
- Year heatmap (GitHub style, 53 columns × 7 rows) for 2027: cell colour by score — 0 = ivoryDeep, 1–2 = terracotta 25%, 3–4 = 50%, 5 = 75%, 6 = 100%. Tap a cell → small sheet with that day's details.
- Horizontal scroll of black streak cards: goal name, current streak in big terracotta serif, "Best 21" in muted ivory.
- "This month" — 6 thin horizontal bars with percent.
- Small summary row: Perfect days · Total days logged · Current day.

### 6.5 Money
- Heading "*Spending*".
- Black hero card: "This month" small caps, "₹8,450" big ivory serif, terracotta mini bar chart (daily, current month).
- Three ivory stat cards: Today · Daily average · Highest day.
- Banner (terracotta 15% background): "₹0 on food delivery — 23 day streak 🔥" (from the noDelivery streak).
- List of days (newest first): date, amount, note. Month switcher (‹ December 2027 ›).

### 6.6 Weight
- Big serif current weight "71.4 kg"; small caps "GOAL 65 KG LEAN"; terracotta pill "6.4 kg to go".
- Line chart: terracotta line, 7-day average as thicker line, dashed black line at 65 kg. Chips: Week / Month / Year.
- Change vs last week with ↓ / ↑ arrow (black for down, terracotta for up).
- List of recent entries. Floating terracotta "+" button opens a weight input.

### 6.7 Settings
- Sheet connection: status, "Test connection", "Sync now", "Last synced 2 min ago", pending count.
- "Restore from Sheet".
- Reminder time picker (default 21:30), on/off.
- Starting weight, target weight (65, editable).
- "Open Google Sheet" (opens the sheet URL in the browser).
- App version.

## 7. Empty & error states
- No data yet: serif line "Day one is *waiting*." + button to check in.
- Offline: small black toast "Offline — saved on phone. Will sync later."
- Sync failed 3+ times: terracotta-outlined banner on Today with "Retry".

## 8. App icon & splash
- Icon: Electric Black square, a serif "F" in Warm Ivory with a small terracotta flame dot. Adaptive icon background `#292929`.
- Splash: ivory background, "FORGE" serif wordmark in black, tagline "Built daily." in terracotta italic.
