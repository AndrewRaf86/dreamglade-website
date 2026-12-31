# Ledger

Newest first. Field definitions and rules: [README.md](README.md).

---

### DG-2026-009 — SEO recovery: legacy redirects and small page fixes
- **DATE:** PROPOSED (on merge)
- **CHANGE:** Added redirects for legacy URLs that still returned 404; pointed the old plant-dieta and Kambo URLs at `/master-plants` instead of `/safety-preparation`; `/what-to-expect` lead image loads eagerly; raised contrast on the pricing "(approximate)" note; corrected heading levels in disclaimer boxes; Google review display floor 180+ → 200+ (public profile showed 210 on 2026-12-30); cancellation FAQ now states the seven days start when the deposit is paid, matching the Terms page.
- **CATEGORY:** seo
- **HYPOTHESIS:** Sending old URLs to the closest current page keeps visitors and search signals that a 404 or a loosely related page loses; loading the lead image eagerly shortens largest paint on `/what-to-expect`.
- **WHY:** Read-only audit, 2026-12-30.
- **BASELINE:** Traffic baselines are kept out of this public repository (owner's private SEO report). Lab: `/what-to-expect` mobile LCP about 3.7 s.
- **EXPECTED_OUTCOME:** No 404 on the listed legacy URLs; `/what-to-expect` lead image requested without lazy-loading delay; smaller images in browsers that support AVIF.
- **PRIMARY_METRIC:** Search Console clicks to `/master-plants`; 404 views on legacy paths in Vercel Analytics.
- **SECONDARY_METRIC:** Lab LCP on `/what-to-expect`.
- **MEASUREMENT_WINDOW:** 28 and 90 days after deploy.
- **STATUS:** PENDING
- **NOTES:** Eager loading alone moved throttled mobile LCP on `/what-to-expect` only from about 4.3 s to 4.2 s. Serving AVIF (added in the same PR) brought it to about 2.7 s (local lab, devtools throttling, 3 runs each; the lead image went from 230 KB to 105 KB). Also added: `/services` and `/resources` redirects; health checks for legacy redirects, mail DNS and a real mailto link on every inquiry page; non-breaking lockfile security updates (`npm audit`: 0). Restoring old testimonial pages is not part of this change: no republication permission is on record.

### DG-2026-008 — Apply / "Begin your application" buttons become direct mailto links
- **DATE:** PROPOSED (on merge of the booking-buttons PR)
- **CHANGE:** Replaced the JavaScript Terms-gate modal (`TermsGateCTA`) with `InquiryCTA`: a plain `mailto:booking@dreamglade.com?subject=Dreamglade retreat inquiry` link that works before hydration and with JavaScript off. A visible, selectable copy of the address and a "please read the Terms & Conditions" link sit directly under every such button. The availability-card mailto now reads the address from `FACTS`. Nav/footer/pricing "Apply" links still go to `/apply`.
- **CATEGORY:** cta
- **HYPOTHESIS:** The old button was a `<button>` that needed working JS, a checkbox tick and a script-assigned `mailto:` navigation; any guest whose scripts failed to load, whose in-app browser ignored script-initiated `mailto:`, or whose short/landscape screen clipped the modal could not reach the booking inbox. A real link plus a visible address removes those failure points.
- **WHY:** Guests reported the booking button not working; it worked for the owner and testers. Reproduced (emulated): button is inert with JS off; modal is clipped and not scrollable at 568×320.
- **BASELINE:** Gate flow = 3 taps (button, checkbox, Continue). `email_click` was the last observable step. No stable count of failed attempts exists.
- **EXPECTED_OUTCOME:** One tap opens the draft; guests without a mail app can copy the address.
- **PRIMARY_METRIC:** `email_click` per `/apply` and homepage session (GA4), plus fewer "button doesn't work" reports to Paul.
- **SECONDARY_METRIC:** `apply_click` no longer fires from hero/apply-page buttons (it still fires for nav/footer/pricing links); funnel reports must be read accordingly.
- **MEASUREMENT_WINDOW:** 28 days after deploy
- **7_DAY_RESULT / 28_DAY_RESULT / ACTUAL_RESULT:** —
- **STATUS:** PENDING
- **NOTES:** The explicit Terms checkbox is gone; the Terms link is now an advisory line next to the button. Wade/Clarisa/Paul should confirm they are comfortable with that. Real-device and in-app-browser taps still need a human check (see PR description).

### DG-2026-007 — Automatically hide expired retreat windows
- **DATE:** PROPOSED (2026-11-15)
- **CHANGE:** Removed the expired card and moved the remaining dates to `src/lib/retreat-windows.ts`. Add future approved windows there in chronological order using ISO dates. The homepage filters on each request and offers a link to Paul when no windows remain.
- **CATEGORY:** content-integrity
- **HYPOTHESIS:** Filtering against the current calendar date in Lima will remove expired cards without a deployment at each date boundary.
- **BASELINE:** One expired window on production on 2026-11-15, detected by Site Health.
- **EXPECTED_OUTCOME:** Windows remain visible through their last day in Lima and disappear the following day.
- **PRIMARY_METRIC:** Zero expired windows reported by the daily `AVAILABILITY_DATE_FRESHNESS` check.
- **MEASUREMENT_WINDOW:** Daily after deployment.
- **STATUS:** PENDING

### DG-2026-006 — Production health watchdog + browser tests
- **DATE:** PROPOSED (on merge of the site-health PR)
- **CHANGE:** Daily deterministic production check (`scripts/health-check.ts`, `.github/workflows/site-health.yml`) that opens/updates one `site-health` GitHub issue; Playwright desktop + mobile suite in CI.
- **CATEGORY:** engineering
- **HYPOTHESIS:** If a deterministic watchdog runs daily, a defect like an expired availability window is detected within 24h instead of by a person noticing.
- **WHY:** The expired Aug 31 – Sept 26 window stayed live on 2026-09-30 and was found by manual audit; CI only tested localhost.
- **BASELINE:** No scheduled production monitoring existed (2026-10-05).
- **EXPECTED_OUTCOME:** Any watchdog FAIL on production produces exactly one open issue within 24h; recovery closes it.
- **PRIMARY_METRIC:** Time from defect appearing to issue opened (target ≤ 24h).
- **SECONDARY_METRIC:** False-alarm count (target 0 per 28 days).
- **MEASUREMENT_WINDOW:** 28 days from first scheduled run
- **7_DAY_RESULT / 28_DAY_RESULT / ACTUAL_RESULT:** —
- **STATUS:** PENDING
- **NOTES:** Verify the issue behavior once with a manual `workflow_dispatch` after merge (see docs/site-health/README.md).

### DG-2026-005 — Redirect www.dreamglade.com to dreamglade.com
- **DATE:** 2026-10-05 (PR #25)
- **CHANGE:** Permanent 308 redirect from `www` to the apex host, path and query preserved.
- **CATEGORY:** seo
- **HYPOTHESIS:** If only one host serves content, Google consolidates signals on `dreamglade.com` and duplicate-host URLs leave the index.
- **WHY:** Run D audit (2026-09-04) found `www` serving 200 as a duplicate host.
- **BASELINE:** `www` returned 200 (2026-09-04). Search Console duplicate/"alternate page" counts for www: UNKNOWN (needs Search Console).
- **EXPECTED_OUTCOME:** `www/*` → 308 → apex; www URLs fall out of Search Console reports.
- **PRIMARY_METRIC:** Watchdog `WWW_REDIRECT` = PASS.
- **SECONDARY_METRIC:** Number of www URLs indexed (Search Console → Pages).
- **MEASUREMENT_WINDOW:** primary: continuous (daily); secondary: 28 days
- **ACTUAL_RESULT:** Primary verified on production 2026-10-05 (308, `/faq?health=1` preserved).
- **STATUS:** SUPPORTED (primary). Secondary PENDING Search Console baseline.

### DG-2026-004 — Single source for the Google review count ("180+")
- **DATE:** 2026-10-05 (PR #25)
- **CHANGE:** Review rating/count moved to `FACTS.reputation.google`; displayed conservatively as "180+".
- **CATEGORY:** content-integrity
- **HYPOTHESIS:** If the number lives in one place and is rounded down, it cannot drift between pages or overstate reviews.
- **WHY:** "182" was hard-coded in several places; a newer audit saw ~192 but it was unverified.
- **BASELINE:** 3 hard-coded copies of "182" in page components.
- **EXPECTED_OUTCOME:** Zero hard-coded copies; every page shows the same value.
- **PRIMARY_METRIC:** Occurrences of the old hard-coded count on production = 0.
- **ACTUAL_RESULT:** 0 (production crawl 2026-10-05; "180+" shown 4× on `/`, and on `/apply`).
- **STATUS:** SUPPORTED
- **NOTES:** The exact current Google count still needs owner confirmation. No rating/review schema was added.

### DG-2026-003 — FAQ: separate "travel alone" from "show up unannounced"
- **DATE:** 2026-10-05 (PR #25)
- **CHANGE:** "Can I come on my own? — No" → "Can I just show up without applying first?" (page, FAQPage JSON-LD, `/md/faq`).
- **CATEGORY:** ai-visibility
- **HYPOTHESIS:** If the question no longer reads as an exclusion, AI answers stop implying DreamGlade refuses solo travelers.
- **WHY:** The old Q/A pair contradicted the solo-women FAQ when extracted out of context.
- **BASELINE:** UNKNOWN — no AI-visibility run has measured this specific misreading yet.
- **EXPECTED_OUTCOME:** In the next AI-visibility run, 0 of N answers state or imply solo travelers are not accepted.
- **PRIMARY_METRIC:** Count of answers implying solo travel is not allowed (from a solo-travel prompt, to be added to the fixture).
- **MEASUREMENT_WINDOW:** 28 days (engines re-crawl slowly)
- **STATUS:** PENDING
- **NOTES:** Needs a solo-travel prompt added to `prompts.json` before it can be measured. Do not claim success from a single run.

### DG-2026-002 — Next.js 16.3.8 security patch
- **DATE:** 2026-10-05 (PR #25)
- **CHANGE:** `next` 16.3.1 → 16.3.8, `sharp` and lockfile refreshed; CI now blocks on production-dependency audit and reports dev-only audit non-blocking.
- **CATEGORY:** security
- **HYPOTHESIS:** n/a (engineering fix). Expectation: no high/critical advisory in production dependencies.
- **WHY:** `npm audit --omit=dev` reported a critical Next.js RCE advisory range and a high `sharp` advisory.
- **BASELINE:** 1 critical + 1 high + 1 moderate production findings (2026-09-30).
- **EXPECTED_OUTCOME:** `npm audit --omit=dev --audit-level=high` exits 0.
- **PRIMARY_METRIC:** that command's exit code, in CI on every PR/push.
- **ACTUAL_RESULT:** 0 vulnerabilities (CI run 37320392643; main 2026-10-05).
- **STATUS:** SUPPORTED
- **NOTES:** 5 dev-only highs remain (`braces` chain via eslint-config-next); no patched `braces` exists. Fix when one ships.

### DG-2026-001 — Remove expired availability window and protect against recurrence
- **DATE:** 2026-10-05 (PR #25; protection ships with DG-2026-006)
- **CHANGE:** Removed the "Aug 31 – Sept 26, 2026" card; first displayed window is now Oct 19 – Nov 14, 2026.
- **CATEGORY:** content-integrity
- **HYPOTHESIS:** n/a (bug fix). Expectation: no expired availability window is ever displayed.
- **WHY:** The window was past (today 2026-09-30) but still presented as a retreat window.
- **BASELINE:** 1 expired window displayed (production, 2026-09-30).
- **EXPECTED_OUTCOME:** 0 expired windows displayed.
- **PRIMARY_METRIC:** Watchdog `AVAILABILITY_DATE_FRESHNESS` stays PASS.
- **SECONDARY_METRIC:** Runway: days until the last displayed window ends (WARN below 60).
- **MEASUREMENT_WINDOW:** continuous (daily)
- **ACTUAL_RESULT:** PASS on production 2026-10-05 (11 windows; last ends in 432 days).
- **STATUS:** SUPPORTED
- **NOTES:** Dates themselves still come from Wade/Clarisa; nothing was invented.
