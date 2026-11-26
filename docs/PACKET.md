# Week 13 — Packet Before Code

## Week 14 — Pricing: The Number That Tells the Truth

### Problem Statement & Target User

Informal merchants in Mexico, represented by Doña Mari, age 54, at Metro Tacubaya, need access to commercial credit (*fiado*, informal trade credit) without fearing tax surveillance. FMCG distributors and micro-insurers need verified cash-flow telemetry to make safer operational and credit decisions.

### Success Definition

Before this module closes, `/pricing` is live on Vercel with an interactive Revenue Simulator and saved scenarios in browser `localStorage`, and `/about` is live with the 10:1 Value Memo. Refreshing either route must load the SPA rather than return a 404. The Week 13 tactile/acoustic voice-capture flow remains intact at `/`.

### Swimlane

```mermaid
flowchart TD
    subgraph Vendor["Street Vendor"]
        A["WhatsApp Voice capture"]
        B["4-digit ERP ticket code"]
        A --> B
    end
    subgraph Queue["Backend Queue"]
        C["Whisper-tiny"]
        D["Dual-Loop Llama-3.1-70B"]
        E["Deterministic Output Masking"]
        F["24h raw data purge"]
        C --> D --> E --> F
    end
    subgraph Buyer["B2B Buyer"]
        G["ERP Client #ID Bridge"]
        H["/pricing Dashboard"]
        G --> H
    end
    B --> C
    E --> G
```

### Global → Local Benchmark

- **Tala:** Its heavy APK requires SMS access, creating fear of SAT scrutiny. We avoid that invasive pattern and focus on consent-based voice and distributor records.
- **JUMO:** Its data model relies on Telcel's data monopoly. We localize the signal by anchoring it to the distributor's ERP records instead.
- **LenddoEFL:** Its 30-minute psychometric tests are a poor fit for a busy street merchant. We localize onboarding through passive analysis of a 30-second voice cadence, subject to consent and privacy safeguards.

### 3-Year Light Charter & Scope Cut

The three-year direction is a lightweight, consent-based trust and cash-flow signal connecting informal merchants to responsible B2B credit and insurance. This cut does **not** build real payment gateways or live ERP integrations. Dashboard prices, ERP bridges, model accuracy, and service levels describe the product offer, not integrations or guarantees implemented by this frontend.

### Architecture & Stack

| Area | Week 14 choice |
|---|---|
| UI | Existing Vite + React application; retain the Week 13 capture screen at `/` |
| Navigation | `react-router-dom` routes for `/`, `/pricing`, and `/about` |
| Deployment routing | Vercel SPA rewrite to `/index.html` |
| Revenue calculations | Client-side deterministic calculations using bounded numeric inputs |
| Scenario storage | Browser `localStorage`; simulated presets and user-created assumptions only |
| Privacy | No real personal data in presets; no external database or API secrets |

### Mechanical Test Plan

1. Build with `npm run build`.
2. Verify route navigation and retain the existing capture page without modifying its recording handlers or controls.
3. Check all simulator slider bounds, default month-six totals, gross margin, and the zero-volume/zero-revenue case.
4. Save, load, compare, and delete scenarios; validate names and ensure presets are visibly labeled `SIMULATED DATA`.
5. Inspect responsive layout at a 360px viewport and verify the Vercel SPA rewrite.

### Mechanical Test Log & Correction

- `npm run build` passed after implementation and after the boundary fix.
- The default model produced 10,200 profiles, $249,000 MXN revenue, $29,325 MXN COGS, $219,675 MXN gross profit, and 88.22% gross margin. The zero-revenue case returns a defined 0% margin; negative and above-maximum values are rejected.
- A 360px browser check reported a 345px document client width and 345px scroll width, so the page had no horizontal overflow. Route navigation, direct refresh of `/about`, and the root capture control were verified.
- A browser save/reload/delete check verified scenario persistence and deletion. The comparison table updates with the current assumptions.
- **Bug found and fixed:** numeric-only scenario names could retain identifying numbers, and one invalid old record could block the entire scenario manager after validation tightened. Custom names now accept only generic allowlisted terms and month numbers 1–12; invalid stored records are removed and reported, while valid scenarios remain usable. Invalid numeric fields and names containing personal identifiers are rejected.
- Vercel rewrite JSON validation and `git diff --check` passed.

## Workflow Diagram

