# SigapWire

**Tri-Platform Hybrid AI Crisis Clarity & Rumor Verification Engine powered by Firebase AI Logic (Zero Custom Backend).**

[License: MIT](https://www.google.com/search?q=./LICENSE)
[](https://sigapwire-hybrid-ai.web.app)
[](#)

- **Live Web App (Free Judge Access, No Login Required):** https://sigapwire-hybrid-ai.web.app
- **Public Repository:** https://github.com/rafifernandaa/sigapwire
- **Open-Source License:** MIT License — see [LICENSE](https://www.google.com/search?q=./LICENSE) (visible in the repository **About** sidebar)
- **Event:** Built from scratch for **https://www.google.com/search?q=%23BuildHybridAI 2026** (Nov 11 – Nov 30, 2026) using **Google Antigravity** and official **Firebase Agent Skills**

> **Disclaimer:** SigapWire is an independent open-source project built for the **https://www.google.com/search?q=%23BuildHybridAI 2026** hackathon. Bundled disaster scenarios are synthetic drills (`SYNTHETIC DRILL`) and do not represent official agency statements. No production API keys, live secrets, or real personal data are stored in this repository.



---

## Value Proposition & Problem Statement

In the first 60 minutes of an earthquake, flash flood, or volcanic crisis, emergency teams and citizens face two compounding failures: raw field updates arrive as messy Bahasa Indonesia/English chats packed with victim phone numbers and street addresses, while unverified viral rumors spread panic faster than responders can issue clear guidance.

Disaster communication breaks under both single-tier AI approaches:

- **Why cloud-only AI fails:** Cell towers drop in impact zones, citizens and responders cannot upload private WhatsApp chats or victim PII to external servers, and high-frequency field triage quickly exhausts cloud quota and latency budgets.
- **Why on-device-only AI fails:** Local models have tight context windows (4k–9k tokens) that cannot synthesize multi-report incident briefings, cannot verify breaking rumors against live public agency/news feeds, and cannot run locally on mid-range field Android phones without AICore Gemini Nano.

**SigapWire solves both with zero custom backend** by splitting responsibilities cleanly across three layers:

1. **On-Device AI owns privacy & offline triage** (`ONLY_ON_DEVICE` & `PREFER_ON_DEVICE`): strips victim PII locally, strips photo EXIF + computes local SHA-256 hashes, and runs structured triage offline with automatic Firestore local caching.
2. **Cloud Gemini owns grounding, synthesis & audio reach** (`ONLY_IN_CLOUD` & `PREFER_IN_CLOUD`): verifies scrubbed rumors via Google Search Grounding, merges multi-device field reports into 4 synchronized audience channels, translates into 7 local/visitor languages, and generates Gemini TTS Crisis Radio `.wav` broadcasts.
3. **Deterministic code owns safety & provenance**: enforces a synchronous Pre-Publish Safety Gate (Zero-PII Leak Guard, Rumor Safety Guard, Peak Severity Invariant, Gap Disclosure, Commander Sign-Off), numeric translation guards, and anti-forgery `SIGAP-D{n}-{HEX6}` SHA-256 provenance seals verified by a 32-scenario benchmark.

---

## Runtime Proof of Firebase AI Logic

Firebase AI Logic is imported and invoked directly at runtime across **Web (Chrome)**, **Android**, and **Apple (iOS 26+ & macOS 26+)**—not just referenced in documentation.

### Tri-Platform Runtime Matrix

| Platform | Runtime Entry Points | Exact SDK Imports & Runtime Calls | Hybrid Modes Exercised |
| :--- | :--- | :--- | :--- |
| **Web (Chrome)** | [web/src/lib/firebase.ts](https://www.google.com/search?q=./web/src/lib/firebase.ts)<br>[web/src/lib/hybridAi.ts](https://www.google.com/search?q=./web/src/lib/hybridAi.ts) | `import { getAI, GoogleAIBackend } from "firebase/ai"`<br>`import { getGenerativeModel, InferenceMode, ResponseModality, Schema } from "firebase/ai"`<br>`getAI(app, { backend: new GoogleAIBackend() })`<br>`getGenerativeModel(ai, { mode: InferenceMode.*, inCloudParams, onDeviceParams, tools: [{ googleSearch: {} }] })`<br>`getGenerativeModel(ai, { model: "gemini-3.8-flash-tts", generationConfig: { responseModalities: [ResponseModality.AUDIO], speechConfig } })` | `ONLY_ON_DEVICE` (privacy firewall, offline triage, Web Speech fallback)<br>`PREFER_ON_DEVICE` (field triage + Nano init)<br>`ONLY_IN_CLOUD` (Search Grounding rumor check, 4-audience synthesis, over-budget escalation)<br>`PREFER_IN_CLOUD` (streaming reader adaptation + 7-language translation)<br>`ResponseModality.AUDIO` (`prebuiltVoiceConfig` & `multiSpeakerVoiceConfig` Crisis Radio TTS) |
| **Android (Kotlin / Compose)** | [android/.../HybridAiEngine.kt](https://www.google.com/search?q=./android/app/src/main/kotlin/dev/sigapwire/android/data/HybridAiEngine.kt) | `import com.google.firebase.ai.InferenceMode`<br>`import com.google.firebase.ai.OnDeviceConfig`<br>`import com.google.firebase.ai.ondevice.FirebaseAIOnDevice`<br>`import com.google.firebase.ai.type.GenerativeBackend`<br>`import com.google.firebase.ai.type.Tool`<br>`FirebaseAIOnDevice.checkStatus()` / `.download()`<br>`Firebase.ai(backend = GenerativeBackend.googleAI()).generativeModel(...)` + `Tool.googleSearch()` | `ONLY_ON_DEVICE` (local privacy firewall)<br>`PREFER_ON_DEVICE` (multimodal text+photo triage with automatic cloud fallback on mid-range devices)<br>`ONLY_IN_CLOUD` (token-budget escalation + Google Search Grounding) |
| **Apple (iOS 26+ & macOS 26+)** | [apple/.../AppleHybridAiService.swift](https://www.google.com/search?q=./apple/SigapWireApple/Services/AppleHybridAiService.swift) | `import FirebaseAILogic`<br>`import FoundationModels`<br>`FirebaseAI.firebaseAI(backend: .googleAI())`<br>`FirebaseAI.SystemLanguageModel.default`<br>`ai.generativeModelSession(model: .hybridModel(primary: systemModel, secondary: cloudModel))`<br>`tools: [.googleSearch()]` | `SystemLanguageModel.default` on-device privacy & triage (Apple Silicon)<br>`.hybridModel(primary:secondary:)` triage & streaming briefing adaptation<br>Cloud Gemini + `.googleSearch()` rumor verification |

### Runtime Invocation Highlights

**Web (`web/src/lib/firebase.ts` & `web/src/lib/hybridAi.ts`)**
```ts
import { getAI, GoogleAIBackend, getGenerativeModel, InferenceMode, ResponseModality } from "firebase/ai";

const ai = getAI(app, { backend: new GoogleAIBackend() });

// Hybrid triage with on-device priority & automatic cloud fallback
const triageModel = getGenerativeModel(ai, {
  mode: InferenceMode.PREFER_ON_DEVICE,
  inCloudParams: { model: cloudFastModel, generationConfig: { responseMimeType: "application/json", responseSchema } },
  onDeviceParams: { createOptions: { temperature: 0.2 } },
});

// Grounded cloud rumor verification
const rumorModel = getGenerativeModel(ai, {
  mode: InferenceMode.ONLY_IN_CLOUD,
  inCloudParams: { model: cloudSynthesisModel, tools: [{ googleSearch: {} }] },
});

// Crisis Radio TTS audio generation
const ttsModel = getGenerativeModel(ai, {
  model: "gemini-3.8-flash-tts",
  generationConfig: { responseModalities: [ResponseModality.AUDIO], speechConfig },
});
```

**Android (`android/.../HybridAiEngine.kt`)**
```kotlin
import com.google.firebase.ai.InferenceMode
import com.google.firebase.ai.ondevice.FirebaseAIOnDevice
import com.google.firebase.ai.type.GenerativeBackend
import com.google.firebase.ai.type.Tool

val status = FirebaseAIOnDevice.checkStatus()
val model = Firebase.ai(backend = GenerativeBackend.googleAI()).generativeModel(
    modelName = cloudFastModel,
    tools = listOf(Tool.googleSearch())
)
```

**Apple (`apple/.../AppleHybridAiService.swift`)**
```swift
import FirebaseAILogic
import FoundationModels

let ai = FirebaseAI.firebaseAI(backend: .googleAI())
let session = ai.generativeModelSession(
    model: .hybridModel(primary: FirebaseAI.SystemLanguageModel.default, secondary: cloudModel)
)
```

### Shared Firebase Backend Stack

| Firebase Service | Runtime Integration |
| :--- | :--- |
| **Firebase App Check** | Web: `ReCaptchaEnterpriseProvider` (Google Cloud Fraud Defense) in production Hosting + localhost-only debug token guard ([web/src/lib/firebase.ts](https://www.google.com/search?q=./web/src/lib/firebase.ts)). Android: `DebugAppCheckProviderFactory` ([SigapWireApp.kt](https://www.google.com/search?q=./android/app/src/main/kotlin/dev/sigapwire/android/SigapWireApp.kt)). Apple: `AppCheckDebugProviderFactory` ([FirestoreSyncService.swift](https://www.google.com/search?q=./apple/SigapWireApple/Services/FirestoreSyncService.swift)). |
| **Cloud Firestore** | Persistent local offline cache (`persistentLocalCache` / `PersistentCacheSettings`), atomic `writeBatch` commits for dispatch publishing and Area Knowledge promotion, and real-time cross-platform sync across 5 schema-validated collections (`incidents`, `intakes`, `dispatches`, `verification_tasks`, `area_knowledge`) enforced by [firestore.rules](https://www.google.com/search?q=./firestore.rules). |
| **Firebase Authentication** | Silent Anonymous Auth (`signInAnonymously`) across Web, Android, and Apple for zero-friction responder/judge onboarding while Firestore rules enforce `request.auth != null` and owner UID immutability. |
| **Firebase Remote Config** | Runtime model ID flags (`cloud_model_fast`, `cloud_model_synthesis`, `cloud_model_deep`, `cloud_model_tts`, `cloud_model_tts_fallback`) across all three clients without redeploys. |
| **Firebase Hosting** | Serves the live production Web Command & Public Crisis Wire app at https://sigapwire-hybrid-ai.web.app ([firebase.json](https://www.google.com/search?q=./firebase.json)). |

---

## Hybrid AI Routing Architecture

| Stage | Firebase AI Logic Mode | Runtime Behavior |
| :--- | :--- | :--- |
| **1. Local Privacy Firewall** | `ONLY_ON_DEVICE` | Masks victim names, phone numbers, `@handles`, and street addresses locally, strips photo EXIF metadata, and computes local SHA-256 hashes before any cloud sync or verification, showing a live **Stayed Local vs. Cloud-Safe Output** diff. |
| **2. Rapid Field & Rumor Triage** | `PREFER_ON_DEVICE` | Extracts structured JSON (severity, hazard type, needs, verification gaps, panic signals) from messy Bahasa Indonesia/English text (and optional JPEG/PNG images on Web/Android) with bounded `[AK-N]` Area Knowledge injection, or escalates automatically to Cloud Gemini (`gemini-3.5-flash-lite`) when over token budget or unavailable on-device. |
| **3. Live Rumor Fact-Check** | `ONLY_IN_CLOUD` + `{ googleSearch: {} }` | Escalates only the locally sanitized claim to Cloud Gemini (`gemini-3.8-flash`) with Google Search Grounding (with automatic fallback to `gemini-3.5-flash-lite` on `429` quota or `500`/`503`/`504` transient spikes), enforcing an honest `UNVERIFIED_DEVELOPING` verdict when authoritative confirmation is absent. |
| **4. 4-Audience Broadcast Synthesis & Safety Gate** | `ONLY_IN_CLOUD` + Deterministic Gate | Merges synced cross-platform intakes (`WEB`, `ANDROID`, `APPLE`) + active `[AK-N]` facts into synchronized **Community Alerts (ID)**, **National Press Releases (ID)**, **Global SitReps (EN)**, and **Debunk Cards**, guarded by a synchronous **Deterministic Pre-Publish Safety Gate** (Zero-PII Leak Guard, Rumor Safety Guard, Peak Severity Invariant, Gap Disclosure + Commander Sign-Off) and `.md` SitRep export with receipt. |
| **5. Hyperlocal Translation, Streaming & Crisis Radio TTS** | `PREFER_IN_CLOUD` + `ResponseModality.AUDIO` | Translates Community Alerts across 7 languages (**Bahasa Indonesia**, **Basa Sunda**, **Basa Jawa**, **English**, **日本語**, **한국어**, **العربية**) with deterministic numeric preservation (`verifyTranslationNumericSafety`), streams reader adaptations, and generates single/2-voice loudspeaker audio via Gemini TTS (`gemini-3.8-flash-tts` / `gemini-3.8-flash-lite-tts` with `.wav` export and automatic on-device Web Speech API fallback offline). |

---

## Judge Quick-Test Guide (Live Web App, ~3 Minutes)

Open **https://sigapwire-hybrid-ai.web.app** in **Chrome Desktop** (no login needed; Silent Anonymous Auth starts automatically):

1. **Local Privacy Firewall + Hybrid Triage (`Command Desk`):**
   - Load a bundled **Synthetic Drill** scenario (contains mock phone numbers, `@handles`, and street names) and click **Sanitize & Triage**.
   - Inspect the live **Stayed Local vs. Cloud-Safe Output** diff (`ONLY_ON_DEVICE`), the `ON_DEVICE` vs. `IN_CLOUD` inference badge & latency, and the structured Bahasa Indonesia / English summary, urgent needs, and verification gaps.
   - Click **Request Field Check** on any verification gap, then click **Save to Incident Queue**.
2. **Offline Signal Loss & Reconnect Sync (`Offline Field Mode`):**
   - Click **`ONLINE`** in the top bar to switch to **`OFFLINE (DRILL)`** (disables Firestore network).
   - Run another triage strictly on-device (`ONLY_ON_DEVICE`) and save it to Firestore's local offline cache (`PENDING SYNC` pill increments).
   - Click **`OFFLINE (DRILL)`** again to restore signal and watch pending writes sync automatically (`SYNCED`) with one-click cloud upgrade/verification actions.
3. **Google Search Grounding Rumor Check (`Command Desk -> Verify Rumor`):**
   - Switch mode to **Verify Rumor**, load a rumor drill, triage locally, then click **Verify with Google Search (Cloud)** (`ONLY_IN_CLOUD` + `{ googleSearch: {} }`). Observe clickable grounding citations and the honest `UNVERIFIED_DEVELOPING` guardrail when authoritative confirmation is absent.
4. **4-Audience Broadcast + Deterministic Pre-Publish Safety Gate (`Broadcast Studio`):**
   - Select synced intakes and click **Synthesize in Cloud** (generates Community Action Alert ID, National Press Release ID, Global Humanitarian SitRep EN, and Rumor Debunk Card).
   - Click **`Test Safety Gate (Drill)`** to inject synthetic PII, unsafe all-clear claims, and a peak-severity downgrade; verify **Publish** locks (`PUBLISH BLOCKED`), click the one-click deterministic repair buttons, toggle **Commander Release Sign-Off**, download the SitRep + verification receipt (**Export Markdown (.md)**), and click **Publish to Public Crisis Wire**.
5. **Closed-Loop Field Verification, `[AK-1]` Area Knowledge, Live Scorecard & 32-Scenario Benchmark (`Ops Memory & Audit`):**
   - Inspect the **Hybrid Routing & Privacy Scorecard** (`On-Device Share %`, `PII Blocked On-Device`, `Cloud Calls Avoided`, `Human Gate Actions`, and `LAST HANDOFF`).
   - Reply to an open verification check (include a mock phone number to watch local PII scrubbing before upload), click **Promote to Area Knowledge** (atomic `writeBatch` commit) to mint **`[AK-1]`**, click **Run 32-Scenario Benchmark** to verify all 4 pillars live in-browser, and click **Export Incident Audit (.md)**.
6. **Anti-Forgery Provenance Seal, Hyperlocal Translation & Crisis Radio TTS (`Public Crisis Wire`):**
   - Click **Verify Provenance** on any dispatch (or copy the WhatsApp Alert into **Verify Forwarded WhatsApp Alert**) to recompute its `SIGAP-D{n}-{HEX6}` SHA-256 manifest live.
   - Translate any published Community Alert via one-tap dialect/visitor pills (`Bahasa Indonesia`, `Basa Sunda`, `Basa Jawa`, `English`, `日本語`, `한국어`, `العربية`), verified by the deterministic **Numeric Guard**.
   - Stream reader adaptations via `PREFER_IN_CLOUD`, or click **Play Radio Audio (Gemini TTS)** / **2-Voice Rumor Debunk Audio** to synthesize spoken radio audio (`.wav` download, with automatic on-device speech fallback offline).

---

## Summary of What Was Built During https://www.google.com/search?q=%23BuildHybridAI 2026

SigapWire was created from scratch during the **Nov 11 – Nov 30, 2026** hackathon period:

- **Web Flagship (`web/`):** Vite + React 19 + TypeScript strict + Tailwind CSS v4 app with WCAG AA light/dark tokens ([DESIGN.md](https://www.google.com/search?q=./DESIGN.md)), live token-budget router meter, Hybrid Routing & Privacy Scorecard ([hybridScorecard.ts](https://www.google.com/search?q=./web/src/lib/hybridScorecard.ts)), offline drill simulation, deterministic Pre-Publish Safety Gate ([broadcastSafetyGate.ts](https://www.google.com/search?q=./web/src/lib/broadcastSafetyGate.ts)), closed-loop verification tasks & Area Knowledge context formatter ([areaKnowledgeContext.ts](https://www.google.com/search?q=./web/src/lib/areaKnowledgeContext.ts)), derived unified audit trail ([auditTrail.ts](https://www.google.com/search?q=./web/src/lib/auditTrail.ts)), EXIF-stripped SHA-256 Crisis Provenance Seals (`SIGAP-D{n}-{HEX6}`) + atomic `writeBatch` publishing ([crisisProvenance.ts](https://www.google.com/search?q=./web/src/lib/crisisProvenance.ts)), hyperlocal 7-language translation with numeric safety verification ([crisisTranslation.ts](https://www.google.com/search?q=./web/src/lib/crisisTranslation.ts)), Gemini TTS radio synthesis + WAV encoder ([audioWav.ts](https://www.google.com/search?q=./web/src/lib/audioWav.ts)), 32-scenario 4-pillar Hybrid Crisis Readiness Benchmark ([hybridEvalSuite.ts](https://www.google.com/search?q=./web/src/lib/hybridEvalSuite.ts) → [EVAL\_REPORT.md](https://www.google.com/search?q=./docs/EVAL_REPORT.md)), ADR ([ADR-001](https://www.google.com/search?q=./docs/decisions/ADR-001-crisis-provenance-and-hybrid-eval.md)), and Node unit tests (`web/tests/*.test.ts`).
- **Android Field Companion (`android/`):** Kotlin + Jetpack Compose Material 3 app (live-verified on physical **Samsung Galaxy A55 5G / `SM-A556E`, Android 17**) with camera/gallery photo intake, `FirebaseAIOnDevice` readiness/download tracking, local PII scrubber, bounded `[AK-N]` prompt injection, inline `Open Field Checks (N)` replies, Stage 3 Google Search Grounding error/offline guidance, offline Firestore persistence, synced Light/Dark edge-to-edge bars ([Audit 004](https://www.google.com/search?q=./anti-slop/audit-004-2026-11-27.md)), and 5/5 JUnit tests (`HybridAiEngineTest.kt`).
- **Apple Briefing Companion (`apple/`):** Native SwiftUI app (`iOS 26+` and `macOS 26+`, Swift 6 strict concurrency) integrating `FirebaseAILogic` `.hybridModel(primary:secondary:)` + `FoundationModels.SystemLanguageModel.default`, inline `Open Field Checks (N)` field replies with local PII scrubbing, bounded `[AK-N]` context injection, streaming reader adaptation, and native `ShareLink`.
- **Shared Firebase Security & Indexing:** Strict schema-validated [firestore.rules](https://www.google.com/search?q=./firestore.rules) across all 5 collections and [firestore.indexes.json](https://www.google.com/search?q=./firestore.indexes.json).

---

## Monorepo Structure

```text
sigapwire/
├── AGENTS.md                           # #BuildHybridAI 2026 rules, verification commands & boundaries
├── DESIGN.md                           # WCAG AA verified light/dark color tokens & typography system
├── LICENSE                             # Open-source MIT license (auto-detected by GitHub About sidebar)
├── firebase.json                       # Hosting & Firestore config
├── firestore.rules                     # Schema-validated rules (incidents, intakes, dispatches, verification_tasks, area_knowledge)
├── firestore.indexes.json              # Composite indexes for Firestore queries
├── anti-slop/                          # Delivery gate & WCAG contrast audit records
├── docs/
│   ├── assets/architecture-diagram.jpg # Tri-platform Hybrid AI architecture diagram
│   ├── decisions/ADR-001-crisis-provenance-and-hybrid-eval.md
│   ├── ideas/broadcast-safety-gate.md
│   ├── ideas/closed-loop-ops-memory.md
│   ├── ideas/crisis-provenance-and-eval.md
│   ├── ideas/sigapwire.md
│   ├── EVAL_REPORT.md                  # Reproducible 32/32 Hybrid Crisis Readiness Benchmark report
│   └── architecture.md                 # Tri-platform routing matrix & shared Firestore schema
├── web/                                # Flagship Web App (Vite, React 19, TypeScript, Tailwind v4, Firebase JS SDK v13)
├── android/                            # Field Companion (Kotlin, Jetpack Compose, Material 3, Firebase Android BoM)
└── apple/                              # Briefing Companion (SwiftUI iOS 26+ / macOS 26+, FirebaseAILogic / FoundationModels)
    └── SigapWireApple.xcodeproj/       # Pre-generated iOS/macOS Xcode project (from apple/project.yml)
```

---

## Local Setup & Reproduction Instructions

### 0. Firebase Project Prerequisites (Shared Across All 3 Platforms)

Create a Firebase project in the Firebase Console and enable:
1. **Firebase AI Logic** (Gemini Developer API backend)
2. **Cloud Firestore** (deploy [firestore.rules](https://www.google.com/search?q=./firestore.rules) and [firestore.indexes.json](https://www.google.com/search?q=./firestore.indexes.json))
3. **Firebase Authentication** → Enable **Anonymous** sign-in provider
4. **Firebase App Check** → Register your Web app with **reCAPTCHA Enterprise / Fraud Defense** (score-based key) for production Hosting, and register debug tokens for local development / USB debug builds
5. **Firebase Remote Config** (optional overrides for `cloud_model_fast`, `cloud_model_synthesis`, `cloud_model_deep`, `cloud_model_tts`, `cloud_model_tts_fallback`)
6. **Firebase Hosting** (for deploying `web/dist`)

---

### 1. Web Flagship (`web/`)

**Prerequisites:**
- Node.js 20+
- Chrome Desktop v139+ with `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` enabled for local Gemini Nano execution (other browsers automatically fall back to Cloud Gemini via `PREFER_ON_DEVICE`).

**Configure & run locally:**
```bash
cd web
cp .env.example .env.local
# Fill in your Firebase Web App credentials and VITE_FIREBASE_RECAPTCHA_SITE_KEY in web/.env.local (gitignored)
npm install
npm run dev
```

1. Keep `VITE_FIREBASE_APPCHECK_DEBUG_TOKEN=true` in `web/.env.local` for `localhost` / `127.0.0.1`. On production Hosting builds, [web/src/lib/firebase.ts](https://www.google.com/search?q=./web/src/lib/firebase.ts) automatically disables debug tokens and uses `ReCaptchaEnterpriseProvider` with `VITE_FIREBASE_RECAPTCHA_SITE_KEY`.
2. Open `http://localhost:5173`, copy the printed `AppCheck debug token` UUID from Chrome DevTools Console, and register it in **Firebase Console > App Check > Apps > Manage debug tokens**.
3. Click **Download Nano** / **Prepare On-Device Gemini Nano** in the top bar (if not already downloaded) to enable offline on-device inference.

**Verify tests, 32-scenario benchmark, typecheck, build & deploy:**
```bash
cd web
npm test && npm run eval && npm run typecheck && npm run build
cd ..
npx -y firebase-tools@latest login
npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes,hosting --project <YOUR_FIREBASE_PROJECT_ID>
```

---

### 2. Android Field Companion (`android/`)

**Prerequisites:**
- **JDK 17** and **Android SDK** (`platform-tools` / `adb`)
- An **Android 8.0+ (`minSdk 26`)** physical phone via USB (recommended for real hardware fallback/AICore testing) or an Android emulator

**Step 1: Connect Firebase**
1. In **Firebase Console > Project Settings > Your apps > Add app > Android**, register package name **`dev.sigapwire.android`**.
2. Download `google-services.json` to `android/app/google-services.json` (gitignored; template in [google-services.json.example](https://www.google.com/search?q=./android/app/google-services.json.example)).
   - *Local-only preview:* Even without `google-services.json`, the app compiles and runs Stage 1 on-device PII redaction immediately with a non-blocking setup notice.

**Step 2: Run unit tests & build the debug APK**
```bash
cd android
./gradlew testDebugUnitTest assembleDebug
```
*(Windows PowerShell: `$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"; .\gradlew.bat testDebugUnitTest assembleDebug`)*

The debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

**Step 3: Install & launch via USB Debugging**
```bash
adb devices -l
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n dev.sigapwire.android/.MainActivity
```

**Step 4: Register App Check Debug Token**
```bash
adb logcat -d | grep DebugAppCheckProvider
```
Paste the printed UUID into **Firebase Console > App Check > Apps > `dev.sigapwire.android` > Manage debug tokens**.

**Step 5: Hardware verification behavior**
- **Flagship AICore devices (Pixel 9/10, Galaxy S25+):** `PREFER_ON_DEVICE` runs Gemini Nano locally (`0` cloud tokens) for short field triage and privacy redaction.
- **Mid-range Android devices (verified live on Samsung Galaxy A55 5G / `SM-A556E`, Android 17):** Detects `No Local Nano -> Auto Cloud Fallback Active`, keeps Stage 1 PII redaction and Firestore offline queuing strictly on-device, injects active `[AK-N]` Area Knowledge from Firestore, and falls back to Cloud Gemini cleanly for Stage 2 triage.

---

### 3. Apple Briefing Companion (`apple/`)

Targets **iOS 26+** and **macOS 26+ (Apple Silicon)** using `FirebaseAILogic` (`firebase-ios-sdk` v12.13.0+) with `.hybridModel(primary: FirebaseAI.SystemLanguageModel.default, secondary: cloudModel)` and `FoundationModels.SystemLanguageModel.default`.

1. In **Firebase Console > Project Overview > Add app > Apple**, register bundle ID **`dev.sigapwire.apple`**.
2. Place `GoogleService-Info.plist` at `apple/GoogleService-Info.plist` (gitignored; template in [GoogleService-Info.plist.example](https://www.google.com/search?q=./apple/GoogleService-Info.plist.example)).
3. Open [apple/SigapWireApple.xcodeproj](https://www.google.com/search?q=./apple/SigapWireApple.xcodeproj) in Xcode 26+ or verify unsigned builds from CLI:
   ```bash
   xcodebuild -project apple/SigapWireApple.xcodeproj -scheme SigapWireApple_macOS -destination 'platform=macOS' CODE_SIGN_IDENTITY="" CODE_SIGNING_REQUIRED=NO CODE_SIGN_ALLOWED=NO build
   xcodebuild -project apple/SigapWireApple.xcodeproj -scheme SigapWireApple_iOS -destination 'generic/platform=iOS Simulator' CODE_SIGN_IDENTITY="" CODE_SIGNING_REQUIRED=NO CODE_SIGN_ALLOWED=NO build
   ```
4. Enable **System Settings > Apple Intelligence & Siri** on Apple Silicon to execute `SystemLanguageModel.default` on-device (otherwise `HybridModel` falls back to `gemini-3.5-flash-lite` in-cloud).
5. Copy `[AppCheckCore] App Check debug token: '...'` from the Xcode console and register it in **Firebase Console > App Check > Apps > Manage debug tokens**.

---

## Security, Privacy & Open-Source License

- **Local Privacy Invariant:** Raw user text containing victim phone numbers, `@handles`, honorific names, or street addresses is scrubbed on-device (`ONLY_ON_DEVICE` + deterministic regex guard) before leaving the client.
- **No Committed Secrets:** `web/.env.local`, `android/app/google-services.json`, and `apple/GoogleService-Info.plist` are gitignored; only `.example` templates are committed.
- **Schema-Enforced Firestore Rules:** [firestore.rules](https://www.google.com/search?q=./firestore.rules) enforces explicit allow-listed/required field sets, length caps, owner UID immutability, and `answerPiiRedactedLocally == true` on field verification replies.
- **Open-Source License:** This repository is public and licensed under the **MIT License** — see the root [LICENSE](https://www.google.com/search?q=./LICENSE) file (automatically detected and displayed in GitHub's **About** section).
