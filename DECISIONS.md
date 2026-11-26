# Architecture Decisions

## Week 14 — Pricing: The Number That Tells the Truth

### Context

The product needs buyer-facing pricing and a transparent revenue model without disturbing the existing Week 13 voice-capture experience or collecting real merchant data in a prototype.

### Decisions

1. Keep the existing capture experience and its handlers at `/`; add `/pricing` and `/about` as separate routes.
2. Use `react-router-dom` and configure Vercel to rewrite SPA paths to `/index.html`.
3. Calculate pricing projections locally from strictly bounded controls. Defaults must match the published month-six example.
4. Store only scenario assumptions and sanitized names in `localStorage`; include no personal data. Clearly mark every built-in example as `SIMULATED DATA`.
5. Escape no user strings into HTML: render sanitized scenario names as React text. Apply strict lengths and numeric ranges before calculation or persistence.
6. Treat ERP bridges, WhatsApp recovery, model SLAs, and retention claims as offer descriptions, not live integrations delivered in this milestone. Do not add API credentials or external data services.
7. Retain the Week 13 capture UI and its recording/recovery functionality unchanged, adding navigation without obstructing its primary controls.

### Verification

The packet defines the mechanical test plan and records the completed build, KPI, zero-margin, slider, name-sanitization, scenario persistence/deletion, route-refresh, and 360px layout checks.

### Week 14 Mechanical Correction

The initial name check allowed any digit sequence. Since an arbitrary number can be a phone number or other identifier, custom scenario labels now use a generic vocabulary allowlist with only month numbers 1–12. Saved records are validated on load; malformed or identifying records are removed with an explicit notice so they cannot silently block the manager or remain in browser storage. No personal data is needed to create or compare projections.

## Week 15 — Session 1: Distribution: Your Method Feeds Your Audience

### Packet before code

Created the Week 15 packet before modifying `src/`. Preserve the existing React/Vite application, React Router setup, system font stack, warm paper backgrounds, and green/gold palette. Keep the existing capture and pricing flows intact.

### Decisions

1. `/distribution` demonstrates a bounded, local Input → Method → Useful Content flow; it does not claim that speech models, telemetry, deletion jobs, SAT checks, or WhatsApp OTP are deployed.
2. Campaign examples are fictional and carry the exact `DATOS SIMULADOS / COHORTE DE PRUEBA (n=60)` (“SIMULATED DATA / TEST COHORT (n=60)”) disclosure. No real cohort evidence or inflated distribution metrics are represented.
3. `/waitlist` requires Google OAuth and stores only authenticated users' own lead rows under Supabase RLS. Only public Supabase URL and anon key are configured in the frontend; `.env.local` is ignored and no service-role key belongs in client code or Git.
4. Validate and bound all waitlist inputs in the browser and database; render user-provided strings as text. No real RFC or phone number is used as example content.
5. About-page metrics report actual available counts or zero, and the public-channel link must use the project's confirmed URL. No channel URL was present in the repository at packet time; do not invent one.
6. Supabase, OAuth consent configuration, production environment variables, and Vercel deployment are external prerequisites and must not be reported as live until verified.

### Session 1 verification

Repository was clean on `main` before work. Inspected the existing navigation, pages, CSS palette/typography, Vercel SPA rewrite, package manifest, and ignore rules. Packet and this decision record are the only intended changes before Commit #1; no source files have been touched.

## Week 15 — Technical Close

### Completed commits

1. `9c34e40` — `docs(w15): create week 15 packet, mermaid flow and campaign playbook`
2. `a124e1f` — `feat(w15): add /distribution method-to-content engine and supabase rls schema`
3. `4fa5a9c` — `feat(w15): build /waitlist capture with google oauth, rls and strict validation`
4. `7567265` — `feat(w15): add honest distribution metrics and public loop to /about`
5. This close — `chore(w15): complete mechanical audit, 360px mobile check and decisions log`
6. Verification follow-up — `docs(w15): record successful Vercel deployments`
7. Channel follow-up — `feat(w15): connect confirmed public social channel`
8. Accuracy follow-up — `fix(w15): remove unverified savings claims from about page`
9. Persona follow-up — `fix(w15): resolve Doña Mari persona test friction on merchant home screen`

All five phase commits were pushed to `origin main`. GitHub's Vercel commit-status checks report `Deployment has completed` for Commit #1 (`9c34e40`), Commit #2 (`a124e1f`), and Commit #5 (`0be168e`), confirming at least three successful deployments. The production alias `https://business-bending-w15.vercel.app/distribution` also loaded the new route directly.

### Mechanical audit

- `npm run build` passed after each app phase and in the final audit.
- Browser route checks passed for `/`, `/pricing`, `/about`, `/distribution`, and `/waitlist` at 360 px and 1280 px. No horizontal overflow was measured; direct route navigation/refresh and page titles worked.
- `.env.local` and `.env.*.local` are ignored; no local environment file is tracked. Only placeholder values are present in `.env.example`.
- The app does not receive or store lead data until Supabase is configured. The confirmed public channel `https://x.com/elvalidadordeof` is linked; follower and reach metrics remain uninstrumented and are not represented as measured.

### Supabase setup before accepting leads

