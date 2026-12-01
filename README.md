# Meridian

One patient app for every part of healthcare. Hospitals, clinics, urgent care, specialists, behavioral health, physical therapy, dental, eye care, pharmacies, labs and home health each get their own storefront inside Meridian, and the facility type decides which parts of the app their patients see.

Built with Expo (React Native), so a single codebase runs on iPhone, Android and the web.

**Status:** first build. It runs on sample data saved on the device. There is no sign-in and no backend, and it sends nothing. Do not put real patient information in it.

## Run it

```
npm install
npx expo start
```

- **On a phone:** install Expo Go (App Store or Google Play), then scan the QR code the command prints. Expo Go must support Expo SDK 58.
- **In a browser:** press `w` in the terminal, or run `npm run web`.

iOS builds cannot be made on Windows directly. Expo Go covers day-to-day testing; store builds go through EAS (see "Before a store release").

## How the facility model works

`src/data/facilities.ts` is the centre of the app.

- A **facility type** lists its modules (three at most, so the tab bar fits a phone), what each module is called, what a booking is called, whether it's walk-in, the reasons a patient can pick when booking, and the picker heading it sits under.
- A **facility** (a storefront) has a name, a type and a brand color.
- The tab bar, the Home screen and every label read from that config.

| Group | Type | Modules | Notes |
| --- | --- | --- | --- |
| Medical care | Clinic | Appointments, Medications, Refills | |
| | Hospital | Follow-ups, Results, Discharge plan | Discharge plan is the care plan module renamed |
| | Urgent care | Visits, After your visit | Walk-in: "Save my spot" instead of appointment requests |
| | Specialty clinic | Appointments, Results, Forms | |
| Therapy & wellbeing | Behavioral health | Sessions, Between sessions, Forms | Care plan as practice between sessions, plus a mood check-in |
| | Physical therapy | Sessions, Exercises, Forms | Care plan as the home exercise program |
| Dental & vision | Dental practice | Appointments, Aftercare | Aftercare is the medications module renamed |
| | Eye care | Appointments, Exam results, Forms | |
| Pharmacy, labs & home care | Pharmacy | Medications, Refills, Delivery | |
| | Lab & imaging | Appointments, Results, Prep & forms | Prep instructions (fasting) show on Home until acknowledged |
| | Home health | Visits, Medications, Care plan | |

The Meridian demo on aycit.org (`MERIDIAN_FIELDS` in `site/site.js`) mirrors this table. Change both together.

**To add a facility type:** add one entry to `FACILITY_TYPES` and a demo account to `seedFor()` in `src/data/seed.ts`. No screen changes are needed unless the type needs a module that does not exist yet.

**To add a module:** add its id to `ModuleId` and `MODULE_LABELS`, create `src/app/(tabs)/<id>.tsx`, give it an icon in `MODULE_ICONS` in `src/app/(tabs)/_layout.tsx` (the typecheck fails until you do), and add its card to Home.

## What is built

| Screen | File | What it does |
| --- | --- | --- |
| Choose your provider | `src/app/index.tsx` | Picks a storefront and loads that type's demo account |
| Home | `src/app/(tabs)/home.tsx` | Cards for each module the facility offers |
| Medications | `src/app/(tabs)/medications.tsx` | Mark doses taken, report a missed dose with a reason, barriers check-in |
| Refills | `src/app/(tabs)/refills.tsx` | Supply left, refills left, last fill, reminders, refill requests and their status |
| Appointments / Visits / Sessions | `src/app/(tabs)/appointments.tsx` | Request an appointment, or save a spot at urgent care |
| Delivery | `src/app/(tabs)/delivery.tsx` | Delivery tracking |
| Results | `src/app/(tabs)/results.tsx` | Released lab, imaging and exam results with a plain-language summary; opening one marks it seen |
| Care plan | `src/app/(tabs)/careplan.tsx` | Daily tasks from the care team to check off, and a one-tap how-are-you check-in |
| Forms | `src/app/(tabs)/forms.tsx` | Prep instructions to acknowledge and pre-visit forms to fill in |
| Account | `src/app/(tabs)/account.tsx` | Switch provider, reset the demo |

State lives in one reducer (`src/state/store.tsx`) and is saved with AsyncStorage. Each reducer action is shaped like the API call that will replace it.

## Checks

```
npm run typecheck          TypeScript
npx expo-doctor            project health
npx expo export --platform ios
npx expo export --platform android
npm run export:web         web build into dist/
```

`deliverables/prototypes/capture.mjs` (one folder up) clicks through the web build for every facility type and fails on any page error.

## Web preview

`app.json` sets `experiments.baseUrl` to `/prototypes/meridian`, because the web build is hosted at `aycit.org/prototypes/meridian/`. Change or remove it to host the build somewhere else. It does not affect the phone apps.

## Icons

`assets/brand/mark.html` is the Meridian mark. `node scripts/make-icons.mjs` renders it to the app icon, Android adaptive icon, splash image and favicon.

## Before a store release

- **Backend and sign-in.** Patient data must come from each facility's system through an API, behind real authentication.
- **HIPAA.** Signed agreements with each facility, secure storage, audit logs and a privacy policy before any real patient uses it.
- **Reminders.** Dose and refill reminders need notifications (`expo-notifications`) and a development build; Expo Go cannot fully test them.
- **Apple.** The developer licence agreement must be accepted and the annual fee paid on the AYC IT Healthcare account.
- **Google.** A Google Play developer account.
- **App identifiers.** `org.aycit.meridian` is set for both platforms in `app.json`. Confirm it before the first submission; it cannot be changed afterwards.
- **Builds.** `npm install -g eas-cli`, then `eas build` for each platform.
- **Dark mode.** The app is light-only for now (`userInterfaceStyle` in `app.json`).