The diagram describes the path from capture to the trust card. IndexedDB retains recoverable audio chunks; a browser interruption cannot keep recording active, so recovery resumes only what was successfully persisted. Browser storage is subject to device quota and policies.

```mermaid
flowchart LR
    subgraph UI["Merchant UI — React / Client"]
        direction TB
        Start["Merchant starts capture"]
        Haptic["One short haptic pulse<br/>navigator.vibrate"]
        Capture["Microphone capture<br/>MediaRecorder / OGG-OPUS"]
        Indicator["Dim on-screen indicator<br/>green: buffer active<br/>yellow: paused / pending"]
        VAD{"Silence for more than 4 s?"}
        Pause["Silently pause capture<br/>without sending a final request"]
        Manual{"Manual close?"}
        DoubleHaptic["Two haptic pulses<br/>navigator.vibrate"]
        Resume["Resume capture when<br/>the merchant is ready"]
        Assemble["Combine available chunks<br/>and validate size"]
        ShowCard["Show the technical trust card"]
        Start --> Haptic --> Capture
        Capture --> Indicator
        Capture --> VAD
        VAD -- "No" --> Capture
        VAD -- "Yes" --> Pause
        Pause --> Indicator
        Pause --> Manual
        Manual -- "No; the customer needs attention" --> Resume
        Resume --> Capture
        Manual -- "Yes" --> DoubleHaptic --> Assemble
    end

    subgraph IDB["Local Disk — IndexedDB"]
        direction TB
        Persist["Save chunk in an atomic transaction<br/>status: pending_upload"]
        Durable["Browser-managed persistence<br/>quota and permission depend on the device"]
        Scan["On app startup, find<br/>pending_upload and recoverable chunks"]
        Queue["Rebuild the sync queue<br/>without discarding orphaned chunks"]
        Persist --> Durable
        Scan --> Queue
    end

    subgraph EDGE["Cloudflare Edge — Workers AI"]
        direction TB
        Receive["Receive POST with combined audio<br/>validate payload type and size"]
        Preprocess["Preprocess audio and reduce noise<br/>before inference"]
        Whisper["Workers AI: Whisper-tiny<br/>audio transcription"]
        Clean["Normalize and prepare text<br/>without assuming automatic semantic translation"]
        Receive --> Preprocess --> Whisper --> Clean
    end

    subgraph LLM["Backend LLM B2B"]
        direction TB
        Ingest["Ingest structured JSON<br/>with validated text"]
        Validate["Validate schema, length,<br/>and content before querying the model"]
        Trust["Issue Technical Trust Card"]
        Ingest --> Validate --> Trust
    end

    Capture -- "Fragmentos de audio" --> Persist
    Pause -- "Preserve captured audio" --> Persist
    Durable -- "Available chunks" --> Assemble
    Assemble -- "Authenticated POST; bounded payload" --> Receive
    Clean -- "Validated JSON; secrets stay server-side" --> Ingest
    Trust --> ShowCard

    AndroidKill["Failure: Android kills the tab<br/>due to memory pressure during recording"]
    BrowserRecovery["On the next startup:<br/>initialize IndexedDB and scan for chunks"]
    LostTail["The portion not yet persisted may be lost;<br/>audio still in RAM is not guaranteed to recover"]
    AndroidKill -. "abrupt close" .-> BrowserRecovery
    AndroidKill -. "recovery limit" .-> LostTail
    BrowserRecovery --> Scan
    Queue -- "Sync when network is available<br/>and consent/conditions are valid" --> Receive
```

### Interruption Handling

- **Pause longer than four seconds:** VAD silently pauses the stream, preserves the already captured chunk in IndexedDB with status `pending_upload`, and does not send a final request. Capture can resume when the merchant is ready.
- **Android terminates the tab:** when the app is reopened, initialization scans IndexedDB and recovers persisted chunks to rebuild the sync queue. Audio that was still only in memory at the time of closure cannot be recovered; the flow must tolerate incomplete chunks and not present them as a complete session.

## Image-Generation Prompt for a UI/UX Mockup