1. Create/configure the Supabase project and enable Google in **Authentication → Providers**.
2. Paste the complete `supabase/schema.sql` into **SQL Editor** and run it. Confirm the `waitlist_leads` table and both owner-scoped RLS policies are present.
3. In **Authentication → URL Configuration**, add the deployed app's `/waitlist` URL and local `http://localhost:5173/waitlist` to allowed redirect URLs.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel for the appropriate deployment environments; use the project's public anon key only, never its service-role key. Set the same values in an ignored local `.env.local` for local testing.
5. Redeploy after setting Vercel variables. Test with two distinct Google accounts and verify each sees only its own row before inviting users.

Do not treat OAuth, lead capture, external social metrics, SAT verification, WhatsApp OTP, speech models, or automated deletion as live until each is configured and separately tested.

## Week 15 — Doña Mari Persona Test: Merchant Home

The 360px persona test found that the floating black event log looked like surveillance or an error, corporate navigation distracted from daily capture, and the privacy boundary was unclear. On `/`, the primary action now reads **“Grabar mis ventas”** (“Record my sales,” in the existing UI), with plain-language stop/resume labels. A visible privacy seal says: “Tu libreta privada: nadie más ve tus cuentas, no pedimos RFC, SAT ni contraseñas” (“Your private ledger: no one else sees your accounts; we do not ask for your RFC, SAT details, or passwords”). Corporate tabs are hidden only on the merchant home; a discreet end-of-screen link leads to `/distribution`, while the brand and technical routes remain accessible. The event logger remains functional but is collapsed by default behind “Ver registro técnico” (“View technical log”).

## Week 16 — Hardening Update (USER Lens)

This addendum preserves prior decisions and records the synthetic user pivot and safety constraints for Week 16. The interview evidence is **synthetic, n=1** (Credit and Collections Manager, West Mexico City); it is a hypothesis to test, not field research or proof of product outcomes.

### User, problem, and operating model

- Fixed street stalls such as Doña Mari operate cash-only; the current target for seven-day *fiado* leakage is established **corner stores and fondas**, on a Friday-to-Friday credit cycle.
- Replace the previous **$180** leakage estimate with a synthetic working range of **$350–$500 MXN per route per week**. Do not describe this as measured or recovered.
- Primary B2B operators are the **route salesperson/delivery driver and corner-store owner**, coordinating asynchronously on WhatsApp; confirmation may arrive through Thursday at 18:00. Silence is never confirmation.

### Pricing, economics, and capacity — Condition 5

- Model **$500 MXN per active route per month**, or **$15,000 MXN/month for 30 routes**.
- State a **4:1–5:1 ROI hypothesis** against **$2,000–$2,600 MXN/month** in estimated recoverable leakage and supervisor visits at a **$150 MXN** reference cost. All are assumptions until measured in a pilot; never promise recovery.
- A counter QR sticker may initiate WhatsApp's free 24-hour session; routine receipts inside that session have **$0 Meta template cost** in this model. Verify the current platform terms and consent requirements before launch.
- Solo-founder cap: **one pilot route per week, serving 10–12 corner stores maximum**. Pause onboarding above **3 open disputes** or **5 quarantined receipts**. `/about`'s next step is a manual “Wizard of Oz” pilot with **1 route + 5 corner stores**.

### Four-gate safe-failure and dispute guardrail — Conditions 1, 2, and 3

1. Extract only `[Remisión ID, Monto, Fecha]` (delivery note ID, amount, date); reject historical assertions without evidence.
2. Quarantine low-legibility readings (e.g. `700` vs. `100`) and notify only the route salesperson.
3. Require a one-line echo confirmation from the route salesperson before sending a card to the corner-store owner.
4. Record rejected material as immutable `QUARANTINED_INPUT`.

Ignored cards stay **“Pendiente de confirmación” (“Pending confirmation”)** and never auto-close. **[Reportar diferencia] (“Report a discrepancy”)** changes status to **`DISPUTED — PENDING RECEIPT`** and requests a photo of the signed physical receipt. No automatic payroll deductions; design and operations must respect Mexico's Federal Labor Law, Arts. 98–110, with legal review before launch.

### Final Shadow Clause

Potential harms at scale include unjust wage deductions, wholesale overpricing, exposure to *cobro de piso* (extortion), and CNBV/SIC or LFPDPPP risks. Required mitigations: purge audio and cash data after **24 hours**, collect no voice biometrics, isolate each distributor with no cross-distributor pooling, and publish strictly aggregated metrics only (e.g. **“5 of 6 accounts settled”**, without PII). These are hardening requirements, not claims that automated purging or regulatory controls are already deployed.

### Hardening verification record

Keep expected and actual outcomes separate. The Week 16 packet's Expected vs. Actual table covers clean-browser/mobile primary flow, synthetic safe failure at `/waitlist`, realistic mobile-user constraints, and Week 15 process-filter rejection of unsupported claims. Until each test is run and evidence recorded, its result remains **Pending**.

The security review found that `/drive-sync` had no caller authentication; CORS alone did not protect requests without an `Origin` header. The Worker now requires a server-only `DRIVE_SYNC_AUTH_TOKEN` (32–256 characters) as a Bearer token before forwarding audio. Missing/weak configuration fails closed, and no token is exposed through `VITE_` or `.env.example`. The current browser client does not send this server credential, so its uploads remain pending until an authenticated server-side caller is configured; do not treat Drive sync as operational. Worker checks confirmed missing/wrong tokens return 401, weak configuration returns 503, and a valid token passes the auth gate.