Photorealistic editorial mockup of a mobile assistance app for a woman running a food stall in Mexico City, in a dignified everyday scene, not an advertisement. A low-end Android phone from around 2019 rests on a worn wooden or rustic metal counter beside a hot griddle, freshly made tlacoyos, and glasses of juice; in the background, a busy, slightly blurred urban market in authentic natural street light. The phone screen shows an extremely simple, legible, high-contrast mobile React interface, with a large central button designed for easy tapping and an uncluttered surface. Do not show numbers, a countdown, a timer, complex charts, or paragraphs. Include only brief, intuitive Spanish labels, such as “Escuchando” or “En pausa.” Represent the buffer state with a small, simulated LED indicator on screen, very dim and without aggressive flashing: soft green while audio is being captured and warm yellow when the system is paused or preserving a chunk; color must never be the only state cue. The design conveys calm, respect, and trust, avoids alarms and time pressure, and can be understood at a glance amid noise and distractions. Close, counter-level composition, phone clearly visible with the interface in focus, realistic proportions, moderate reflections that do not obscure the screen, simple large type, and a warm, understated palette. Do not include brands, logos, personal data, readable transcripts, or invented decorative text.
# Semana 15 — Distribution: Your Method Feeds Your Audience

## 1. Exact Problem and User

**B2B buyer:** Credit and Collections Manager at a Tier-2 regional Mexican consumer goods distributor, with 15–60 routes operating in the Central de Abasto or Vallejo. The problem to validate is an estimated **~$820,800 MXN/year** in losses from Friday *fiado* defaults and manual checks costing **$150 MXN**. These are working assumptions, not measured results or promises; campaign materials identify them as **DATOS SIMULADOS / COHORTE DE PRUEBA (n=60)** (“SIMULATED DATA / TEST COHORT (n=60)”).

**Merchant:** Doña Mari, age 54, a food vendor in front of Metro Tacubaya. She needs a simple “End-of-Day Close” to help identify cash leakage without fear of sharing her RFC, surveillance-oriented language, or being portrayed as a data source available to third parties.

## 2. Definition of Success

**Before the module closes, X works:** `/distribution` provides an Input → Method → Useful Content simulator and three demo formats; `/waitlist` offers Google sign-in, client-side validation, and RLS-protected capture; `/about` publishes honest distribution metrics, distinguishes zero counts from uninstrumented external metrics, and links to the confirmed public social channel [@elvalidadordeof](https://x.com/elvalidadordeof). Authentication and persistence require Supabase configuration.

## 3. ASCII Wireframes

### `/distribution` — desktop and mobile

```text
┌──────────────────────────────────────────────────────────────┐
│ Trade Validator              Capture | Pricing | Distribution │
├──────────────────────────────────────────────────────────────┤
│ DISTRIBUTION · Your method feeds your audience               │
│ From an operational signal to useful content, without PII    │
│ [SIMULATED DATA / TEST COHORT (n=60)]                        │
│                                                              │
│ ┌───────────────┐    ┌────────────────┐   ┌────────────────┐ │
│ │ 1 · INPUT     │ -> │ 2 · METHOD     │-> │ 3 · CONTENT    │ │
│ │ Note/record   │    │ Validator      │   │ B2B card       │ │
│ │ [Choose case] │    │ [Process]      │   │ [View result]  │ │
│ └───────────────┘    └────────────────┘   └────────────────┘ │
│                                                              │
│ ┌ Route telemetry card ┐ ┌ Before/after audit ┐               │
│ └ Bounded fiado leakage calculator ┘                          │
│ [Request B2B access → /waitlist]                              │
└──────────────────────────────────────────────────────────────┘

360 px: wrapped navigation; stacked cards; controls at 100% width;
no minimum widths that cause horizontal scrolling.
```

### `/waitlist`

```text
┌────────────────────────────────────────────┐
│ Distribution | Capture | Pricing | Access  │
├────────────────────────────────────────────┤
│ Early access for B2B teams                 │
│ 1. Continue with Google (Supabase OAuth)    │
│ 2. Complete after signing in               │
│ Company [____________________________]     │
│ RFC     [____________] (12/13 characters)  │
│ Routes  [___] (1–500)                      │
│ WhatsApp[__________] (10 digits)           │
│ [Submit request]                           │
│ Only your user can view your row.          │
│ [Public channel — URL pending]             │
│ Accessible, explicit confirmation / error  │
└────────────────────────────────────────────┘
```

## 4. Data Flow (Swimlane)

The diagram is a target architecture; it does not claim that models, automatic deletion, masking, SAT, OTP, or telemetry are connected. The RFC verification sandbox is a proposed **$0.10 MXN** service and does not run tax queries.

```mermaid
flowchart LR
  subgraph Merchant["Merchant · consent"]
    A["Voice note or record"]
  end
  subgraph Core["Central Engine · target"]
    B["Whisper-tiny"]
    C["Llama-3.1-70B"]
    D["Deterministic masking"]
    E["Delete raw audio/text after 24 h"]
    B --> C --> D --> E
  end
  subgraph Distribution["Public distribution"]
    F["Anonymized route telemetry"]
    G["Public channel"]
    H["/distribution · Method-to-Content"]
    F --> G
    F --> H
  end
  subgraph Buyer["B2B team · opt-in"]
    I["/waitlist · Google Auth"]
    J["waitlist_leads · per-user RLS"]
    K["Proposed verification sandbox:<br/>SAT RFC $0.10 MXN + WhatsApp OTP"]
    I --> J --> K
  end
  A --> B
  E --> F
  H --> I
```

## 5. Benchmark Line

| Reference | Learning to validate | Proposed difference |
|---|---|---|
| Tiendatek / Kueski | Tools and financing for local commerce | Language and workflows tailored to Mexican distributor collections; differences are hypotheses, not a quantified competitive analysis. |
| Gong / Airtable PLG | Repeatable methods and knowledge/product distribution | Turn an operational method into buyer-readable content without publishing identifying data. |
| JUMO | Financial-service distribution in emerging markets | Localization for Mexico and clear consent; do not activate CNBV SIC regulation or induce fear of SAT. This is not legal advice or a regulatory exemption. |

## 6. Three-Year Vision

In three years, the Trade Validator will help regional distributors better understand route-level operational risk without turning informality into a reason for exclusion. Each merchant will retain control and clarity over what they share, while each signal is transformed into a useful, bounded explanation for a business decision. Expansion will depend on verifiable consent, security, honest measurement, and regulatory review before offering financial decisions.

## 7. Scope Cut

- No live voice is processed and Whisper/Llama, a central backend, masking, or timed deletion are not deployed.
- No telemetry, RFC, WhatsApp OTP, or real SAT requests are sent; there is no ERP, WhatsApp, payment gateway, or CNBV/SIC integration.
- No real data, real cohort results, uninstrumented conversion metrics, or estimates presented as facts are published.
- Accounts, request editing, and deletion are not implemented this week; the form requires Google Auth, and the table only lets each user insert and read their own row.
- The confirmed social channel is https://x.com/elvalidadordeof; follower data remains uninstrumented.

## 8. Brand and Campaign Playbook

### Audience, Positioning, and Evidence

- **Primary audience:** B2B Credit and Collections leaders at Tier-2 distributors with 15–60 routes in Central de Abasto/Vallejo.
- **Audience for respectful design and comprehension testing:** merchants such as Doña Mari; they are neither an advertising prop nor a data source without consent.
- **Positioning:** a clear method for turning a bounded operational signal into an understandable route decision and useful content for B2B teams.
- **Available evidence:** a prototype and illustrative assumptions. No real cohorts are documented. Any asset using example values will carry the literal label **DATOS SIMULADOS / COHORTE DE PRUEBA (n=60)** (“SIMULATED DATA / TEST COHORT (n=60)”); n=60 does not mean real participants.
- **Promises we do NOT make:** guaranteed debt recovery, credit approval, model accuracy, annual savings, regulatory compliance, SAT queries, or protection derived from an automated signal.

### Three Voice Rules

1. **Concrete, not grandiose:** name a route task; do not say “we are revolutionizing credit.”
2. **Consent-based, not surveillance-oriented:** explain what data is used, why, and what is not done with it.
3. **Honest about evidence:** label simulations and distinguish prototypes from real integrations.

**Before:** “Predict who will not pay you and recover $820,800 a year.”

**After:** “Test how a settlement signal can organize a route review. Simulated example; it does not predict defaults or guarantee savings.”

### Visual System

Keep the existing system: system fonts (`system-ui`, Segoe UI, and equivalents); dark green `#294a32`/`#345b3e`, supporting green `#527b35`, warm background `#f5f2e9`, cards `#fffdf8`, text `#242a24`, and gold accent `#d3a43e`. Use rounded cards, high contrast, visible gold focus, and touch-friendly controls; no external fonts or alarm-style visuals.

### Six Concepts in Three Series

| Recurring series | Concept | Status and format | Content |
|---|---|---|---|
| **The clear route** | 1. Route pulse | **Complete · telemetry card** | Aggregated status, simulated indicator, no names or coordinates; cohort label required. |
| **The clear route** | 2. One Friday, two closes | Sketched · short video script | Contrast an incomplete record with an organized one without attributing conduct to a real person. |
| **The understandable account** | 3. Before/after settlement | **Complete · one-page audit** | The same illustrative case in two columns; assumptions and limits visible. |
| **The understandable account** | 4. Fiado glossary | Sketched · 3-slide carousel | Clear definitions of balance, evidence, and review; no moral judgment. |
| **A method that teaches** | 5. Leakage calculator | **Complete · interactive tool** | Bounded local controls for exploring scenarios; does not estimate individual risk. |
| **A method that teaches** | 6. From signal to decision | Sketched · diagram/carousel | Example of simulated input producing a useful, anonymized summary. |

The three completed formats are demo artifacts for `/distribution`, not content already distributed. The three sketched assets will not be shown as published content.

### `input → method → useful content` Example

**Input:** fictional record: “route 04, expected close $8,000, counted close $7,600”; no names or RFC.

**Method:** calculate a $400 difference, label it as simulated data, show that it requires human review, and infer neither fraud nor nonpayment.

**Useful content:** card: “Review the $400 difference before closing the route. DATOS SIMULADOS / COHORTE DE PRUEBA (n=60)” (“SIMULATED DATA / TEST COHORT (n=60)”). This is not a conclusion about any person.

## 9. Architecture, Stack, and Test Plan

| Layer | Decision / limit |
|---|---|
| UI | React 19 + Vite; follow the existing components, styles, and palette. |
| Navigation | `react-router-dom`; retain `/`, `/pricing`, and `/about`, and add `/distribution` and `/waitlist`. |
| Authentication | `@supabase/supabase-js` with Google OAuth; only the project's public URL and anon key in `VITE_` variables. |
| Capture | Supabase `waitlist_leads` with `auth.uid()` as owner and RLS for the user's own `SELECT`/`INSERT`. No public policies or service credentials in the frontend. |
| Validation | Normalize and bound company name; Mexican individual/company RFC (`^[A-Z&Ñ]{3,4}\\d{6}[A-Z0-9]{3}$`); integer routes 1–500; 10-digit WhatsApp number. Strip control characters and whitespace; always render as text, never HTML. |
| Campaign data | Local demo constants with explicit labels; bounded client-side calculator. |
| Deployment | Existing Vercel SPA rewrite to `/index.html`; configure variables outside the repository. |

**Mechanical check**

1. Run `npm run build`; check routes, console, and React errors.
2. Confirm that `.env.local` is not tracked and contains no secrets or credential-like sample values; `.env.local` must be ignored.
3. Test forms with empty input, overlong values, control characters, invalid RFC, route counts 0/501/decimal, 9/11-digit WhatsApp numbers, unauthenticated submission, Supabase errors, and authenticated confirmation.
4. Verify RLS: no reads/inserts without a session; user A cannot view or insert for user B; authenticated users can access only their own row.
5. Check `/`, `/pricing`, `/about`, `/distribution`, and `/waitlist` at 360 px and desktop; navigation, direct refresh, focus, and no horizontal overflow.
6. Confirm every visible example metric carries the cohort label and `/about` metrics show 0 when real telemetry is unavailable.

**Persona test — Doña Mari:** using a 360 px screen and everyday language, find the end-of-day close, clearly distinguish a simulation, understand what would and would not be sent, find how to exit without sharing an RFC, and complete the task without relying only on color or small text. Do not request real data.

## Week 16 Hardening Update (USER Lens)

This update adds Week 16 decisions and tests without replacing the history of prior weeks. User findings and commercial figures in this section are labeled synthetic hypotheses; they are not field results or evidence of guaranteed recovery.

### Exact User and Problem Pivot

The labeled synthetic interview **n=1 — Credit and Collections Manager, West Mexico City** corrects the user and segment focus: fixed street stalls such as Doña Mari operate cash-only; seven-day *fiado* leakage—estimated for validation at **$350–$500 MXN per route per week**, replacing the previous $180 estimate—occurs in **established corner stores and fondas** with Friday-to-Friday credit. This is a synthetic-interview hypothesis, not a portfolio measurement.

The primary B2B operational users are the **preventista (route salesperson/delivery driver) and the corner-store owner**. The proposed channel is asynchronous WhatsApp: the store owner may confirm through Thursday at 18:00, before the weekly close. Silence is never treated as confirmation.

### Pricing, Unit Economics, and Capacity Cap (Condition 5)

- Proposed price: **$500 MXN per active route per month**; 30 routes would represent **$15,000 MXN/month**.
- The ROI hypothesis is **4:1 to 5:1** against estimated recoverable leakage of **$2,000–$2,600 MXN/month** and supervisor visits at a reference cost of **$150 MXN**. These are commercial assumptions to validate, not promised or guaranteed performance.
- Acquisition/consent: a counter QR sticker may initiate WhatsApp's free 24-hour session; routine receipts sent within that session are modeled at **$0** in Meta template costs. Verify availability, consent, and current WhatsApp/Meta terms before operating.
- Solo-founder capacity: **maximum 1 pilot route per week (10–12 corner stores)**. Pause onboarding if there are **more than 3 open disputes** or **more than 5 quarantined receipts**. The proposed next step on `/about` is a manual “Wizard of Oz” pilot with **1 route + 5 corner stores**.

### Four-Gate Safe-Failure Schema and Dispute Guardrail (Conditions 1, 2, and 3)

1. **Extraction:** accept exactly three fields—`Remisión ID` (delivery note ID), `Monto` (amount), and `Fecha` (date)—and reject historical assertions without verifiable evidence.
2. **Legibility:** quarantine uncertain readings (for example, `700` vs. `100`) and notify only the route salesperson; do not send an inference to the store owner.
3. **Echo/confirmation:** require a one-line confirmation from the route salesperson before sending a card to the store owner.
4. **Record:** log rejected input as `QUARANTINED_INPUT`, without replacing the record or turning uncertainty into fact.

Ignored cards remain explicitly **“Pendiente de confirmación” (“Pending confirmation”)** and never close automatically. Tapping **[Reportar diferencia] (“Report a discrepancy”)** changes the status to **`DISPUTED — PENDING RECEIPT`** and requests a photo of the signed physical receipt. Automatic payroll deductions are prohibited; the flow must comply with Mexico's Federal Labor Law, Arts. 98–110, and receive legal review before any real operation.

### Final Shadow Clause (Potential Harm at Scale)

Potential harms include unjustified wage deductions, wholesale overpricing, exposure to *cobro de piso* (extortion), and regulatory risks involving CNBV/SIC or LFPDPPP. Design decisions intended to reduce these risks are: purge audio and cash data after **24 hours**; collect no voice biometrics; isolate each distributor with no cross-distributor pooling; and publish only strictly aggregated metrics, such as **“5 of 6 accounts settled,”** without PII. These are design constraints and requirements to verify; they do not claim that automated purge jobs or regulatory controls are already deployed.

### Hardening Test Table (Expected vs. Actual)

| Test | Expected result | Actual result / evidence | Status |
|---|---|---|---|
| Primary flow in a clean browser and mobile viewport | The primary route works from a clean session and mobile viewport; no personal data or false success states. | Partially verified at a 360 px viewport: `/` and `/distribution` load, document width is 345 px with no overflow; audio capture was not completed. | Partial |
| Safe failure with synthetic data at `/waitlist` | Invalid data or missing configuration/session is rejected clearly; it is not saved or presented as success. | Without Supabase configuration, the page displays a configuration notice and disables Google sign-in; no insert was attempted and field validation was not tested. | Safe failure verified; validation pending |
| Realistic mobile-user constraint | On a mobile screen and under realistic usage conditions, critical steps and confirmation/quarantine states are understandable and usable. | Emulated 360 px viewport has no overflow on `/` and `/distribution`; a physical-device/real-condition test is still needed. | Partial |
| Week 15 process filter on an unsupported assertion | Blocks an assertion without an evidence label/source; rejected content is not published. | Two synthetic inputs (one without a label and one `SIMULACIÓN` (“SIMULATION”) assertion with a percentage but no source) displayed the exact message “Bloqueado por Condición 1: Ninguna afirmación puede rebasar su evidencia verificada” (“Blocked by Condition 1: No claim may exceed its verified evidence”); the assertion did not appear on the card. | Passed |
