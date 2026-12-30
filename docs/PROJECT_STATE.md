# Cheshire Today — Current Operational State

> - **Status:** Concise operational source of truth; Version 1 is complete and the current stage is production hardening, QA and evidence-led reliability monitoring
> - **Operational authority:** This file, governed by [Project Master](PROJECT_MASTER.md)
> - **Primary branch:** `full-scrape-prod`
> - **Application baseline:** `3d1f2f5ff37a2ed467d56242c2783b21c359f49f` (`Make article body URLs clickable safely`)
> - **Last repository reconciliation:** 26 November 2026, isolated portrait article-card presentation verified offline; uncommitted, independent review/release pending. Earlier dated checkpoints remain historical evidence.
> - **Production-verification status:** Owner-supplied production baseline and fresh remote `full-scrape-prod` both identify `3d1f2f5ff37a2ed467d56242c2783b21c359f49f`. Render was not accessed for this offline card correction; no new deployment or live-device acceptance is claimed. Existing memory, indexing and other QA qualifications remain open.
> - **Historical archive:** [Privacy-safe Project State archive](ARCHIVE/PROJECT_STATE_REDACTED_2026-08-06.md)
> - **Project master:** [Project Master](PROJECT_MASTER.md)
> - **QA register:** [QA Master](QA/QA_MASTER.md) and [Open Findings](QA/OPEN_FINDINGS.md)
> - **Roadmap:** [Roadmap Master](ROADMAP_MASTER.md)

## 1. How to use this file

This is Cheshire Today's current operational source of truth.

Read [Project Master](PROJECT_MASTER.md) first and this file second at the start
of every engineering, editorial, operational, SEO, newsletter, social or
commercial session.

This file contains only current operating state, protected boundaries, active
milestones and priorities. Detailed architecture, QA, decisions, history,
production incidents and roadmap evidence belong in their linked records.

The pre-rebuild state, including historical session logs and resume prompts, is
preserved for the repository in the [privacy-safe archive](ARCHIVE/PROJECT_STATE_REDACTED_2026-08-06.md).
The byte-exact source archive remains unchanged locally and excluded from Git; its
hash is registered in [Source Register](HISTORY/SOURCE_REGISTER.md). Chronological
history is maintained in [Engineering History Master](HISTORY/ENGINEERING_HISTORY_MASTER.md).

Do not append chat transcripts, historical checkpoints or temporary resume
instructions to this file.

## 2. Current repository state

### 26 November 2026 — natural-ratio portrait photographs in article cards (local only)

An isolated worktree at `3d1f2f5ff37a2ed467d56242c2783b21c359f49f`
uses a small shared `ArticleCardImage` helper in CompactArticleCard,
TopStoriesGrid and RelatedArticles. At the owner's request, natural-ratio,
full-image-width presentation supersedes the earlier local fixed-frame
containment prototype before commit. The helper now owns each existing image
frame (not an additional wrapper). Portrait frame and image height follow the
verified intrinsic aspect ratio at the existing responsive image width, without
cropping, stretching or empty side panels. Portrait image hover zoom is disabled.
Landscape cover, zoom and frame geometry remain unchanged. Rounded corners,
text, links, native loading and accessibility contracts are retained. Homepage
`toCard`, LeadSection and both article-page More Stories mappings retain dimension
metadata. HeroStoryCard and its accepted responsive presentation are unchanged.

Only positive safe-integer dimensions matched to the exact displayed image URL
are trusted. The already-loaded image's intrinsic dimensions handle legacy
records and transformed image URLs, overriding metadata when necessary. Source
replacement invalidates the prior orientation and loading/error state; obsolete
load/error events cannot change the new image. Existing Compact fallback and
missing-image frames are preserved. No additional image fetch, API request,
database work, dependency, article rewrite or scheduler change is added. Known
portrait dimensions reserve the ratio before loading. Legacy orientation is
unknown until load, so those frames can grow at that point; zero layout shift is
not claimed without metadata. Portrait cards intentionally have variable heights.
No height cap or equal-height rule crops their photographs to conceal that trade-off.

Verification: the preceding fixed-frame prototype passed independent local review
with 214 tests; it is not the currently requested presentation. The revised 10
focused suites pass all 223 cases, including alternate portrait ratios, intrinsic
ratio precedence, empty frames, metadata forwarding, source replacement, stale
events, cached images, fallback, navigation and unchanged hero controls. The
existing fallback assertion still checks the live replacement image rather than
a detached old DOM node. The new frontend production build passes with existing
Node/Browserslist warnings; generated output stays outside the worktree. No
dependency or global CSS change is introduced.

Offline browser comparison of actual baseline/candidate components and built CSS
passes 168 revised cases: eight card variants, verified portrait/legacy portrait/
landscape, at 320, 390, 430, 640, 768, 1024 and 1440px. Landscape geometry and
fit/zoom match the baseline. Portrait widths are unchanged and frame/image boxes
match the complete photograph's natural ratio; no horizontal overflow occurs.
At 390px the local original 640x800 Delamere photograph shows all four people,
including heads and feet, across all eight variants. Mobile Latest thumbnails
are 88x110 (formerly 88x90); Top Stories 112x140 (formerly 112x84); related sidebar
80x100 (formerly 80x56). The full-width editorial fixture is 356x445 (formerly
356x222.5), so longer cards and unequal grid heights are an explicit trade-off,
not unchanged-density acceptance. These are synthetic-data browser checks, not
live iPhone Safari or production acceptance. No commit, push or deployment;
original unfinished work and protected metadata remain preserved, and the paused
scheduler worktree is not accessed. Independent review of this revision is next.

### 25 November 2026 — bare article URLs (local only, review pending)

An isolated worktree at the verified production reference `9bb8e5ee` extends only
the public article renderer's existing link tokenisation. Bare HTTP/HTTPS and
`www.` addresses now become escaped anchors; `www.` destinations use HTTPS.
Existing named Markdown links, contextual guide limits/flags and paragraph rules
are preserved. Editorial links work with inline guides enabled or disabled.
Raw HTML remains escaped, unsafe/embedded schemes and credential-bearing bare URLs
remain inactive, trailing sentence punctuation is retained outside links, and
balanced URL parentheses/query strings are retained. Bare links use the existing
external security/relationship attributes plus anywhere wrapping. No stored
article, import sanitisation, backend, dependency, scheduler or SEO-owner change.

Verification: 36 expected RED failures / 34 controls preceded implementation;
70 link tests and 38 article/layout controls then passed. The isolated article
canonical-metadata case also passed. The wider metadata suite encountered the
already documented `QA-MAINT-002` missing `selectHomepageGuides` mock and cascading
metadata failures (8 failures / 6 passes); it was not modified or claimed GREEN.
Production frontend build passed with existing Node/Browserslist warnings and
output outside the worktree. Actual renderer output plus built CSS passed six
offline browser cases (320/390/768px, guides on/off): scroll width equalled viewport
width, all four expected anchors were present and no nested anchors occurred.
This is local browser-fixture evidence, not live iPhone Safari acceptance.

Independent review then reproduced truncated apostrophe-containing paths/queries
and inactive colon-adjacent URLs. The targeted local boundary correction retains
embedded straight/typographic apostrophes, trims closing quotation/sentence marks,
and accepts ordinary colon-ended prose labels without admitting embedded unsafe
schemes. New regressions first produced 24 expected RED failures / 92 passes;
all 116 link cases and 38 article/layout cases now pass (154 total). Existing
Markdown, contextual-link, credential, HTML-escaping and feature-flag assertions
remain intact. The new production build passes; its source map matches the exact
renderer and its CSS is byte-identical to the prior build. Prior mobile-fixture
markup also remains byte-identical for both flags. No fresh live-device claim.
The independent review separately reproduced the same 8 metadata failures / 6
passes on clean `9bb8e5ee`, confirming historical `QA-MAINT-002` attribution.
That harness is unchanged and was not rerun for this boundary correction.
Independent review of this corrected snapshot remains required.

Previously stripped imported URLs cannot be recovered; unsupported relative
Markdown and raw HTML remain text. Original unfinished work, protected metadata
and paused scheduler work are preserved. Independent review is required before
any separately authorised commit or release; no production mutation occurred.

### 25 November 2026 — responsive full-width portrait hero photographs (local only)

Isolated work is based on supplied production reference `35dbcc95d87769a6abea1c515a9fa8b258623a59`
and the matching local origin ref. Original unfinished work and the paused
scheduler-ownership worktree are not modified. No production verification or
deployment is claimed.

The Delamere Manor hero uses a 640x800 portrait photograph. The earlier local
top-alignment and wide-frame containment attempts are superseded before release.
Below 768px, the portrait frame now adopts the source aspect ratio at the full
available width. A full-size, centred proportional image fills that matching
frame without side panels, stretching or edge cropping. Rounded corners remain.
The existing 1.025 hover zoom scales the complete mobile portrait frame and photo
together, rather than cropping an enlarged image inside a fixed frame. Its bottom
shade remains hidden. At 768px and above, original 4:3 centred cover rendering,
image-only hover zoom and shade are restored. Landscape/square/unknown images
retain their existing 21:10 mobile and 4:3 larger-screen cover presentation.
Dimensions are associated with the source URL so replacement images cannot
inherit the previous portrait mode. Loading priority, accessibility, image-error
hiding and editorial text/layout rules remain unchanged. No article data, source
URLs, image files, dependencies or unrelated components change.

The initial local commit `2924a8ae03befe3ec465ec446821e88b6a96e19c` supports
intrinsic width/height props and cached browser dimensions, but the homepage supplied
none. Independent cold-load review reproduced a 277.03px headline movement as its
358x170.47px fallback frame grew to 358x447.5px. The offline metadata correction
below addresses that defect only where matching dimensions are available beforehand.
The full-width portrait intentionally increases mobile hero height and moves later
content down rather than making the photograph a small inset.

**Dimension metadata correction — local, uncommitted.** The existing Admin preview
captures natural width/height from its already-loaded image. Optional
`image_dimensions={url,width,height}` metadata uses strictly positive safe integers
and the exact resolved image URL. Delayed old-preview loads cannot attach a
measurement to a different current URL; changing the image clears the form's
measurement. Normal unrelated edits preserve valid existing metadata. The existing
create/update handlers validate the optional object, discard mismatched metadata,
and unset stale dimensions when resolution changes the image. No new image fetch,
database lookup, dependency, migration, import change or backfill is introduced.
All four existing homepage candidate projections include the optional object;
HomePageV1 passes only well-formed URL-matching dimensions to the unchanged hero.
Missing/invalid metadata follows the existing legacy path. Image bytes changed
externally at an unchanged URL can invalidate prior measurements; they are not
cryptographically verified by the server.

**API read-boundary correction — local, uncommitted.** Independent review found
that raw stored metadata could pass through the homepage response despite being
rejected by the existing validator. Seven response-normalisation lines now reuse
`matching_article_image_dimensions` before serialisation: valid matching values
are retained, while malformed, missing/invalid-size and URL-mismatched objects are
omitted without rejecting the article or writing to storage. No query, image fetch,
ordering, pagination, editorial rule, Admin behaviour or frontend styling changes.
Seventeen real-ASGI-route cases use synthetic Mongo fixtures; 15 invalid-response
cases failed RED while valid/legacy controls passed, then all passed GREEN. Full
focused verification for this correction: 87 backend and 73 frontend tests passed.
The previously documented historical equality guard remains deselected, not edited.
Frontend source/build evidence and recorded portrait/landscape geometry remain
unchanged; no build or visual investigation was repeated for this backend-only fix.
Independent review and separate commit/release approval remain required.

New verification: 90 focused frontend cases and 20 offline production-body backend
cases passed. Related homepage/manual-save controls passed 52 cases; the historical
whole-server/frontend equality guard against `73cdf41` was deselected, not weakened,
because later accepted changes already supersede that scope. The Local projection
contract adds only the new metadata field and checks response preservation.
Production build passed using installed dependencies with output outside the
worktree. Existing React/Browserslist and Python deprecation warnings remain.

A deterministic local image-response barrier verified unloaded natural dimensions
of 0x0 before explicit release. At 390px, supplied 640x800 dimensions reserve
358x447.5px both before/after loading; a 600x900 portrait reserves 358x537px.
Both produce zero headline movement. A 1200x675 landscape retains its
358x170.47px frame and zero movement. The metadata-free portrait control still
produces 277.03px movement. Portrait 767px and portrait/landscape 768/1440px
checks retain expected ratios with no horizontal overflow or image-load movement.
This measures component geometry, not complete-page CLS or live Safari behaviour.
Legacy articles, including Delamere Manor, are not claimed fixed until a separately
approved normal Admin edit loads the correct preview and saves its measurements.
No production article was read or changed; no commit, push or deployment occurred
for this metadata correction. Paused scheduler work and QA-OPS-001 remain untouched.

Initial responsive-image verification: three assertions were RED against the contained version; all 14
component cases pass after the correction. Coverage includes known/cached/invalid
dimensions, source replacement, landscape/square/unknown dimensions and safe image
failure. The established production build passes using installed dependencies,
with generated output outside the worktree. The pre-existing React development
`fetchPriority` warning and stale Browserslist-data notice remain; no package update
or unrelated warning correction was attempted.

An isolated browser fixture renders the actual component with built production
CSS and a local copy of the unchanged photograph, with external requests blocked.
At 390px, the complete photograph and all four people's heads and feet are visible
at 358x447.5px, without side panels or horizontal overflow. The settled 1.025 mobile
hover preserves the entire image; its frame and image boxes remain identical.
At 767px, the frame is 735x918.75px, also without horizontal overflow. Portraits
retain original 4:3 centred cover/shade behaviour at 768/1024/1440px, including
image-only zoom at 768px. The 1200x675 landscape control retains centred cover,
shade and original ratios at 390/767/768/1024/1440px, with no horizontal overflow.
This is local component/browser verification, not live iPhone Safari acceptance.
The rule uses intrinsic dimensions, not image editing or face detection. Separate
review and release approval remain required; no commit, push or deployment occurred.

### 17 November 2026 — Archive AI-review persistence PENDING

The approved historical reconciliation establishes saved Archive risk review as
an existing metadata-only operation. At reviewed baseline `fb5fc4b`, lookup can
resolve `archived_articles`, but the writer targets only `articles` and can return
success after matching nothing. Legacy archived records still in `articles` are
distinct from archive-only storage. Existing local evidence is **two valid RED
cases and six passing controls**, not rerun for this documentation amendment.
No previous equivalent fix or deliberate retention decision was found in available
reachable history. Existing storage provenance can be reused without a new framework.

Backend correction is **PENDING — NOT IMPLEMENTED OR ACCEPTED**. Any correction
must update review metadata only in the resolved existing collection, require an
acknowledged match, allow matched-but-unmodified success and fail safely on target
loss without upsert, cross-collection fallback, restore, publication or content
changes. Independent review and separate implementation/release authority remain
required. The local frontend refresh GREEN is not accepted on mocked Archive
persistence alone. No application/test/production operation or release occurred
for this amendment; **QA-OPS-001 remains HIGH OPEN** without a memory-benefit claim.
See [history and evidence](HISTORY/ENGINEERING_HISTORY_MASTER.md#17-november-2026--archived-ai-review-persistence-reconciliation)
and the [distinct P2 finding](QA/OPEN_FINDINGS.md#admin-archive-saved-review-persistence--p2-open).

### 17 November 2026 — Admin saved-risk-review refresh correction PENDING

The owner approved recording the historical investigation, not implementation
or release. Actual remote `full-scrape-prod` was verified at
`fb5fc4bc277b7571ddf0dc9415f9aae99dd33cc7`, a documentation-only successor to
the application baseline above. No fresh Render Live verification is claimed.
This four-file documentation amendment is isolated from the original `b25bc92b`
checkout and its protected unfinished work; no commit or deployment occurred.

Successful saved AI risk reviews still invoke the broad dashboard loader,
unnecessarily reloading subscribers. Earlier selective article refresh work was
not a fix for this exact path; no documented failed/reverted exact correction
was found. This is confirmed Admin inefficiency, not a proven leak or cause of
persistent RSS growth. **QA-OPS-001 remains HIGH OPEN.**

Prospective work is **PENDING — NOT IMPLEMENTED OR ACCEPTED**: focused offline
RED coverage, minimal article-only refresh/state update, related frontend
regressions/build and independent review, followed by fresh production-baseline
checks and separately authorised release gates. Preserve authentication,
initial/explicit dashboard loading, post-unsubscribe refresh, subscriber
lifecycle/history, article context and draft-only editorial safeguards.
See the [history and exact gates](HISTORY/ENGINEERING_HISTORY_MASTER.md#17-november-2026--admin-saved-risk-review-refresh-reconciliation)
and [related QA observation](QA/OPEN_FINDINGS.md#17-november-2026--related-admin-refresh-inefficiency-correction-pending).

### Current acceptance — 12 November 2026, homepage Latest completeness

**Production checkpoint.** `full-scrape-prod` is at
`b69fc844f6a78e77ec5f1b1473da1fa61c434e78`, parent
`73cdf41652421dab946004302586bb09c779b11a`. Render service
`srv-d5virmm3jp1c73c9d6tg` is Live on `dep-dbr1v8m8bjmc7395b470`;
the dashboard was independently observed and the owner accepted the release.
The actual remote branch was reverified at the same SHA for this documentation
closure. The original checkout remains at `b25bc92b` with unrelated unfinished
work preserved; this documentation update is isolated and uncommitted.

**Closed defect and contract.** Missing `created_at` values buried recent
eligible Local articles before the homepage's 100-candidate cutoff. October's
`9928b243` Local category chronology correction deliberately left homepage
retrieval unchanged; that was a separate accepted scope. Only the exact homepage
Local candidate read now sorts by valid UTC-normalised BSON Date/ISO `created_at`,
falling back to valid `publishedDate` when creation is missing/invalid. If neither
date is usable, the key is null/last. Ascending `_id` resolves ties before the
unchanged limit of 100. The internal key is projected out.
No stored-date rewrite, backfill, migration, new index or editorial-policy change.
UK/force-live retrieval, API schema, allocation, Latest publication-date ordering,
Hero exclusion, deduplication and layout remain unchanged. Preserve the 40/40/20
editorial strategy; Latest remains newest-first without category rotation.

**Verification.** 92 targeted tests passed (32 new/60 existing, 4.00 seconds,
five existing dependency/deprecation warnings); independent review, syntax and
whitespace checks passed. Before release, one authorised exact-pipeline Atlas
`executionStats` explain reported cursor-stage execution of 10 ms, 1,010 documents and
727 index keys examined, 100 candidates, estimated sort data of 113,142 bytes,
zero spills/usedDisk=false and cleanup PASS. maxTimeMS=2000, allowDiskUse=false,
verified TLS and disabled retries were preserved. These are not new measurements
or tests performed by this documentation update.

**Live acceptance — PASS.** Each public feed was read once: homepage HTTP 200 / 79
articles; Local category HTTP 200 / 30. All ten previously missing IDs were in both.
On connected iPhone Safari, seven appeared in expanded Latest; three older
articles correctly fell outside its 36-story window. All 36 cards matched unique
API records in non-increasing publication order, with displayed dates from
12 November 11:20 to 6 November 15:30. The active Santa's sleigh Hero was absent;
no duplicate IDs.
See [Engineering History](HISTORY/ENGINEERING_HISTORY_MASTER.md#12-november-2026--homepage-local-effective-date-completeness-correction)
for the ten-ID evidence and [Production Timeline](PRODUCTION_TIMELINE.md#12-november-2026--homepage-latest-completeness-production-acceptance)
for the deployment record.

**Limits of closure.** Only the homepage Local candidate-completeness defect is
closed. The one-query measurement is not an HTTP benchmark, peak-RSS measurement,
concurrent-load test or proof of 2 GB Render memory safety. Computed-date scanning
remains collection-proportional; maxTimeMS is not an end-to-end HTTP deadline.
Broader QA-PERF-001 latency, QA-OPS-001 memory and existing search/indexing,
newsletter and other QA statuses remain unchanged. No new diagnostic framework
or repeat investigation is authorised by this closure.

### Historical handover — 29 October 2026, Stage 2Z-DC

**Identity and strategy.** Cheshire Today is an established local publication:
40% Cheshire local news, 40% business/finance/property, 20% AI/technology.
Priorities are affiliate-first monetisation, Facebook acquisition, newsletter
growth, SEO/authority and sponsor readiness with a clean, non-intrusive reader
experience. Avoid crime-heavy or weak national filler, exaggerated headlines,
intrusive advertising and unnecessary infrastructure work.

**Repository and production.** Repository root is
`~/Downloads/CT29january26-new-website-migration`, branch `full-scrape-prod`.
Application HEAD and actual remote were verified equal at
`cf3431c119c95049976f9d586db8b68cebc68f40` before this documentation commit;
tracked tree/index were clean. A later documentation-only local commit may be
ahead of that application SHA: verify rather than hard-code its identity.
Owner confirms the same application SHA Live on service `srv-d5virmm3jp1c73c9d6tg`.
Final deployment ID is not verified. Final instance supplied for acceptance was
`srv-d5virmm3jp1c73c9d6tg-6bfcd94746-bvrc7`; public API responses do not prove it.

**Completed.** Separate reviewed commits/release sequence:
`23079ccc317b2a77455dbf8f568fcbb9c1f0163d` (process-local observability),
`9928b243a0ca315524077d102f0a95f4d97e9072` (Local mixed-date chronology), then
`cf3431c119c95049976f9d586db8b68cebc68f40` (Local shared editorial eligibility).
All were pushed separately using explicit non-force SHA refspecs; no manual
deployment/job was triggered. CN independent review approved the final local
correction; CO committed it. CY/DB public API acceptance passed. Detailed
chronology, rejected diagnostic claims and QA provenance are in Engineering
History; deployment evidence is in Production Timeline.

**Acceptance evidence.** Owner reports eight scheduled jobs, accepted authenticated
active-operations HTTP 200/private-no-store, valid process-local counters, and no
unexpected restart/OOM/failed deployment at final acceptance. Agent directly
observed unauthenticated endpoint 401; authenticated checks were owner-performed.
DB made exactly two sequential public Local requests (skip 0/5, limit 5,
with_total=true): HTTP 200 at 1.040/0.848 seconds, five records each, eligible total
256, ten distinct IDs in descending normalized chronology, all passing the shared
helper on returned metadata. No 500/503 in that sample. This does not identify
the excluded records or prove every exception, tie or hidden/archive case.
Latest chronology baseline was 1.010/0.697 seconds, total 259. No performance
trigger fired. Recovery baseline is chronology commit `9928b243`, Render deployment
`dep-dbhqj6i9lscs73a6ban0`; rollback needs separate approval and retained artifacts.

**Architecture and decisions.** React SPA, FastAPI `backend/server.py`, Motor/Mongo,
Render build/start and in-process APScheduler remain unchanged. CT-DEC-002/007/008
control changes, shared editorial policy and archive/owner safety. Local-only
normal retrieval uses UTC milliseconds, ascending `_id` ties, skip 0–599,
limit 1–30/default 20, skip+limit <=600. Exact eligible totals require a complete
metadata stream in batches of 250; <=30 IDs/bodies are retained/hydrated, with
visibility/locality and editorial revalidation and no refill. No date rewriting,
new index/schema, homepage allocation, shared helper, newsletter or cleanup change.

**Automation.** Article imports run at 06:00/12:00/18:00 Europe/London;
Daily Brief Mon–Sat 07:30; Weekly Sunday 09:00/10:00/11:00/12:00: eight jobs.
Existing locks, owner guards and fail-closed article-lock acquisition remain.
Never manually import/send to manufacture acceptance. Existing automation is not
authority for new manual publication or admin-only draft rewriting changes.

**Open risks and next priorities.** Full-population blocking sort, metadata
transfer and helper evaluation remain collection-proportional; concurrent-request
performance and long-term RSS are unverified. maxTimeMS=2000/allowDiskUse=false
are not a two-second HTTP deadline. Totals count eligible documents before
downstream title deduplication; concurrent changes may produce short pages.
Observability is always process_local/all_instances_covered=false; natural-job
counter lifecycle remains unobserved. Preserve older unrelated open findings.
The next planned checkpoints are 30 October 2026 06:00 import and 07:30 Daily Brief
(GMT); neither is marked completed without execution evidence. Prefer passive
natural-job memory/counter observation, then practical article discovery/growth
work. Do not restart the abandoned Docker benchmark/adapter work by default.

**Safe workflow / exact first action in a new chat.** Read Project Master and this
file, verify branch/HEAD/actual remote/status/index without reading protected
`AGENTS.md` or `docs/ARCHIVE/PROJECT_STATE_FULL_2026-08-06.md`. Determine current
time, then request existing privacy-safe owner logs for the next natural import
and Daily Brief if already run. Record only observed completion, memory and
counter evidence; do not trigger jobs. No release or production mutation is
authorised by this handover. Obtain explicit scoped approval for changes,
commits, pushes, deployments and recovery separately; inspect diffs and use
synthetic QA. Do not extract credentials or rely on broken browser attachment.

### Earlier implementation checkpoints (historical; superseded by handover above)

### Stage 2Z-CM — Local editorial eligibility correction (local, review pending)

The Local chronology metadata cursor now evaluates the existing shared editorial
helper before eligible pagination, counts the eligible sequence exactly, retains
at most 30 selected IDs, and revalidates eligibility after bounded hydration.
Metadata batches are 250; bodies are not projected into the sorting stream.
Dates, chronology, archive/locality predicates and other surfaces are unchanged.
Database sorting and exact-total evaluation remain collection-proportional; no
new performance measurement or production acceptance is claimed. The redundant
raw Local count was removed; other category/search/archive counts are unchanged.
The three historical resource cases now assert the exact eligibility projection,
streaming/batch bounds and unchanged body-hydration limits. Failure tests no longer
inject the removed count phase. Mid-stream timeout, unavailable and unexpected
failure cases already passed against CK and require no production error-handler
change; no genuine production RED is claimed for that already-safe condition.
Final isolated QA: 129 public-hub tests passed (32 warnings), and 238 adjacent
eligibility, Admin date, homepage, canonical/sitemap, Manual Review, newsletter,
cleanup and visible-cap tests passed (27 warnings), with no failures or skips.
Warnings include existing framework/datetime deprecations and gzip cleanup noise.
Independent read-only review is required before commit or release. Full-population
database sort/metadata transfer and production concurrency cost remain unverified.

- **Repository:** `CT29january26-new-website-migration`
- **Reconstruction branch:** `full-scrape-prod`
- **Historical 16 October application baseline:** `f70d5e26904357ab08661aab8b198cf096f608c2`
- **Historical deployed baseline:** `f70d5e26904357ab08661aab8b198cf096f608c2`; deployment `dep-db946t6k1f9s73eqf5ug` passed crawler-response production acceptance.
- **Historical application commit:** `Correct crawler indexing for archived articles`
- **Documentation reconciliation:** `109134b` committed the seven-file October reconciliation. The September UK investigation was followed by the separately bounded Stage A fix, not a general filter-policy relaxation. [Production Timeline](PRODUCTION_TIMELINE.md#5-october-2026--mixed-date-hotfix-production-acceptance) records the original failure, corrective deployment and completed natural-run acceptance.

The CT-DEC-021 acceptance record below is historical: that controlled acceptance
ran at `2f40374`, before later application and documentation revisions.

### 28 October 2026 — Stage 2Z-AO active-operation foundation (local only)

Repository baseline is `a5c80b2a00f8ffeca1901cdfc8ac96c327fb6f42`, with the
local origin tracking reference at `fe20ed42f69b6e0b5abe8d471ccf579820f9dde3`.
The Stage 2Z-AM/AN investigation established that schedules, stale locks and
terminal digest records cannot prove every operation has returned. The bounded
local implementation adds eight fixed operation counters covering the exact
28-entry-point `active_operations_v1` manifest: article generation/import and
maintenance, scheduled Daily/Weekly, manual newsletter/diagnostic sends, Admin AI
and provider-evidence ingestion. Same-task nesting counts once under the outer
operation; independent child tasks count separately. Tracking lasts through
persistence, cleanup, exception/cancellation handling and final return.

Authenticated `GET /api/admin/active-operations` validates actual wrappers and
HTTP route bindings before refreshing monotonic coverage age. Snapshots include
only fixed metadata, process/instance identity, UTC time and detached counters;
responses are private/no-store. Missing, unsupported, stale or unavailable
coverage returns unknown with `active_counts=null`. Diagnostic integrity failures
remain unknown for that registry instance and cannot interrupt or retry business
work. The existing scheduler-status response is unchanged. This is not a lock,
database registry or distributed heartbeat: `scope=process_local` and
`all_instances_covered=false` are unconditional. It cannot establish all-instance
inactivity, pending scheduler work, or coverage beyond the declared manifest.

The original Stage 2Z-AN 53 expected failures/one control pass are now **54/54
GREEN** without changing that test file. Additional endpoint, signature,
cancellation, Weekly final-persistence and AST-parity checks bring focused QA to
**90 passed**. The historical manual-campaign decorator snapshot permits only the
exact new diagnostic decorator while preserving every historical route/argument
assertion. All pre-existing top-level server function definitions, including
duplicate names, match the committed baseline after removing only the approved
tracking decorators. No business body, scheduler/lock, database/index, recipient,
provider-call, publication or cleanup decision changed. The scheduler operations
guide now reflects the already accepted `d8943e8` fail-closed lock behaviour.

Final local QA: **90 focused passed (13 warnings)** and **682 expanded adjacent
passed (36 warnings)**, with zero failures or skips. Existing warning categories
are framework deprecations, `utcnow()` and gzip cleanup warnings. Python
compilation and tracked/new-file whitespace checks pass. Synthetic Mongo settings
and mocked transports were used; new observability tests forbid socket connects.

Stage 2Z-AP independent review then found a P2 false-idle path: FastAPI executes
`route.dependant.call`, but validation checked only the module and `route.endpoint`
bindings. Stage 2Z-AQ reproduced six genuine RED failures with one normal-binding
control pass, including a real authenticated ASGI request suspended in mocked AI
work. Three added validation lines now also require the executable binding to be
the approved wrapper. Missing/replaced bindings invalidate coverage without
repairing routes or changing business execution; invalidation remains sticky
after restoration. All previous tests remain intact. Focused QA now passes
**97 tests (30 reported warnings)**; the expanded adjacent gate passes **682 tests
(36 warnings)**, with zero failures/skips. Compilation and whitespace checks pass.
The existing gzip cleanup warning also appeared during focused-run shutdown.
This correction remains local and requires independent read-only verification.

This work is **local, uncommitted and undeployed**. Independent read-only review
is required. No live production/provider/database operation was performed.
Production memory recovery remains unproven and the existing Nub fallback
acceptance limitations remain open. The foundation does not relax any release
gate or authorise a push, deployment, restart or manual job.

### 19 October 2026 — Stage 2P memory lifecycle correction and bounded observability (local only)

Persistent process RSS growth across four natural imports justified a bounded
engineering investigation, but did not by itself prove a leak. Local RED coverage
confirmed one concrete lifetime defect: the hybrid importer retained the active
and archived Mongo projection lists after deriving the scalar title, source-URL
and image indexes. The local correction now releases those two list references
before feed fetching; the scalar duplicate indexes remain authoritative and no
query, import, cleanup or publication rule changed.

Diagnostic-only checkpoints were also added around Weekly Roundup subscriber and
analytics materialisation, recipient selection, delivery preparation, message
rendering, provider return and function return. They expose only fixed phases,
bounded numeric counts, current/process-high-water RSS, traced Python heap and
elapsed time. A fixed-cardinality local-RSS Nub News summary now counts actual
inventory, loop, rejection, cap/budget, rewrite, routing and insertion stages
without titles, URLs, bodies, prompts or exception text. Neither diagnostic
changes newsletter delivery, Nub eligibility, provider calls or publication.

Stage 2Q independent review found that the projections were released before feed
fetching but remained live while the scheduled-run Editorial Similarity shadow
pool loaded. Stage 2R added a shadow-enabled lifetime regression, reproduced the
defect with the projection records still reachable at shadow-loader entry, then
moved the existing releases to immediately after scalar-index construction and
before shadow loading. The new regression confirms both active and archived
projection records are unreachable at shadow-loader entry while the scalar title
index still rejects a duplicate without insertion.

Local QA now passes **135 focused tests** and **440 adjacent tests with 12 existing
skips**; Python compilation and `git diff --check` pass. This work remains
**uncommitted and undeployed**. Production memory recovery is unproven, and Nub-
specific production acceptance remains **INCONCLUSIVE** until a qualifying natural
candidate reaches the observed guard. `python_heap_peak_mb` is cumulative since
tracemalloc began; it is not a per-import or per-newsletter peak. Independent
read-only review and later natural-run observation remain required.

### 15 October 2026 — bounded M53 locality correction implementation

The retained Chester Standard article about a Hunter Street collision in Liverpool
confirmed that a bare `M53` match could satisfy Local News specificity even when
the reported effects were confined to Wallasey/Kingsway and Queensway tunnels,
Birkenhead and the Moreton Spur–A59 section. The existing deterministic conflict
helper now recognises only the conjunction of a Liverpool collision/crash/incident,
an M53 reference and named Wirral-corridor evidence. Independent review found
that the first implementation could still be bypassed by an incidental sentence
such as “The M53 provides regional links towards Chester”. RED coverage reproduced
that bypass, unrelated Cheshire-service references and negated/speculative impact.
Independent pre-commit review then found a second blocker: an affirmative impact
attributed to Birkenhead or Wallasey and an unrelated Chester or Cheshire-service
reference could satisfy the former same-sentence co-occurrence rule. Two further
RED cases reproduced that defect. The bounded helper now requires an explicit
impact-to-Cheshire-locality construction, or a Cheshire locality followed by a
passive impact construction; independent words in separate clauses are insufficient.
Otherwise the candidate uses the existing
`locality_ambiguous_out_of_area` hidden Manual Review path before generation and
at final validation. `M53` remains an accepted locality term; Ellesmere Port,
Hooton and explicit named Cheshire-service impacts remain eligible when the text
confirms they were affected. Negated, speculative and background-only mentions
do not establish material impact. The prior Heswall/Wirral Council/Chester Road
rule is unchanged. This remains a deliberately bounded lexical rule rather than a
general geographical or grammatical parser; affirmative impacts expressed outside
the supported word order may conservatively require human review, and differently
worded future cases may require another evidence-led test.

Pre-commit verification: the review-blocker matrix first produced **4 intended
failures / 2 passes**, then passed **6/6** after the first correction. Phase 4's
two impact-attribution cases then failed RED **2/2** and passed GREEN alongside
four complete-conjunction positive controls (**6/6**). The full locality file
passed **33 tests**; the combined locality/feed/Manual Review/hybrid regression
gate passed **129 tests**; an additional RSS/synchronised/import guard gate passed
**44 tests**. Python compilation and `git diff --check` passed.

The correction was committed as `9b529ca4f0dbd91b7fd4a4bdbb02c7105234c6df`
and deployed as `dep-db8a8trm8hqs73bvfi4g`, becoming Live at approximately
11:04 BST on 15 October. The first natural run began at 12:00 BST on instance
`p9hcp`, acquired `article_gen_2026101511` at 11:00:00.254 UTC, completed hybrid
import at 11:02:35.183, completed the wrapper at 11:02:38.021 and recorded the
final checkpoint at 11:02:44.013. Runtime was 164.01 seconds; final process RSS
was 317.3 MB, current RSS 318.1 MB, and Python heap current/peak 24.3/92.0 MB.
Category accounting was Cheshire 5, UK 3, Business 5, Tech 4 and Sports 0; the
wrapper's 28 total is importer accounting, not a public-visible article count.
No fatal error, OOM, restart, overlapping execution or cleanup anomaly was
observed. API health and the homepage returned HTTP 200.

**Production acceptance: PASS for deployment and natural-run operation.** No
fresh qualifying M53/Wirral candidate emitted `locality_ambiguous_out_of_area`
during the observed run, so this is not direct production proof of that exact
branch. Keep passive observation open until a naturally occurring nonduplicate
candidate exercises it; do not replay or manually import the archived example.

### 16 October 2026 — archived-article crawler indexing acceptance

The Halton duplicate investigation confirmed that the earlier Runcorn & Widnes
World article remained active while the later Cheshire Live report had already
been administratively moved to `archived_articles`. That later record exposed an
independent indexing defect: archive writers did not consistently preserve an
`archived=true` field, while crawler robots logic previously relied on that field
without considering collection provenance. No further editorial mutation was
performed.

`f70d5e26904357ab08661aab8b198cf096f608c2` made both crawler rendering paths
carry active/archive collection provenance into their shared robots decision.
Historical and administratively archived collection records now receive
`noindex, follow` even when the legacy flag is absent; active articles, hidden
Manual Review handling, canonical identity, routing, sitemap eligibility,
archive/restore operations and the established archived `force_live` exception
remain unchanged. Pre-deployment verification passed **148 focused and adjacent
regression tests**, Python compilation and whitespace validation. No migration or
historical data backfill was required.

Render deployment `dep-db946t6k1f9s73eqf5ug` started at 16:32:04 BST on 16
October, completed application startup at 16:35:18 and became Live at 16:35:23 on
instance `srv-d5virmm3jp1c73c9d6tg-f5b956b64-mh7jt`. API health returned HTTP
200 with a healthy response and the homepage returned HTTP 200. The archived
Halton control `6ad066713c925a1c4cde08c7` returned HTTP 200 at its final
self-referencing Mongo-ID canonical with
`noindex, follow, max-image-preview:large`. The supplied longer slug redirected
once with HTTP 301 to the existing bounded 80-character canonical slug; this was
expected canonical normalisation. The active Halton control
`6ace63f23b3f12b82f0b64f1` returned HTTP 200 without redirect, a self-referencing
Mongo-ID canonical and `index, follow, max-image-preview:large`.

**Production acceptance: PASS.** Startup was clean, expected scheduler jobs were
registered, and no startup traceback, OOM, restart loop, crawler-rendering error
or scheduler/archive anomaly was observed. A second distinct historical archive
missing `archived=true` and an archived `force_live` production record were not
independently available for runtime checks; both remain covered by automated
regressions, and no record was mutated to manufacture evidence. Google recrawling
remains pending. Do not request indexing or validation, and do not describe every
historical archive as individually production-verified.

### CT-DEC-021 production acceptance — 23 September 2026

**FUNCTIONAL PRODUCTION ACCEPTANCE COMPLETE — UPSTREAM QUERY-LOG PRIVACY GATE OPEN.**
The implementation chain was pushed and deployed at
`2f40374a136b4a03b5e2fbf97a5ea19fd1aaf92f`; Render Live, exact runtime SHA,
healthy HTTP 200, production Resend configuration and read-only authentication
HTTP 200 were confirmed. Local Mac transport credentials were not used for this
acceptance. Evidence is owner-supplied production observation, reconciled here
without repeating production operations.

- One prepared recipient, zero skips, one provider contact and one acceptance;
  Resend chunks: one successful, zero failed. Apple Mail receipt, native control,
  both unsubscribe headers, exact one-click value and passing DKIM covering both
  headers were verified.
- Native unsubscribe made the subscriber inactive. Original-credential inactive
  replay returned HTTP 200 with identity, version, preferences and management
  metadata unchanged. Human footer confirmation completed without email re-entry
  or a second email.
- Challenge-backed reactivation enabled all three newsletters, preserved identity
  and incremented version exactly once. The old direct credential then returned
  HTTP 401 with state unchanged. Active preferences save retained Daily Brief and
  Weekly Roundup, disabled Breaking News, preserved identity/version and rejected
  reuse of the consumed preferences link.
- A separate owner-controlled address, absent before signup, received the real
  welcome after one normal signup. Content/management links and absence of both
  native unsubscribe headers passed. No separate post-signup database assertion
  or manually verified exact welcome subject is claimed.
- Later `40304fc` changed only HTML/plain-text welcome coverage copy; 11 focused
  tests passed, 2,848 deselected, and diff whitespace passed. It was pushed after
  acceptance; the earlier delivered wording is not evidence for this later copy.

Detailed evidence and limitations: [Production Timeline](PRODUCTION_TIMELINE.md#23-september-2026--ct-dec-021-functional-production-acceptance).

- **Live subscriber identity/index gate: SATISFIED by read-only inspection.**
- Full production-configured migration dry-run scanned **14,266** subscriber records: **14,266 already valid**, zero IDs requiring assignment, zero malformed IDs, zero duplicate management-ID groups, zero token versions requiring initialisation, and zero final identity/version defects.
- Separate read-only live index inspection confirmed `newsletter_management_id_unique` exists on `newsletter_management_id` ascending with `unique=true`, `sparse=false`, and matches the repository's exact expected definition.
- The identity/index inspection itself modified no subscriber, ran no migration apply mode and created/altered no index; subsequent controlled acceptance mutations are recorded above.
- Read-only repository and Render configuration review found no material defect in the configured application-side one-click logging path: the newsletter access-log filter protects the `uvicorn.access` boundary, and no visible production environment override enabled TRACE logging or identified Sentry, OpenTelemetry, Datadog, New Relic or another request-wide APM integration.
- The production Render workspace is on the **Hobby** plan. Render exposes a separate **Request logs** source, but inspection requires Pro or higher; consequently the workspace cannot currently establish whether Render's upstream request logging retains query strings. No external log-stream/observability configuration was visible in the inspected service environment or Hobby workspace settings.
- **POTENTIAL QUERY LOG EXPOSURE remains open**: Render/proxy upstream query retention cannot be verified at the current plan/access level. During the stale-token acceptance request, client-side httpx INFO logging printed the token-bearing request URL in Render Shell. The credential was already stale, but this demonstrates a client logging exposure surface; no credential or URL is preserved here. Uvicorn filtering does not protect that client logger or upstream infrastructure.
- Functional gates above passed, not all production/privacy gates. No independent manual human/native token-string comparison is claimed. Replay evidence does not independently establish provider non-contact. QA accounting remains 18 findings: 7 unresolved, 2 repository-remediated, 9 production-verified; no new QA ID is created.

The intentional untracked/local-only set is limited to:

- `AGENTS.md`;
- `docs/ARCHIVE/PROJECT_STATE_FULL_2026-08-06.md` as excluded local preservation
  evidence.

The reconstructed documentation set is tracked. Verify the actual working tree at
every session start rather than inferring current modifications from this list.

Verify branch, HEAD, latest commit and working tree at every session start.
Preserve intentional untracked records and unrelated user changes.

### 6 October 2026 — bounded UK relevance and Admin Articles eligibility

- A shared binary public-eligibility helper now preserves the existing UK/local
  format and editorial exclusions while rejecting Scotland/Wales/Northern Ireland
  or named devolved-city stories that have no explicit UK-wide scope signal.
  The existing plural-aware `schools?` rule remains unchanged, and no broad
  defence/security exception was added.
- The public feed uses the helper for its primary and fallback pools. Existing
  ranking, interleave, dedupe and rank-dependent crime/incident caps remain
  separate and unchanged; `force_live=True` remains an explicit override.
- `/api/admin/articles` applies the same binary eligibility before pagination and
  total counting, while retaining the existing archived and Manual Review
  exclusions. Stored filtered records are not deleted or archived. Because
  crime/incident limits are rank-dependent rather than binary, this change does
  not reinterpret those limits for Admin.
- QA-first evidence: the three Scotland/Glasgow fixtures and Admin visibility
  fixture failed before implementation; focused verification passed 40 tests,
  and the broader public-feed/Admin/homepage/local-routing selection passed 158
  tests. Python compilation and `git diff --check` passed. No database, import,
  scheduler, frontend, newsletter or production operation was performed.
- Follow-up `b413282`: UK-wide rescue now requires an explicit nationwide
  phrase or existing national institution; bare incidental `UK`/`British`
  mentions no longer rescue devolved-city coverage. The exact production Glasgow
  wording failed before the patch; 41 helper tests and 43 combined helper/Admin
  tests passed afterward. Read-only production acceptance is recorded below.

### 30 October 2026 — Stage 2Z Scheduled Production Acceptance

Evidence provenance: the owner supplied the following verified production
execution and authenticated snapshot evidence. No production requests or jobs
were executed for this documentation update. This dated entry supersedes the
29 October handover's pending status for these two scheduled executions only;
all earlier history and broader monitoring qualifications remain preserved.
Production application baseline: `cf3431c119c95049976f9d586db8b68cebc68f40`.

**Scheduled article generation — PASS (initial production execution).**

- Scheduled 06:00 GMT; completed 06:02:15 GMT; reported duration 135.36 seconds.
  APScheduler reported successful execution.
- Hybrid import breakdown: 4 Cheshire, 0 UK, 1 Business, 5 Tech, 0 Sports
  (category subtotal 10). A separate generation summary reported 21 total.
  The difference between 21 and 10 remains an unresolved accounting distinction;
  neither figure is substituted for the other and no cause is inferred.
- Duplicate/short-article cleanup removed 0 and read 6,137 documents in each
  of two passes. Public visibility cap completed; ratio rebalancing was
  explicitly disabled. Some imported RSS candidates were hidden for Manual Review.
- Final RSS approximately 297.4 MB; reported Python heap peak 79.5 MB.

**Scheduled Daily Brief — PASS (initial production execution).**

- Scheduled 07:30 GMT; completed 07:45:28 GMT; reported duration 928.27 seconds.
  APScheduler reported successful execution.
- Sending path accepted 1,000/1,000 recipients. Recipient evidence persisted
  1,000/1,000; email send ledger persisted 1,000 rows. Digest result and completion
  persisted; batch cursor advanced to 1,895.
- Final RSS approximately 635 MB; reported Python heap peak 687.9 MB.
  Recipient tracking activity was observed after the send.
- These counts establish application-level sending-path acceptance and
  persistence, not final inbox delivery for all recipients. Tracking activity
  does not establish delivery or human readership for the entire audience.

Reported Python heap peaks are cumulative traced high-water values, not proven
per-job allocation peaks. RSS observations alone do not establish memory stability.

**Active-operation snapshot — PASS for current process-local idle.**

At 08:39:06 GMT, an authenticated production
`GET /api/admin/active-operations` returned HTTP 200, `status=known`, `reason=ok`,
`coverage_version=active_operations_v1`, with a fresh snapshot and negligible
coverage age. All eight active counters were integer zero:

- `article_generation`: 0
- `article_import`: 0
- `article_maintenance`: 0
- `daily_brief`: 0
- `weekly_roundup`: 0
- `manual_newsletter`: 0
- `admin_ai`: 0
- `provider_evidence`: 0

Instance: `srv-d5virmm3jp1c73c9d6tg-6bfcd94746-bvrc7`; process ID: 60.
`all_instances_covered=false`: this proves current process-local idle, not
deployment-wide idle. The historical counter increment/decrement sequence was
not directly observed, and the scheduler process identity was not independently
matched to this snapshot process. Long-term memory stability, concurrent-request
behaviour and restart continuity remain under monitoring.

**Conclusion:** both 30 October scheduled jobs passed initial production execution
acceptance; the current process-local idle-counter snapshot also passed. Broader
Stage 2Z long-term monitoring remains open; no deployment-wide coverage is claimed.

## 3. Current production architecture

### 30 October 2026 — mobile thumbnail-height experiment (local only)

Following physical-iPhone feedback, only the opted-in compact-card mobile image
box changes from 88x66 to 88x90. Width, object-cover crop, lazy loading and image
fallback remain; sm:w-auto/sm:h-auto and desktop 16:10 presentation are retained.
No card-height rule, padding increase or thumbnail enlargement outside the mobile
variant was added. Short image-dominated cards can grow by up to 24px; text-led
rows may already exceed the new image height. No measured density claim is made.
Category/location labels previously inherited overflow-wrap:anywhere from the
text wrapper. Their wrapping container now explicitly uses overflow-wrap:normal
and word-break:normal, with flex wrapping at normal boundaries rather than forced
mid-word splits. Headline wrapping remains independent. The 16px three-line
headline, complete link name, no-toggle decision, navigation and all allocation
rules remain. Header/Top Stories changes and HomePageV1 were hash-verified intact.
Focused/adjacent QA: 98 tests across nine suites passed; production frontend build
and git diff --check passed. Tests assert mobile 90px/desktop auto height,
object-cover, label wrapping rules and existing navigation/fallback contracts.
Actual Safari text enlargement, longest-label fit, image crop suitability and
row density still require owner device review; no pixel/overflow acceptance is
claimed from DOM tests. No commit, push or deployment was performed.

### 30 October 2026 — final mobile card simplification (local only)

The owner's final decision supersedes the Version B toggle experiment below:
remove Full headlines/compact-mode controls entirely. The 16px Playfair Display,
weight-600, 1.25-line-height contained horizontal mobile layout, 88x66 thumbnails,
complete metadata and three-line CSS clamp remain. Complete titles are retained
verbatim in the DOM and native-link accessible names. No expansion prop/state,
synchronization or controlled-grid IDs remain; HomePageV1.jsx again matches the
committed 3e7d1f8 baseline. Desktop styling and existing Header/Top Stories
accessibility changes are preserved. Article order, allocation, chronology,
reservations, API/backend and newsletter/commercial placement logic are untouched.

Punctuation inspection found no headline-prefix ellipsis injection or headline
pseudo-element in the inspected component/styles. The existing aria-hidden bullet
separates category and location; headline ellipsis is browser-generated by CSS.
The specific owner-observed mark cannot be identified without the rendered
example. No title, punctuation or article data was changed to mask it.

Focused/adjacent QA: 98 tests across nine suites passed, including complete titles
with punctuation, full link names, no nested controls, MemoryRouter navigation to
the expected story URL, missing/failed images and unchanged Show more/commercial
placement contracts. Production build and git diff --check passed; existing React
fetchPriority warning remains. Actual Safari ellipsis/overflow, enlarged-text
readability, screen-reader behaviour and desktop visual parity remain device
checks. With no reveal control, readers must open the story to see the complete
visible headline when clamped; DOM/link-name preservation is not proof of overall
accessibility conformance. No commit, push or deployment was performed.

### 30 October 2026 — accepted Version B integrated locally (not released)

The owner accepted the isolated 16px contained-column preview with three-line
ellipsis and a Full headlines control. This local implementation supersedes only
the compact-card float prototype below. Opted-in homepage cards use 88x66
non-shrinking thumbnails, a 12px gap and a contained text column; headlines retain
Playfair Display/weight 600 with proportional 1.25 line-height. Complete titles
remain in the DOM and are explicit native-link accessible names. Mobile headlines
default to three lines; an outside-link button in each affected list section
controls one shared Full headlines state, with aria-pressed and controlled-grid
IDs. The controls are hidden from 640px upward. Expanded mode removes only the
mobile clamp; desktop typography, aspect ratio, padding and three-line clamp are
explicitly retained. Full metadata, lazy loading and existing image error fallback
remain; no fixed card heights or JavaScript headline splitting were introduced.

Existing uncommitted Header/Top Stories corrections were hash-verified unchanged.
History checks preserve 3c1ce55/f07c792 card consistency and 609d9d5/6afb0b3 mobile
newsletter/commercial ordering. Hero, article selection/order, chronology,
reservations, API/backend and commercial placement logic are unchanged. The new
mobile controls naturally occupy space within the existing editorial sections.
Final QA: 101 tests across nine suites passed, production frontend build compiled
successfully and git diff --check passed; existing React fetchPriority warning
remains. Tests cover full/compact titles, links, metadata, image fallback and
synchronized controls without article-order or Show more changes. This does not
prove Safari geometry, screen-reader output, contrast or desktop pixel parity.
Verify the integrated built homepage at 320/375/390/430px and normal/enlarged
iPhone text sizes, plus 1024/1440px desktop. The preference is in-memory only and
resets when the homepage remounts. No commit, push or deployment was performed.

### 30 October 2026 — compact-card float text-flow prototype (local only)

This follow-up supersedes only the compact-card flex fallback described below;
the uncommitted Header/Top Stories accessibility changes are preserved unchanged.
Only the opted-in editorial `mobileCompact` presentation now uses a contained
`flow-root` card with an 88x66 left-floated thumbnail, 12px right and 8px bottom
spacing below 640px. The text wrapper stays in normal block flow without flex
basis/minimum-column constraints; inline category/location and the complete
headline can flow beside and beneath the image. Metadata clears the float with
8px top padding. Native links/focus, proportional headline line-height, lazy
images and the existing error fallback remain. At `sm`, float/margins/clearing
are reset and existing desktop aspect ratio, padding and typography resume.

History checks retained `5770b61` missing-image safeguards and `3c1ce55`/`f07c792`
editorial consistency; no previously rejected float solution was established.
No Header, Top Stories, Hero, allocation/order, API, newsletter or commercial
placement changes were made in this follow-up. SHA-256 comparison confirmed the
existing Header/Top Stories files/tests and HomePageV1 remained unchanged.
The same long-headline sample plus short-headline and missing/failed-image cases
passed focused DOM contracts. Adjacent QA: 96 tests across nine suites passed;
production frontend build and whitespace validation passed. Existing React
fetchPriority warning remains. No browser geometry or actual Safari enlargement
acceptance is claimed. Verify 320/375/390/430px and Safari 100/125/150/200%, with
1024/1440px desktop parity, dark mode, focus/navigation and no overflow/clipping.
Clearing metadata may move short-card metadata below the image rather than beside
it; this needs normal-size comparison. No fixed card heights, JavaScript text
splitting, dependency installation, production operation, commit or release.

### 30 October 2026 — enlarged-text adaptive reflow (local only, device acceptance pending)

Baseline `3e7d1f8b84fdf936c0890654eed844a13325d5a0` committed the compact-card
prototype below; it remains undeployed. The owner then reported branding
truncation, narrow Top Stories columns and tall/awkward compact cards at about
125% Safari text size. Header/Top Stories constraints predated that commit.
The local correction permits mobile header rows and brand wrapping, retaining
desktop truncation/layout at `md`. Top Stories uses intrinsic wrapping below
`lg`, restoring its existing desktop grid. Opt-in compact cards wrap below `sm`,
retain 88x66 thumbnails and 17px headlines, and use proportional line-height
(approximately 21px at normal size). A font-relative 10em text basis/minimum,
capped at available width, permits text below the thumbnail when it cannot fit.
This can also reflow narrow normal-size viewports; it is not a Safari percentage
detector or a promise that every normal-size card remains horizontal. Metadata
retains its values with wrapping constraints; native links/focus remain intact.

Historical `bb925f1`, `f07c792`, `609d9d5` and `6afb0b3` were checked; no prior
rejected enlarged-text fallback was established. Hero, homepage allocation/order,
Show more logic, chronology, reservations, API limits and commercial/newsletter
placements are unchanged. Header presentation also affects other mobile pages
using the shared component, so category navigation regression is included.
Five new structural assertions failed against the baseline (seven controls
passed). Final focused/adjacent QA: 94 tests passed across nine suites; production
frontend build and `git diff --check` passed. Existing React fetchPriority warning
remains. These are DOM/class-contract checks, not rendered geometry proof.
Actual iPhone Safari 100/125/150/200% text sizing, 320/375/390/430px widths,
desktop 1024/1440px parity, dark-mode contrast, real keyboard interaction and
absence of clipping/overflow still require device/browser verification. In
particular Safari text enlargement must be checked against the font-relative
fallback, not inferred from tests. No dependency installed, production request,
commit, push or deployment was performed for this correction.

### 30 October 2026 — mobile compact list prototype (local only, concept accepted)

Opt-in `mobileCompact` presentation on the six homepage Latest/Business & Finance/
More Stories card render sites uses 88x66 thumbnails, 12px gaps/padding, 17px/21px
headlines and natural mobile headline height. Existing editorial styling resumes
at640px; Hero/Top Stories, selection, chronology, reservations, counts and commercial
positions are unchanged. Opt-in cards use native router links with visible focus.
Historical3c1ce55/f07c792 consistency,8ed336f Hero breakpoint and609d9d5/6afb0b3
mobile commercial/newsletter decisions were preserved. Focused four-suite QA46
passed and frontend production build succeeded. No screenshot or viewport geometry
acceptance is claimed: bundled Playwright lacks its browser executable; nothing
was installed. Long text/enlargement, dark mode, real focus/navigation, image-state
geometry and desktop pixel parity still require local browser verification.
Owner subsequently reviewed the working iPhone preview at192.168.4.86:3001 and
accepted the compact horizontal concept. Final source review found no demonstrated
spacing defect requiring a further layout change. Focused QA was rerun:46 tests
across four suites passed; production build and whitespace validation passed.
This owner acceptance is not independent320/375/390/430px geometry or1024/1440px
pixel-parity verification. Those checks, enlarged text/dark mode and real keyboard
interaction remain outstanding. No additional application refinement was made.
Prototype remains uncommitted/undeployed; concept acceptance does not authorise release.

Cheshire Today currently consists of:

- a React 18/CRACO single-page frontend;
- a FastAPI backend in `backend/server.py`;
- MongoDB accessed through Motor/PyMongo;
- Uvicorn on the committed Render web-service path;
- a Cloudflare-facing public hostname;
- FastAPI serving `/api`, selected crawler/discovery routes and the built SPA;
- distinct public and authenticated Admin surfaces;
- environment-dependent source, AI, email, payment, social and analytics
  providers.

The build path installs backend requirements, builds the frontend and copies it
to `backend/frontend_build` for SPA hosting.

Committed configuration does not prove the current Render plan, deployed commit,
provider enablement, environment values or database contents. Verify those facts
directly when they affect a task.

See [Architecture Master](ARCHITECTURE_MASTER.md) and
[System Overview](ARCHITECTURE/SYSTEM_OVERVIEW.md).

## 4. Protected production systems

The following systems are protected:

- article discovery/import and provider calls;
- scheduler configuration, ownership and locks;
- article insertion and publication;
- Manual Review routing and restoration;
- Archive state and cleanup;
- Daily Brief and Weekly Roundup;
- subscriber records and preferences;
- newsletter tracking, accepted-recipient ledger and batch cursors;
- first-party and Admin analytics;
- canonical routes, crawler HTML, sitemaps and robots;
- Social Publishing and external platform accounts;
- sponsored placements and advertiser/payment state;
- authority guides and affiliate products;
- production MongoDB and environment configuration;
- Render services, deploys and restarts.

No production mutation, manual job, send, deployment, indexing request, data
repair or configuration change may occur without explicit approval and
evidence-led safeguards.

Do not expose credentials, tokens, subscriber information, IP hashes, hidden
articles or provider secrets.

## 5. Current scheduler and publication model

Current code configures these `Europe/London` schedules:

| Job | Schedule |
|---|---|
| Article generation | Daily at 06:00, 12:00 and 18:00 |
| Daily Brief | Monday–Saturday at 07:30 |
| Weekly Roundup batch 1 | Sunday at 09:00 |
| Weekly Roundup batch 2 | Sunday at 10:00 |
| Weekly Roundup batch 3 | Sunday at 11:00 |
| Weekly Roundup batch 4 | Sunday at 12:00 |

APScheduler is configured inside the eligible web process and starts only when
the explicit automation flag is enabled and the runtime hostname is valid.
Article and digest workflows use Mongo-backed locks and stale-lock handling.
Deployment-triggered article generation remains disabled.

Scheduled article generation requests up to twelve candidates with a current
public import limit of six. Quality, locality, freshness, source and AI-output
guards can reject or route records to hidden Manual Review. Backend safeguards
remain authoritative when a Manual Review edit may return live.

Version 1 deterministic title, source-URL, image, active/archive snapshot, batch,
unique-index and duplicate-key controls remain authoritative.

Editorial Similarity Phase 2B is explicitly enabled only on normal scheduled
hybrid imports. It is shadow-only and log-only. It cannot block, merge, archive,
delete, publish, reroute or alter an article. Commit `214f3d0` retains the bounded
comparison architecture and numerical score thresholds while adding official
correction/revision transition guards, explicit reporting-period conflict
protection, bounded analysis/explainer recognition, and IMF/Worldpanel
statistical-release evidence. Statistical-release identity requires multiple
corroborating components rather than a lone broad signal. The 14 October first
natural run verified bounded diagnostics and safe advisory execution, not routing
precision or permission to enable a gate. No threshold, UI or publication-state
decision is approved.

Commit `78b7a5f` subsequently added bounded reviewed-story evidence for an IMF
World Economic Outlook release, a Worldpanel four-week period whose year remains
explicitly unspecified, and one corroborated endometriosis surgery account. It
did not change numerical scores, confidence bands, pool/shortlist bounds or the
shadow-only integration. Its first natural production run completed safely, but
the bounded diagnostics did not establish that any of those three new extraction
branches encountered a qualifying comparison.

See [Scheduler Operations](OPERATIONS/SCHEDULER.md),
[Article Pipeline](ARCHITECTURE/ARTICLE_PIPELINE.md) and
[Editorial Similarity](ARCHITECTURE/EDITORIAL_SIMILARITY.md).

## 6. Current editorial operating model

### 5 October 2026 — mixed-date hotfix accepted with observations

The 06:00 run on `b83d2c3` failed comparing `datetime.datetime` with `str` in
local-feed sorting; wrapper completion did not mean import success. RED local
reproduction preceded `c4a977b`'s comparable date-sort keys. Supplied QA: **8 passed**
focused, **227 passed / 6 known warnings** broader regression, compile/diff checks
passed. No tests were rerun for this documentation update.

Deployment `dep-db1jg8lg1s2s739nhsr0` became Live at 06:42:11 BST. The first
post-hotfix natural article run at 12:00 acquired `article_gen_2026100511` once,
completed at 12:02:04 BST in 124.16 seconds, and progressed through local processing
without the previous exception or observed OOM/restart/fatal error. It logged 218
local candidates (213 with images), including 21 Nub candidates; retained/imported
Local 7, UK 3, Finance 1, Business 5, Tech 4 are not all-public counts. Manual
Review and rejection safeguards remained active.

**APPROVED WITH OBSERVATIONS:** Nub per-hub selection counts and Cheshire East's
exact contribution within “other” were not separately logged; code/tests, not
runtime totals, prove the three-per-hub bound. The “Cheshire clean energy plan
could create …” crime-like rejection remains a separate non-blocking editorial
observation, not a hotfix failure or permission to change filters. Full deployment,
source and resource evidence: [Production Timeline](PRODUCTION_TIMELINE.md#5-october-2026--mixed-date-hotfix-production-acceptance).

### 4 October 2026 — deployed locality and bounded source coverage

The deployed chain is `b27a7f1` (ambiguous local road-name routing), `2cd1b6e`
(bounded Nub discovery), `d0b14f5` (Chester/Wilmslow hubs), `b515af0` (three
newest stories per hub), and `b83d2c3` (Cheshire East Media Hub).
The bounded Heswall/Wirral Council/Chester Road conflict routes to hidden Manual
Review, early without generation where source evidence suffices and again at the
final locality guard. It is not a road-name ban or feed-location redesign.

Nub covers Macclesfield, Sandbach, Congleton, Nantwich, Crewe, Alsager, Chester
and Wilmslow, selecting at most three newest candidates per hub. Cheshire East
Media Hub fetches at most five release pages in the production path, newest-first,
with safe index/article failure handling and no invented `location` or
`priority_location`. Both adapters are explicitly enabled on the global service;
ordinary `NewsFeedService()` instances default to disabled. Discovery adds
candidates, not publication entitlement: locality, usefulness, image, duplicate,
freshness, safety and downstream editorial controls remain authoritative.

Supplied pre-deployment QA: focused source tests passed; broader gate 226 passed
with six known warnings; compilation, diff check and pre-push remote drift check
passed. These are historical supplied results, not tests rerun by this documentation
task. See [Source Register](HISTORY/SOURCE_REGISTER.md) for provenance and the
test-isolation incident, and [Article Pipeline](ARCHITECTURE/ARTICLE_PIPELINE.md)
for routing/accounting boundaries. Production deployment/health were verified on
4 October. The 5 October 06:00 failure and successful post-hotfix 12:00 acceptance
are recorded above; no manual import was used for acceptance.

### 4 October 2026 — Guardian politics-liveblog eligibility implementation

Against `40005e80272ee5988dbdb7573a01a7727b17b7f9`, the category RSS importer
routes dated Guardian politics liveblogs to hidden Manual Review before generation.
Reporting-depth evidence exposed possible accidental reliance on the unchanged
1,000-character floor as an editorial filter; individual prompt causation remains
unproven. The pure helper parses HTTP(S) URLs, requires exactly `theguardian.com`
or `www.theguardian.com`, and matches `/politics/live/YYYY/mon/DD/nonempty-path`
with an English abbreviated month and day 01–31. Title/body length is irrelevant.
Existing image, hard-reject, duplicate and freshness checks retain precedence.

The stable reason is `source_format_review_guardian_politics_liveblog`. Existing
category RSS metadata, safe excerpts, hidden-review status and insertion accounting
are reused. The branch makes no generation call and consumes no public slot;
retained-record/category counts still include the review candidate, as before.
No general liveblog, sport-adjacent, sensitive-incident or business-feature policy
is added. Prompts, thresholds, existing preview/excerpt logic, Local/fallback paths,
caps, locks, scheduler, homepage and frontend remain unchanged.

Pre-commit verification: RED 4 failed / 14 passed (generation occurred); GREEN
27 focused tests, 148 requested regression tests and 89 additional cap/memory/
public-hub tests passed. Five existing framework deprecation warnings per run.
The excerpt AST contract now excludes only the separately tested P0 branch;
all other importer routing remains pinned. A whole-server AST comparison after
removing only the new helper/branch matched baseline. Python compilation passed.
No live provider/import or production-data operation was performed. This is a
local implementation checkpoint; deployment and production acceptance remain
separate gates. Existing historical articles are not rerouted.

### 2 October 2026 — Stage B2 restrained desktop further reading implementation

Against `dd17d6d8dd02b3eec5ccd0fa7491438c75f3c04a`, the short desktop article
sidebar gains a secondary text-only Further reading block after the existing
related and sponsor-or-newsletter area. It reuses sorted/filtered `moreStories`,
reserves its first 12 records for the unchanged main collapsed/expanded list,
and excludes current/related/main IDs (both id and _id) and trimmed,
whitespace-collapsed, case-insensitive exact titles. Up to four distinct remaining
items retain source order; empty results omit the block. No fetch/backfill is added.

RelatedArticles optionally reports results and loading/reset state for the current
article; stale/unmounted completions cannot report. Further reading waits for
matching current-article results from both existing requests. Related selection
remains backend-owned. TextHeadlineStrip's optional showReadTime defaults true;
only this summary-backed block hides that estimate. Existing hidden lg:block,
640px article expansion, main More stories, sponsor props/measurement, newsletter
rules, homepage, category pages and B1 navigation are unchanged. This is the
approved four-headline exception, not restoration of old Latest/More from feeds;
their absence assertions remain intact.

Pre-commit verification: 19 failed / 15 passed before production changes; final
focused coverage 38 tests, related regression 71 tests across 8 suites, and full
frontend 531 tests across 51 suites passed. Production build passed with unchanged
CSS output; existing React development and stale Browserslist warnings remain.
Mocked integration verifies only the existing stories/related/guides requests,
including related success/empty/error. Responsive evidence is DOM/class-contract
testing, not browser geometry acceptance. No production requests/data changes or
provider calls were made; deployment and production acceptance are separate gates.

### 2 October 2026 — Stage B1 category-header navigation implementation

Against `74b2a0d01e93989193d57c94719722901f40fae0`, CategoryPage's header
callback no longer discards the selected ID and always navigates Home. Its local
mapping sends all/home to `/`, local to `/category/local-news`, uk to
`/category/uk-news`, and business to `/category/business`; unknown IDs do nothing.
NewsHeader itself, desktop/mobile layout, header choices and existing Finance/
AI & Tech topic links are unchanged. Category queries, article selection,
homepage query-parameter tabs, ArticlePageV2 and sidebar behaviour are unchanged;
the callback adds no fetching logic.

Pre-commit verification: real-NewsHeader desktop/mobile interactions reproduced
8 failures / 7 passes before the fix; all 15 focused tests pass afterward,
including mobile-menu closure and unknown-ID handling. Related frontend tests:
40 passed across 4 suites; public-hub regression: 39 passed, 5 existing framework
warnings; full frontend: 506 passed across 49 suites. Production build passed;
existing React development warnings and stale Browserslist data remain.
At this implementation checkpoint no production data/settings were changed;
deployment and production acceptance remain separate gates. Stage B2 is not
implemented by this correction.

### 2 October 2026 — Stage A UK fuel-supply filter implementation

Baseline `b98a49eaba32659bd0e83fa27506c944802e5d65`; deployment of that
baseline is owner-reported. The preceding read-only audit found the public
diesel-stockpiles story first on the UK hub but excluded by the homepage's legacy
title/summary impact whitelist. Stage A adds only an exact `UK News` contextual
exception: UK/Britain/British plus emergency/strategic diesel/petrol/fuel
reserves/stockpiles, fuel-type shortages, or fuel-type supply security/disruption/
threats. Bare fuel/supply/reserve words do not qualify. Earlier noise/politics
exclusions and later editorial/sensitive filters retain precedence. The existing
standalone energy whitelist remains unchanged; this is not a broader policy
cleanup. The March `d44bfeb` generic-UK-noise exclusion intent is preserved.

Pre-commit verification: Red: 4 failed / 21 passed before production modification. Green: 31 focused tests;
combined homepage, public-hub, RSS-preview, Local Manual Review, hybrid fallback
and sync-editorial regression: 153 passed, 5 existing framework deprecation
warnings. Tests exercise the actual nested predicate and mocked handler's normal
and fallback paths; AST comparison pins all other server decisions to baseline.
Article generation, excerpts, imports, scheduler, public visibility, 100/100
candidate caps, response limits, allocation, frontend and category semantics are
unchanged. At this implementation checkpoint, no production data or configuration
was changed and no import/provider call was made. Production deployment and
acceptance remain separate gates.

Separate pre-existing edge case observed in a synthetic handler check: both
initial candidate pools empty followed by a national fallback record can reference
an undefined nested filter. Stage A does not change that branch; it remains a
separate review item. Eligibility is not a guarantee of prominent placement, and
the deliberately narrow phrases do not recognise every paraphrase.

### 1 October 2026 — excerpt correction implementation (`b98a49e`)

Against `41444da57dcc629cc0d746595798617071e104fd`, a deterministic
`select_rss_excerpt` helper cleans the complete source text and selects complete
sentences to a soft 200-character target, permitting a longer first sentence.
It falls back to the available detailed body only when the source yields no safe
sentence, otherwise returning empty; no AI call or ellipsis is added. Category,
Local and queued Local Manual Review RSS records receive the display summary
after existing editorial decisions. Legacy temporary summary inputs remain in
place for the guards; raw continuation detection, body sanitisation, metadata,
publication routing, prompts, scheduler, caps and providers are unchanged.
Compact card excerpts and the visible article intro no longer hard-slice stored
summaries; card line clamps and navigation remain unchanged. Historical records
and manually edited content are not rewritten, so existing stored truncation can
remain visible. SEO-description generation and legacy/manual import endpoints
are outside this correction.

Red evidence: 19 backend and 3 frontend failures, plus one queued-Local regression
failure before its correction. Final offline backend regression: 143 passed,
12 skipped, 5 existing framework warnings. Frontend: 3 focused tests, 36 related
tests across 5 suites, and 485 full-suite tests across 48 suites passed. Production
frontend build passed; existing React development and stale Browserslist warnings
remain. No production request, import, provider call or data mutation was made
for this implementation. These counts describe pre-commit local verification.
The implementation was subsequently committed as `b98a49e` and is included in
the verified `b83d2c3` deployment; that inclusion does not establish separate
natural excerpt-quality acceptance or repair historical stored summaries.

The target editorial mix is:

- **40% Local Cheshire**;
- **40% Business / Economy / Finance / Property**;
- **20% AI / Technology**.

Quality and relevance override mechanical quota filling.

Current standards require:

- clear Cheshire relevance for Local News;
- factual, neutral and readable reporting;
- professional British English;
- useful source attribution;
- suppression of weak crime, court, emergency and national filler;
- no clickbait, promotional language or invented facts;
- no generic, repetitive or AI-shaped endings and openings;
- minimum-content, image and source safeguards.

Commit `bbc526c` (`Fix incomplete RSS preview handling`) addresses a confirmed
High import-quality defect in which continuation-ended Guardian RSS preview
content could remain public and HTML block boundaries could be destroyed. A
bounded audit found five current Guardian-derived records containing
case-insensitive `Continue reading`; this is not a lifetime count and those five
historical records remain unrepaired. The implementation preserves block
boundaries with BeautifulSoup, normalises line endings, recognises/removes only
terminal continuation markers, classifies incomplete raw previews before
sanitisation, and routes known incomplete fallback content to hidden Manual
Review even when `manual_review_without_ai` applies. The existing 1,000-character
completeness floor remains, genuinely distinct complete replacements remain
eligible under existing controls, and no full Guardian-article fetching was
introduced.

Deployment `dep-damij1btqb8s73fvesp0` became live on Standard instance `klzb8`
(1 CPU/2 GB) at 13:10:17 BST on 18 September. The natural 18:00 run completed
once at 18:01:58 in 118.50 seconds, with normal imports, zero cleanup removals,
final RSS about 302.0 MB and no attributable OOM, restart or material 5xx. It
naturally routed Guardian record `6aad6e3245d0658a103d921e` to hidden Manual
Review with the expected incomplete-preview reason and preserved source data.
Bounded inspection of that record and public Guardian record
`6aad6e7245d0658a103d9228` found no supported terminal marker or obvious joined
HTML boundary. Classification: **HTML-BOUNDARY FIX NATURALLY VERIFIED** and
**INCOMPLETE-PREVIEW ROUTING NATURALLY VERIFIED**, but **COMPLETE-REPLACEMENT
PATH NOT NATURALLY EXERCISED**. Overall: **IMPORT ARTICLE QUALITY FIX NATURAL
ACCEPTANCE PARTIAL**. `/api/import-real-news` remains a separate unchanged
follow-up risk. Newsletter Funnel V1 subsequently resumed and completed through
the separately verified implementation, deployment and production-acceptance
evidence recorded below.

Perplexity may provide bounded research/rewrite assistance in eligible import
paths. Provider output still passes deterministic and editorial controls.

OpenAI remains Admin-only and draft/review-only. It must never auto-publish.
Manual Review is a first-class hidden editorial state. No automatic AI
publication is permitted.

Commit `fcb801b` (`Show dates on Manual Review cards`) was deployed and
production-verified on 17 August 2026. Manual Review cards now show the
published date and the date/time added to review, with review timestamps
displayed in `Europe/London`. Desktop and mobile verification passed. This was
a frontend-only Admin UX improvement; the existing API, sorting, Manual Review
actions and editorial behaviour are unchanged.

Commits `075214b` (`Stabilise Manual Review ordering`) and `fa9ffe9` (`Add
Manual Review load more`) were deployed through Render deployment
`dep-da6ag1dg1s2s739anklg` on Standard instance `9rtcd` (2 GB RAM / 1 CPU).
Production verification observed a live total of 354: the initial state showed
100 of 354, authenticated GET-only pages at `skip=100`, `skip=200` and
`skip=300` appended successfully, and the final state showed 354 of 354. All
354 cards had unique IDs, with no duplicate across page boundaries; API order
was preserved without a frontend re-sort. Published and Added to review dates,
Editorial assessment, Source, Edit, Create OpenAI Draft and Archive remained
present, and `Select loaded` wording was verified. Desktop 1440×900 and mobile
390×844 checks passed. No mutation was invoked; bulk-action and Force
Live/restoration paths were not dynamically exercised, and transactional
snapshot consistency during concurrent mutations is not claimed. Health
returned HTTP 200, with no OOM, restart or material 5xx observed. **MANUAL
REVIEW LOAD MORE PRODUCTION VERIFIED.**

See [Editorial Evolution](EDITORIAL_EVOLUTION.md) and
[Article Pipeline](ARCHITECTURE/ARTICLE_PIPELINE.md).

## 7. Current newsletter operating model

### Gmail Feedback-ID — committed/deployed; end-to-end FBL not achieved

Newsletter campaign builders now opt in to fixed, recipient-neutral `Feedback-ID`
values: `daily:::cheshtoday`, `weekly:::cheshtoday`, `breaking:::cheshtoday`,
`siteupdate:::cheshtoday` (both Site Update parts, including onboarding), and
`manual:::cheshtoday` (real-subscriber campaigns only). Resend batch payloads and
SMTP MIME messages add one header at the transport-message boundary, separately
from immutable direct-unsubscribe artifacts. Strict two-header unsubscribe
validation is unchanged. Welcome, management/recovery/reactivation, unrelated
SMTP messages, and digest/manual previews do not opt in. The separate migration
announcement builder is unchanged; no new classification was requested for it.

No audience, eligibility, scheduler, cursor, tracking, provider configuration,
DNS or production-data change is included. Initial baseline: `5afd7b1` on
`full-scrape-prod`. Red tests demonstrated missing campaign headers; focused
Feedback-ID/transport/context tests pass **120**, and newsletter plus Weekly
idempotence regression passes **1,903** with **422 warnings** (existing framework,
datetime and gzip warning categories). Those counts are historical local test
evidence, not a new test run. The initial implementation checkpoint was local-only;
it was subsequently committed as `8ed1984` and owner-supplied evidence confirms
deployment Live and health HTTP 200. Delivered Gmail source from both Resend batch
and single endpoints contains an SES-generated Feedback-ID ending in
`:AmazonSES`, not the submitted custom value. Cheshire Today DKIM does not sign
that header; SES DKIM does. App-side instrumentation is deployed, but its intended
Gmail FBL function is not achieved. Resend support has been contacted; response
pending. No provider limitation beyond these tested paths is asserted.
CT-DEC-021's upstream **POTENTIAL QUERY LOG EXPOSURE** gate remains open.


### Deliverability investigation — reconciled 26 September 2026

Provider suppression hygiene is implemented/reconciled; Gmail placement remains
active investigation/monitoring. Controlled Gmail tests reached Spam despite
passing authentication and all eight reported Postmaster compliance checks.
Postmaster reports negative recipient sentiment/reputation. This is not proof of
universal Spam placement, or proof of the cause of deterioration.

The September 26 snapshot found 7,797 eligible Gmail/Googlemail recipients:
7,794 April-6 import-dated and three newer explicit website signups. Engagement
over 30/60/90 days was 954/2,317/4,586, with clicks 0/1/1. Opens are not verified
human interest. The cold-count increase 739→1,001 is reproduced by 262 recipients
crossing four→five accepted opportunities on September 26, not a methodology
change; historical eligibility snapshots remain unavailable. May's concentrated
suppression burst is temporally associated with import/rotation/capacity changes,
not established as the cause of later Gmail reputation.

Detailed aggregate evidence and limitations:
[26 September deliverability audit](HISTORY/NEWSLETTER_DELIVERABILITY_2026-09-26.md).
No Gmail-specific deactivation rule, recovery audience or volume change is approved.
Commercial work is the intended next separate product workstream: homepage,
article-page/sidebar, commercial SEO/affiliate guides and Amazon Associates
optimisation. None is implemented here; unrelated security/QA priorities remain.

### Provider suppression eligibility — CT-DEC-022 — 24 September 2026

Local D-1 implementation now separates provider delivery suppression from Cheshire Today subscription lifecycle. `active` remains the consent/subscription state; explicit `provider_suppressed=true` makes a subscriber ineligible for subscriber-content delivery without treating that reader as unsubscribed. Scheduled/manual Daily Brief, scheduled/diagnostic Weekly Roundup, Breaking News, migration announcement, Site Update parts 1/2, onboarding and subscriber-targeted manual campaigns are covered, with query-time exclusion before selection/caps where appropriate and a shared preparation guard as defence in depth.

Combined affected regression passed **403 tests, 18 pre-existing deprecation warnings, zero failures**. `backend/server.py` compilation and `git diff --check` passed, and the complete production/test diff was reviewed against the D-1 boundary. D-1 was committed as `34ecf74 Add provider suppression delivery eligibility`, pushed to `full-scrape-prod`, deployed Live on the exact commit and verified through `https://cheshiretoday.co.uk/api/health` with HTTP 200.

The authoritative 24 September Resend suppression export contained **815 unique suppressions: 785 bounce and 30 complaint**. Privacy-safe production reconciliation matched all **815/815** to subscriber records with zero unmatched and zero duplicate database matches; **583 were locally active and 232 inactive/legacy**. A private pre-reconciliation backup of all 815 matched records was validated with `0600` permissions and an exact 815-ID match to the intended production targets. The first approved transaction deliberately aborted when exact post-write verification exposed BSON millisecond precision loss for 60 Resend timestamps carrying sub-millisecond precision; an immediate read-only check proved production remained **0 reconciled / 815 pending / 0 non-exact**. Timestamp handling was corrected to BSON millisecond precision and independently round-trip tested inside an aborted disposable transaction.

The corrected approved transaction then reported **815 matched, 815 modified, 815 exact post-write and transaction committed**. Independent post-commit verification returned **815 exactly reconciled, 0 requiring change and 0 non-exact**. Global production aggregates independently confirmed **815 provider-suppressed records: 583 active, 232 inactive/legacy, 785 Resend bounce, 30 Resend complaint, zero unexpected source and zero unexpected reason**. No subscriber was unsubscribed or reactivated, no newsletter preference was changed, no Resend suppression was removed, and no provider/DNS configuration was changed. The 583 locally active records remain subscribed in Cheshire Today lifecycle state but are excluded from subscriber-content delivery by the live D-1 eligibility guard. See [CT-DEC-022](DECISION_REGISTER.md#ct-dec-022--separate-provider-suppression-from-subscription-lifecycle), [Newsletter Architecture](ARCHITECTURE/NEWSLETTER.md#provider-suppression-and-delivery-eligibility--ct-dec-022) and [Newsletter Operations](OPERATIONS/NEWSLETTER_OPERATIONS.md#provider-suppression-reconciliation--ct-dec-022).

### Cold-report accepted-send correction — 23 September 2026

Deployed and production-verified on 24 September 2026 at commit `3763aa6`: the
admin cold-report requires at least five valid provider-accepted send opportunities
within its configured window and no recorded engagement. Analytics absence alone is
not cold evidence. All eligibility and protection boundaries remain; unknown
subscription age fails closed, and raw recipient samples are removed. Reporting
remains read-only/dry-run; lifecycle action requires separate approval. A controlled
90-day production verification returned 11,673 active Daily-eligible subscribers,
11,669 with accepted-send evidence, 5,202 below the five-send threshold and zero
current cold candidates. All 102 retained ledger opportunities were valid, with zero
invalid rows excluded and coverage from 14 July through 23 September 2026. No raw
recipient identities, hashes, tracking identities or tokens were returned. Details
and schema are in
[Newsletter Operations](OPERATIONS/NEWSLETTER_OPERATIONS.md#cold-report-correction--23-september-2026).

Separately, operator-supplied production evidence records backup and controlled
deactivation of 2,422 five-send/no-engagement subscribers (65–67-day send span,
170-day subscription age, no protected/organic members). Total remained 14,267;
active/Daily eligible fell 14,095 → 11,673; inactive rose 172 → 2,594. The report
did not perform that action and this correction preserves its inactive records
and cold-deactivation metadata. No production action was repeated in this task.

### Current direct newsletter unsubscribe status

**FUNCTIONAL PRODUCTION ACCEPTANCE COMPLETE — UPSTREAM QUERY-LOG PRIVACY GATE OPEN.**
See the current evidence in section 2 and the Production Timeline. The implementation
is deployed; **POTENTIAL QUERY LOG EXPOSURE** is not resolved.

### Historical pre-deployment implementation checkpoints — 21–23 September 2026

The following Phase 1–Slice 6 records preserve what was known before deployment.
Their local-only, incomplete and pending-acceptance wording is historical and is
superseded as current status by section 2, through the generic-entry closure below.

**DESIGN APPROVED — FULL IMPLEMENTATION INCOMPLETE** under
[CT-DEC-021](DECISION_REGISTER.md#ct-dec-021--direct-newsletter-unsubscribe-with-secure-recovery-retained).
Normal newsletter links will use distinct version-bound signed credentials and
explicit confirmation; GET remains non-mutating. Signup/preferences stay unchanged
and generic recovery remains challenge-backed. The direct signed class uses the
existing five claims plus `credential_class="newsletter_direct_unsubscribe"`,
90-day expiry and strict class-specific validation. Tracked reactivation increments
version atomically; missing identities fail closed before content send. Welcome
is transactional onboarding, without native headers. Live identity coverage,
native query-log privacy and delivered DKIM/header/client checks are
production-readiness gates. See [Newsletter Architecture](ARCHITECTURE/NEWSLETTER.md).
Phase 1: **SECURITY FOUNDATION IMPLEMENTED LOCALLY — FULL CT-DEC-021 IMPLEMENTATION
INCOMPLETE**. The Phase 1 implementation committed locally as `516fa29` adds strict six-claim issuance and
validation, authenticated direct/recovery dispatch, and a shared atomic
identity/version/type-guarded direct unsubscribe processor for confirmation and
one-click POST. Focused fixture tests cover stale/reactivated versions, mutation-
boundary races, inactive replay and preserved recovery challenge enforcement.
No frontend, email-builder, outgoing-header or production change is included.
Query logging remains **POTENTIAL QUERY LOG EXPOSURE**; builder/transport wiring,
identity coverage and delivered-header/DKIM/client acceptance remain later gates.
CT-DEC-021 is not fully implemented or production-ready. CT-QA-2026-007 stays
closed and Apple Mail remains a separate unproven mechanism.

Phase 1 is **NOT PUSHED — NOT DEPLOYED**. Phase 2A delivery infrastructure is
**COMMITTED LOCALLY AT `4e6a8cf` — RE-REVIEWED, NOT PUSHED/DEPLOYED**: immutable validated
recipient contexts, candidate-only ambiguity rejection, single-issuance direct
artifacts, strict opt-in per-message Resend/SMTP headers and narrowly scoped
Uvicorn one-click query redaction. At the Phase 2A checkpoint, delivery-path
integration remained unimplemented; no scheduler bookkeeping or Phase 1 token
service change was made. Final Phase 2A local re-review verification passed 1,407 newsletter tests with
no failures; Python compilation and tracked `git diff --check` also passed. Existing
framework/datetime/gzip warning debt remains.
The access-log check uses pinned Uvicorn 0.25.0 with an in-memory HTTP transport;
no production server or email transport was contacted.
The two local review findings are corrected: origin/absolute-form one-click
queries are removed, identifiable sensitive unsupported records and sanitizer
failures are suppressed, and native-header containers have redacted diagnostics
with explicit fresh transport exports. Covered h11 shapes preserve the original
ASGI credential; httptools is supported by static inspection only. These defects
were never deployed; this is local test evidence, not production privacy acceptance.

Phase 2B **SLICE 1 DAILY BRIEF INTEGRATION IS COMMITTED LOCALLY AT `e91de2d` — FULL PHASE 2B
INCOMPLETE — SECOND INDEPENDENT REVIEW COMPLETED AND LOCAL FINDINGS CORRECTED**.
The first independent review found a material local artifact-binding defect:
prepared human/native credentials were not cryptographically rebound to their
recipient context at the final consumer boundary. The defect was never committed,
pushed, deployed or used to send email. It is corrected locally with one reusable
strict verifier that requires the exact canonical human and one-click structures,
one shared direct credential, a valid existing direct-token
signature/class/claims contract, and claims whose management ID and version equal
the artifact context. The complete batch is verified before rendering or provider
contact; failures are bounded and credential-free. The second independent
read-only review confirmed that material defect corrected and found no remaining
blocker or material issue. It identified one minor local accounting defect:
scheduled Daily Brief inferred `provider_contacted=true` from prepared-message
count even when SMTP was disabled or Resend configuration prevented any transport
attempt. That defect was also never committed, pushed, deployed or used to send
email. It is corrected locally with transport-boundary evidence: each Daily Brief
attempt resets the contact signal, Resend sets it immediately before the HTTP
provider request, and SMTP sets it only after configuration checks and immediately
before the connection attempt. All-invalid preparation remains a pre-provider
failure; valid preparation with unavailable transport is separately recorded with
`provider_contacted=false`; actual attempted zero-acceptance delivery remains a
provider failure.
Scheduled and manual real-audience Daily Brief validate full
candidate identity sets before deduplication, require explicit active=True, retain
selected slots without backfill, and prepare per-recipient direct HTML/text links
and native headers. Preferences, priority/cap/rotation, planned cursors and
positive-acceptance-only cursor advancement remain unchanged. Bounded selected,
prepared, skipped/reason and accepted counts distinguish preparation from provider
acceptance; accepted recipients are snapshotted before persistence awaits.
Single-address Daily tests use an explicit exactly-one non-direct preview boundary.
At the Slice 1 checkpoint, Welcome, Weekly and other content paths were unchanged. Focused Daily Slice 1
regression passes 41 tests. Offline newsletter plus Weekly idempotence regression
after the second-review correction: 1,461 passed, zero failures; existing
framework/datetime/gzip warning debt remains. Slice 1 is committed locally, not
pushed or deployed.

Phase 2B **SLICE 2 WEEKLY ROUNDUP INTEGRATION IS COMMITTED LOCALLY AT `fc8b34c`**.
Scheduled subscriber batches and the real-subscriber batch diagnostic reuse the
existing recipient context, single-issuance preparation and authenticated binding
validator. Full candidate ambiguity validation precedes deduplication; selected
identity/state/preparation-invalid slots are skipped without backfill. Direct
HTML/text and native unsubscribe headers share the recipient-bound credential;
the full prepared batch is validated before rendering or provider contact.
The single-address Weekly test is explicit preview only, without identity lookup,
direct credentials, native headers or subscriber accounting. Diagnostic sends
continue without durable digest/ledger/cursor writes. Four Sunday slots, claim
ownership, priority/engaged selection, caps, no-wraparound, article composition
and positive-acceptance cursor advancement remain intact. Actual transport
contact evidence is persisted; failed zero-acceptance outcomes with recorded
provider contact cannot be reclaimed. Genuine pre-contact failures remain
retryable; historical failed records without a contact marker retain the existing
legacy reclaim rule. Sent/partial/sending/ambiguous states remain non-retryable.
Offline Slice 2/Weekly idempotence verification: 51 passed, zero failures, with 5
existing warnings. Full newsletter plus Weekly idempotence regression: 1,499 passed,
zero failures, with 418 existing framework/datetime/gzip warnings. Slice 2 independent review completed locally; no production or deployment verification is
claimed. Full CT-DEC-021 remains incomplete and POTENTIAL QUERY LOG EXPOSURE remains.

Phase 2B **SLICE 3 BREAKING NEWS EMAIL INTEGRATION IS COMMITTED LOCALLY AT `14e2f01`**.
The authenticated manual email endpoint retains its breaking_news/active query
and 1,000-record limit. Full fetched candidate validation precedes preparation;
invalid selected positions are skipped without substitution. Explicit active=False
is excluded by the query; missing active reaches preparation and fails closed.
The builder requires existing recipient-bound direct artifacts and validates the
entire batch before rendering/contact. HTML now has a visible human unsubscribe
link, and plain text contains preferences and direct unsubscribe links. Native
headers share that same credential. Preferences and existing campaign-level
live-update CTA tracking are unchanged; direct unsubscribe is never click-tracked.
Resend and SMTP use existing per-message header infrastructure and reset acceptance
and actual contact evidence for each send. Digest records add bounded aggregate
delivery counts/reasons and contact evidence; endpoint failures use fixed private
errors. There is no email preview or provisioning. Daily, Weekly and separate
Breaking News push functions are unchanged. Slice 3 independent review completed locally; the
fetched-position accounting finding was corrected so missing, empty and non-string email positions
remain consumed and are reported as bounded skips without backfill. No deployment or production
verification is claimed. Full CT-DEC-021 remains
incomplete and POTENTIAL QUERY LOG EXPOSURE remains.

Slice 3 post-review focused verification: 38 tests passed, zero failures; full newsletter plus Weekly
idempotence regression passed 1,537 tests with zero failures and 419 existing
framework/datetime/gzip warnings. Python compilation and diff whitespace
checks passed. This is local test evidence only.

Phase 2B **SLICE 4 MIGRATION ANNOUNCEMENT INTEGRATION IS COMMITTED LOCALLY AT
`14d05a9` — NOT PUSHED/DEPLOYED**.
The authenticated endpoint preserves the active=True OR active-missing query and
10,000 fetched delivery positions. Missing/non-string/empty emails and invalid
identity/state positions are bounded skips without backfill; explicit active=True
is required for candidate preparation. Existing prepared-artifact validation checks
the entire batch before rendering or provider contact. HTML and plain text include
the recipient's direct unsubscribe URL, sharing its credential with native headers
on Resend and SMTP. Existing subject/main copy and preferences architecture remain
unchanged. Transport acceptance/contact state resets per attempt; digest records
contain aggregate delivery evidence and endpoint errors are private.
The post-send daily_brief=True update_many deliberately remains scoped to the full
active/missing-active population, including records beyond the fetched 10,000 and
skipped/unaccepted recipients. It is NOT acceptance-scoped. Normal partial, zero
or unavailable-transport returns still precede that mutation; a sender exception
prevents it, preserving the original ordering. Historical subscribers_migrated
response semantics remain the fetched-position count, not the update_many total.
Slice 4 independent review completed locally with no material implementation or test defect found. No production/deployment verification is
claimed; full CT-DEC-021 remains incomplete and POTENTIAL QUERY LOG EXPOSURE remains.
Offline verification: 45 focused Announcement tests passed (5 warnings); full
newsletter plus Weekly idempotence regression passed 1,582 tests (418 warnings),
zero failures. Existing framework/datetime/gzip warning debt remains. Compilation
and tracked/new-test whitespace checks passed. Scope tests confirm other production
functions are unchanged; migration fixtures exercise the full population beyond
the 10,000 delivery limit, zero/partial acceptance and sender exceptions.

Phase 2B **SLICE 5 SITE UPDATE PARTS 1/2 AND ONBOARDING INTEGRATION IS COMMITTED LOCALLY AT
`4503c28ef8b81d579626e29e33148796e6df2316` — NOT PUSHED/DEPLOYED**. Baseline verified at `14d05a9b98e991e864ef16ac0e7e63cbfb71723f`
on `full-scrape-prod`, 0 behind/6 ahead of the locally recorded origin ref, with
only the two protected local files initially untracked. Both Site Update senders
now require prepared direct deliveries and validate the complete set before
rendering or transport. Subjects, message meaning, tracking pixels and generic
preferences URLs remain unchanged; HTML/text/native headers share each recipient's
direct credential without click wrapping. SMTP and Resend preserve per-recipient
isolation and reset/contact/acceptance evidence. No identity provisioning or
generic-unsubscribe fallback was introduced.

Manual endpoints retain the active=True OR active-missing Mongo predicate,
10,000 fetched-position limit, digest identities/date semantics, targeted counts,
and send → digest → global-flag ordering, including normal zero/partial acceptance
and unavailable-transport returns. Invalid fetched positions are counted without
replacement; only explicit active=True can prepare. Diagnostics are aggregate and
public failures are fixed/private. The onboarding default-off gate is retained
and returns its intended fixed 404 outside the delivery error handler. Dry runs
remain send/preparation-free. Day 3/7 rules, independent parts, 20,000 fetch cap,
case-insensitive deterministic deduplication and the skip-only-explicit-False
eligibility rule are retained. Live preparation inspects the full fetched identity
set before deduplication. Selected invalid state/identity records fail closed.
Each part immediately snapshots accepted recipients/contact evidence before any
await; only accepted recipients receive that part's marker, using their stored
email spelling. Zero acceptance writes no markers. `created_at` is never written;
its fallback to `subscribed_at` remains age-calculation-only. Concurrency and
unrelated legacy dead code were not redesigned or cleaned up.

Offline Slice 5 verification: **175 focused tests passed (5 warnings)**;
the newsletter plus Weekly idempotence suite passed **1,712 tests (421 warnings)**,
with zero failures. Existing framework/datetime/gzip warning debt remains outside
scope. Python compilation and tracked/new-test whitespace checks passed. Tests
cover both transports, the 100-message Resend boundary, complete-batch security,
Mongo scalar/array active-query semantics, fetched slots/caps, private failures,
global flag ordering, onboarding eligibility, accepted-only marking and snapshots
across awaits. The historical Announcement scope assertion is pinned to its
committed slice; a new live Slice 5 AST guard verifies all other production
functions, including Announcement, Daily, Weekly and Breaking News, are unchanged.
No production/deployment verification is claimed, no subscriber data was inspected
and no real email was sent. Full CT-DEC-021 remains incomplete and
**POTENTIAL QUERY LOG EXPOSURE** remains. At the Slice 5 checkpoint, manual campaigns
and production-readiness gates remained outstanding. Slice 5 is committed locally at `4503c28ef8b81d579626e29e33148796e6df2316` but has not been pushed or deployed; the protected local files were untouched.

Phase 2B **SLICE 6 MANUAL CAMPAIGN DIRECT DELIVERY IS COMMITTED LOCALLY — NOT
PUSHED/DEPLOYED**. Capability commit: `68cefd3` (`Integrate direct unsubscribe into manual campaigns`). The verified baseline is
`3fe466efebd6f950a83528cfa692d99cb86c7adc` on `full-scrape-prod`, 0 behind/8 ahead
of the locally recorded origin ref, with only the two protected files initially
untracked. Production changes are confined to `admin_send_campaign_email` and the
new `EmailService.send_manual_campaign` method. Real `mode=all` delivery retains
the exact active=True OR active-missing query and 10,000 fetched-position cap.
The full fetched identity set is validated before preparation; invalid email,
identity, version or non-explicit-True active positions are counted as bounded
skips, without backfill, provisioning or generic fallback. The dedicated sender
rejects raw/missing prepared contracts, resets diagnostics and verifies the entire
prepared batch before rendering or provider contact. Empty prepared sets return
integer zero without transport.

Arbitrary subject/HTML/text, existing placeholder semantics, generic preferences,
campaign-wide ManualCampaign tracking identity and HTML-only tracking pixels are
preserved. `__UNSUB_URL__` resolves to the same recipient-bound credential used by
native headers; it is not click-wrapped. Templates without placeholders are not
rewritten to add content. SMTP and Resend retain per-recipient isolation and
truthful acceptance/contact evidence, including partial/zero/unavailable outcomes.
Real-mode digest records retain historical fields and add aggregate selected,
prepared, skipped/reason, accepted and provider-contact evidence. Validation
errors remain 400; unexpected delivery/storage failures now have fixed private
500 details and bounded logging.

`mode=test` remains the existing single-address SMTP preview (including Admin
address fallback), with generic unsubscribe and no subscriber query, preparation,
direct credential issuance, native headers or new subscriber-delivery accounting.
Its historical explicitly test-mode digest record remains unchanged. No other
newsletter production functions were modified. The committed Slice 5 scope test
is pinned to `4503c28`; the new Slice 6 live AST guard compares against `3fe466e`.

Independent offline verification: **231 focused Slice 6/Slice 5 scope tests passed (5 warnings)**; full
newsletter plus Weekly idempotence regression: **1,813 passed (420 warnings)**,
zero failures. Python compilation, `git diff --check` and new-test whitespace
checks passed. Existing framework/datetime/gzip warning debt remains outside scope.
Tests cover preview isolation, content forms, query/projection/cap semantics,
invalid fetched positions, ambiguity, complete-batch security, SMTP MIME headers,
Resend 100/101 boundaries, acceptance/contact accounting and private failures.
No production data was inspected, no real email was sent and no deployment or
production verification is claimed. Full **CT-DEC-021 remains incomplete**;
**POTENTIAL QUERY LOG EXPOSURE** and all outstanding production-readiness gates
remain. Slice 6 is committed locally at `68cefd3` but has not been pushed or deployed;
protected local files remain untouched.

The last recorded production commit is `c2a6fb0`; this offline correction did not
re-inspect production. Render service
`cheshiretoday-migration-` (`srv-d5virmm3jp1c73c9d6tg`) is connected to
`julian07891-cmyk/cheshiretoday-migration-`, branch `full-scrape-prod`, with
**AUTO-DEPLOY ENABLED — ON COMMIT: NO PUSH WITHOUT EXPLICIT DEPLOYMENT
AUTHORIZATION**. Phase 2A is locally committed, not pushed or deployed. Full CT-DEC-021
remains incomplete and not production-ready. Live identity/index coverage, real
Mongo/BSON/concurrency evidence, upstream Render/proxy/CDN/APM log privacy,
delivered headers/DKIM, Apple Mail acceptance and controlled production persistence
remain gates. Overall **POTENTIAL QUERY LOG EXPOSURE** remains; the local filter
only addresses the Uvicorn access-record boundary. CT-QA-2026-007 remains closed;
the historical Apple Mail observation is **OBSERVED COMPATIBILITY FAILURE — ROOT
CAUSE UNPROVEN**, and proposed CT-QA-2026-008 is **NOT REGISTERED**. QA accounting
is unchanged.

### Generic management entry closure — 20 September 2026

`CT-QA-2026-007` (Medium at discovery) is **IMPLEMENTED, DEPLOYED AND
PRODUCTION-VERIFIED**. Commit `e6408133c48a98b2e22e8cf22a958bce7a922716`
(`Fix generic newsletter management entry states`) separates legitimate generic
entries from invalid credentials. Auto-Deploy `dep-dao287ajnfac739ab80g`, instance
`cqsqq`, became Live at 19:23:47 BST. All three generic management pages and
390×844 layouts passed; health/homepage returned 200. Six frontend suites / 96
tests and the production build passed. Security/token/backend contracts were
unchanged. No form submission or subscriber mutation occurred; live network
capture was unavailable, so zero-auto-request evidence remains code/test based.
See [the durable finding](QA/OPEN_FINDINGS.md) for full evidence and limitations.
The separate Apple Mail/iPhone email-CTA issue remains unresolved; this commit
did not change management-email URL generation or prove the transformation cause.

The newsletter system currently supports:

- Daily Brief Monday–Saturday;
- four Sunday Weekly Roundup batches;
- active/preference-based eligibility;
- fair rotating batch cursors and priority-recipient handling;
- Resend batch delivery when enabled;
- an explicitly configured SMTP fallback capability;
- per-recipient tracking identities;
- open and click analytics;
- privacy-preserving accepted-recipient ledgers;
- secure request links for preferences, unsubscribe and reactivation;
- purpose-specific signed tokens, stored challenges, rate limits, expiry and
  replay protection;
- protected, invalid and test-address safeguards.

Newsletter Funnel V1 is **PRODUCTION ACCEPTED**. Commit
`66fde1004a322d540bf9ac3197dab6b80152428b` (`Add newsletter signup funnel
analytics`) added backend-authoritative, fail-open measurement of syntactically
valid public signup attempts and `created`, `existing` or `failed` outcomes in
anonymous daily `newsletter_signup_funnel_daily` aggregates. Canonical placements
are `newsletter_landing`, `homepage`, `article`, `footer`, `popup` and `unknown`;
legacy, missing, malformed or unrecognised placement values map to `unknown` for
measurement only. Invalid-email 422 requests do not enter the handler and do not
count. Created conversion is `created / (created + existing + failed)`, with no
historical backfill. The misleading pre-result NewsletterFull
`newsletter_submit` event was removed while its API placement remains
`newsletter_landing`; subscriber and welcome-email semantics are unchanged.

Deployment `dep-dan3beojo6nc7395spm0` ran the exact commit on Standard instance
`fkdbq` (1 CPU/2 GB, one instance, `WEB_CONCURRENCY=1`) and became live at
08:14:30 BST on 19 September 2026 after successful build, Uvicorn/Mongo startup,
normal scheduler registration and index provisioning. Before controlled
acceptance, bounded inspection found zero matching subscriber records for the
authorised test identity and no `newsletter_landing` aggregate for
`date_key=2026-09-19`, so the effective pre-test counters were all zero. Exactly
one production signup request was made. It returned HTTP 200/`created` and
created exactly one record with `active=true`,
`signup_placement=newsletter_landing`, creation/subscription timestamps and
`daily_brief=true`, `weekly_roundup=true`, `breaking_news=true`.

The post-request aggregate was attempts 1, created 1, existing 0, failed 0 and
server_error 0. The complete observed delta was attempts +1, created +1,
existing +0, failed +0 and server_error +0; no natural-traffic confounding was
observed between the bounded pre/post reads. Its identity/timestamps were
`date_key=2026-09-19`, `day_start_utc=2026-09-18T23:00:00Z` and
`expires_at=2027-10-18T23:00:00Z`. Application logs recorded one successful
welcome-email send attempt; no resend occurred. Inbox delivery, human receipt,
deliverability and engagement were not assessed and are not claimed.

The first Admin analytics acceptance request returned HTTP 401 because the
existing Admin authentication session was expired or invalid. It caused no
second newsletter signup. Normal authorised Admin re-authentication then
completed without a credential or authentication-configuration change, and the
authenticated analytics request succeeded. `signup_funnel` reported
`available=true`, totals of attempts 1, created 1, existing 0, failed 0 and
server_error 0, a `newsletter_landing` breakdown of `1/1/0/0/0`, and 100.0%
created conversion, exactly matching the independently verified aggregate.
Existing analytics also loaded, with point-in-time observations of 10,000
provider-accepted opportunities, 10 accepted send batches, 1,450 opens and 264
clicks, together with article, Facebook and commercial analytics. These values
were observed only to verify continuity; they are not permanent/current KPIs and
must not be interpreted beyond their established measurement semantics.
Provider acceptance does not prove inbox delivery, and opens/clicks do not prove
unique human engagement. **NEWSLETTER FUNNEL V1 PRODUCTION ACCEPTANCE PASSED.**

The version-1 aggregate stores only schema/placement/day identity, counters and
timestamps. It stores no subscriber email or hash, IP or hash, user agent,
session, page URL, article ID, UTM values or request payload. Retention is exactly
13 calendar months through an `expires_at` TTL. A process termination between
subscriber creation and the best-effort aggregate write can undercount because
no distributed transaction is used. Production acceptance separately confirmed a
pre-existing identity-bearing newsletter logging defect; it was not caused by or
stored in the anonymous Funnel V1 aggregate. `CT-QA-2026-006` is now **CLOSED —
IMPLEMENTED, TESTED, DEPLOYED AND PRODUCTION-VERIFIED**. Commit `03a6abb`
removed subscriber/recipient identity and uncontrolled exception text from the
bounded subscribe, welcome, shared SMTP, scheduled and Admin diagnostic paths
while preserving delivery and subscriber behaviour. Historical logs were not
altered, every failure branch was not naturally exercised in production, and no
legal/privacy-compliance claim is made.

Deployment `dep-daneoh6q1p3s73cdmf9g` automatically deployed exact SHA
`03a6abbd5133de969275477488ea49bb34242ee0` to Standard instance `zpcmz`
(1 CPU/2 GB, one instance). It started at 21:10:44 BST on 19 September 2026,
built at 21:12:25, completed application startup at 21:13:12 and became Live at
21:13:17. Uvicorn, Mongo/index and APScheduler startup succeeded, expected
article-generation, Daily Brief and Weekly Roundup registrations were present,
and no changed-variable or newsletter/email logging-format failure was observed.
Health, homepage, `/newsletter` and a representative article returned HTTP 200;
bounded post-Live observation found no attributable traceback, fatal error, OOM,
exit 137, restart or material 5xx. Verification involved no manual deployment,
restart, signup, test send, import, subscriber mutation or production-data
mutation.

Inactive-subscriber deactivation requires reconciled provider, acceptance and
engagement evidence. Missing opens alone are insufficient. Do not expose raw
subscriber addresses, tokens or hashes.

Code capability does not prove the current live provider, audience, delivery or
inbox result. Verify production state and use normal scheduled evidence rather
than an unapproved test send.

Weekly Roundup slot-aware idempotence is **NATURAL VERIFICATION COMPLETE**.
Commit `5559499` (`Fix Weekly Roundup batch idempotence`) established identity on
`(digest_time, date_key, weekly_roundup_batch_slot)` with `claimed`, `sending`,
`sent`, `partial`, `failed` and `ambiguous` lifecycle protection. On Sunday
6 September 2026, the four scheduled slots ran naturally at 09:00, 10:00, 11:00
and 12:00 BST. Each selected 1,000 recipients and recorded 1,000/1,000 successful
application/provider-path acceptance, with distinct slot tracking identities and
cursor progression to 996, 1996, 2996 and 3996. No `E11000` duplicate-key conflict
was found, and subsequent production startup confirmed the slot-aware unique
index. No manual newsletter send was used for verification. These results close
the idempotence reliability-validation loop; they do not prove 4,000 inbox
deliveries, readership, absence of delayed provider failures or perfect
deliverability.

See [Newsletter Architecture](ARCHITECTURE/NEWSLETTER.md) and
[Newsletter Operations](OPERATIONS/NEWSLETTER_OPERATIONS.md).

## 8. Current social and growth workflow

Social publishing remains manual and editorially approved.

The working sequence is:

1. recommend an eligible public article;
2. wait for explicit editorial approval;
3. prepare the Facebook post and pinned comment;
4. prepare relevant Instagram and Threads copy;
5. add restrained hashtags and an engagement prompt;
6. preview the final platform result;
7. publish only with approval.

The unified Admin Social Publishing workflow prepares deterministic links, copy
and approved brand assets. It does not automatically publish or schedule.

Growth priorities are qualified Facebook traffic, newsletter ownership, SEO and
Discover visibility, strong local/topic authority and sponsor readiness.

Do not select or publish Manual Review, archived, source-only or unapproved
content. Do not confuse first-party Facebook UTM attribution with Meta platform
reactions, comments or shares.

See [Brand Assets](brand-assets/), [Analytics Architecture](ARCHITECTURE/ANALYTICS.md)
and [Engineering History](HISTORY/ENGINEERING_HISTORY_MASTER.md).

## 9. Current analytics-consent state

Commit `be0182b` (`Add consent-gated analytics tracking`) implemented a bounded
frontend consent layer for third-party analytics. It provides versioned Unknown,
Accepted and Rejected states; defaults fresh visitors to no third-party analytics;
dynamically loads GA4, Plausible and PostHog only after acceptance; owns SPA
page-view dispatch while disabling provider automatic page views (`send_page_view:
false` for GA4); disables PostHog autocapture and session recording; excludes
sensitive routes; normalises analytics URLs; gates custom events; supports
withdrawal and re-acceptance; and keeps a persistent Cookie/privacy settings
control with equally prominent Accept and Reject actions. Existing first-party
measurement systems were intentionally unchanged.

Pre-deployment verification passed 4 focused suites/17 tests, 10 regression
suites/118 tests, the production frontend build and `git diff --check`. No
unconditional provider loader, direct provider bypass outside
`analyticsProviders.js`, or enabled PostHog recording remained.

Render Auto-Deploy `dep-dam3mb3ncjis73cit8mg` deployed the commit on 17 September
2026 to service `cheshiretoday-migration-` (`srv-d5virmm3jp1c73c9d6tg`), Standard
instance `w8frn` (1 CPU/2 GB). It started at 20:10:36 BST, built successfully at
20:12:24, completed application startup at 20:13:09 and became live at 20:13:16.
The deployment duration was 2m40s.
Health returned HTTP 200 with `{"status":"healthy","service":"cheshire-news"}`;
no deployment-attributable traceback, OOM, exit 137, restart loop, Bad Gateway or
material 5xx was observed. The existing nonfatal Twitter-credentials warning was
not caused by this change.

Production browser acceptance observed the consent UI for a fresh visitor, no
GA4/Plausible/PostHog scripts before consent, persisted rejection with providers
unloaded across navigation/reload, settings reopening with the rejected state,
provider loaders/assets appearing only after acceptance, accepted reload without
duplicate script insertion, no provider scripts on a direct accepted-state
`/admin` load, accepted-to-rejected withdrawal, no provider initialisation on the
subsequent rejected reload, no PostHog recorder/session-replay asset at any stage,
working public pages, and a 390×844 mobile panel without horizontal overflow.

Classification: implementation **COMPLETE**; automated verification **PASS**;
production deployment **VERIFIED**; observed production consent behaviour **PASS
for the behaviours actually observed**; confirmed production defect **NONE**.
Overall event-level acceptance remains **ANALYTICS CONSENT PRODUCTION EVIDENCE
INCONCLUSIVE**. Available tooling could not provide both genuinely isolated
storage inspection and request-level interception/payload inspection, and a
second attempt correctly stopped as **EVENT-LEVEL PRODUCTION VERIFICATION TOOLING
UNAVAILABLE**. Exact production consent JSON, provider page-view payloads/counts,
one-event-per-route cardinality, event-level duplicate suppression, transmitted
URL normalisation, event-level `/admin` exclusion, immediate post-withdrawal event
suppression and provider-dashboard receipt therefore remain unproven. No
implementation work should reopen without defect evidence; complete the bounded
external verification when isolated DevTools/Playwright/CDP request inspection is
available. This evidence makes no legal-compliance, historical-data,
provider-dashboard or first-party measurement-policy conclusion.

## 10. Current monetisation model

### 5 October 2026 — homepage sidebar useful-guide substitution

Against `fdad609`, the homepage Amazon sidebar mount is replaced by at most one
existing measured guide card at `homepage_sidebar_guide`. Only registered
destinations present in the existing published-guide response are eligible;
the existing main-strip selections are excluded using the shared unchanged
daily selector. Empty/failed/disabled inventory renders nothing, without Amazon
fallback. The new slot mounts only at 1024px+, uses one column, and retains the
existing commercial measurement and separate consent-gated guide-click paths.
Sponsor, editorial allocation, main-strip props and backend/config remain unchanged.

Pre-commit RED coverage exposed the missing replacement, exclusions and inventory/
layout controls. Final regression: 77 tests across six suites passed; production
build passed with existing Browserslist warning (tests retain React act/fetchPriority
warnings). No production events or affiliate clicks were generated. The existing
ten-guide response cap can leave the slot empty; it is not a full catalogue scan.
Visual height acceptance and deployment remain separate gates.

### 5 October 2026 — homepage Finance eligibility accuracy

Against `8a1b593`, removed only the empty Finance sidebar pool's arbitrary
non-AI fallback. Existing money classification, AI exclusion, two-item housing/
planning enrichment, deduplication and six-card maximum remain unchanged. Fewer
eligible cards render fewer; an empty pool omits the section. Business, AI,
Hero/Latest, mobile layout, commercial modules, APIs and backend are unchanged.

Pre-commit RED: 4 failed / 6 passed, exposing unrelated stories labelled Finance.
Final homepage/component regression: 34 passed across five suites, including all
10 HomePageV1 tests. The housing fixture was corrected to account for two records
reserved by the existing earlier pool; production logic was not broadened.
Production frontend build passed. Existing React fetchPriority and stale
Browserslist warnings remain. No production operation occurred; deployment and
acceptance remain separate gates.

### 5 October 2026 — neutral article-sidebar heading

Against `8e8a0890fe8471366f0702dec37605e646b952dc`, the desktop article-sidebar
heading changes from “More in {pillarLabel}” to “Related stories”: UK can map to
Finance and related results can include other categories. This is heading copy
only; the existing badge, API request/limit, selection/order, sponsor/newsletter
fallback, Further reading and mobile behaviour are unchanged.

Pre-commit verification: the UK/mixed-category regression failed on “More in
Finance” (1 failed, 30 passed); after the one-line correction, 49 tests across
four article/related-story suites passed. Production frontend build passed with
the existing stale Browserslist-data warning. Deployment and production
acceptance remain separate gates; no production operation was performed.

### UX/commercial refinement batch 1 — deployed; production health verified

Implemented against `f4fb2bd28060655c3d3e6465bfc8737d36b40e28` and deployed in
`386887c8119467ca0e6dc7eb3ec72718633afe81` on `full-scrape-prod`. Render reached Live on the exact SHA and production health returned HTTP 200 / healthy. Exactly three changes: mobile article
More stories now uses the existing completion/expansion gate; desktop article
sidebar Latest and More from Cheshire Today presentation blocks are removed; and
the savings guide is removed only from `homepage_primary` rotation. Read more,
the >3-paragraph threshold, first-paragraph preview, navigation reset, main story
fetch/order/count/expansion, related stories, sponsor/newsletter logic, other
registries and the rotation algorithm remain unchanged.

Red verification: 9 failed / 9 passed before implementation. Final focused tests:
25 passed across 3 suites; related regression: 101 passed across 10 suites; full
frontend: 460 passed across 44 suites. Production frontend build and diff
whitespace checks passed. Existing ReactDOMTestUtils.act deprecation and stale
Browserslist data warnings remain. A test assertion was scoped to body content
rather than CSS-hidden desktop summary text; no production behaviour was changed
to satisfy that assertion.

Eight isolated local production-build browser scenarios passed at 390px/1440px:
long mobile collapsed/expanded, short mobile, four desktop sponsor states
(genuine/absent/house/error), and both homepage widths. Fixture API responses
were intercepted before navigation; 12 first-party measurement requests and 30
external requests were blocked/fulfilled locally, with zero forwarded external
requests, affiliate clicks or form submissions. No overflow or runtime errors.
The local built-page evidence remains the strongest browser acceptance evidence. A later isolated production-browser acceptance attempt was inconclusive because the temporary QA harness did not complete article discovery reliably; no production defect was demonstrated and no rollback was indicated.

No redesign, Mongo/guide-data change, affiliate destination/ID change, Amazon
change, measurement architecture change or Latest newest-first change. Homepage first-party guide-strip measurement and broader
homepage dedupe remain deferred. The desktop hero/headline issue was taken as a
separate bounded follow-up described below.

### Footer topic naming — deployed and production-healthy

Against baseline `f3fff461bb406bbcaa00962e4933787c18e6c79f`, NewsFooter's
misleading “Guides” heading was renamed “Topics”. AI & Tech still links to
`/category/ai-tech` and Finance to `/category/finance`. This is copy-only:
routes, navigation structure, homepage guide strips, monetisation, SEO and data
are unchanged. The correction was committed as
`f5af386a9557ab079231628aa9d7af4aad25c857`, pushed to `full-scrape-prod`,
confirmed Live on Render, and public health returned HTTP 200 / healthy.

The new footer regression failed before the copy change and passed afterward;
related verification passed 22 tests / 5 suites, full frontend 467 / 46 suites,
and the production build and whitespace checks passed. Isolated local built-page
checks at 1440x900 and 390x844 confirmed Topics, unchanged destinations, intact
layout, no overflow and no console errors. No production navigation, analytics
or affiliate clicks. Existing React and Browserslist warnings remain.

### Latest card consistency — local correction verified

The owner reported the desktop hierarchy deployed at `8ed336f` and visually
identified inconsistent Latest cards after Popular Guides. The post-guide
`latestSplit.remainingCards` omitted `variant="editorial"`, unlike the pre-guide
cards. The one-line presentation correction now supplies that same variant.
Allocation, ordering, counts, headline strip, guide position/rotation, navigation,
monetisation and backend/data are unchanged. The correction was committed as
`f07c792ed7646b63f01e61bd054dc56db855d477`, pushed to `full-scrape-prod`, and
subsequently confirmed Live on Render. Public health returned HTTP 200 / healthy.

Verification: HomePageV1 3 tests passed; related homepage/commercial regression
54 tests across 5 suites passed; full frontend 466 tests across 45 suites passed;
production build and diff whitespace checks passed. Existing React act,
fetchPriority development and stale Browserslist warnings remain.
Isolated local built-page checks at 1440x900 and 390x844 passed: desktop 12→36
and mobile 4→36 cards in fixture order, identical editorial styling before/after
the guide, unchanged insertion after six desktop/four mobile cards, functional
Show more, no overflow and no console errors. Local fixtures and restrictive CSP
prevented production analytics; no production navigation or affiliate clicks.

### Desktop lead-story hierarchy — implementation verified; deployment owner-reported

A separate bounded follow-up against deployed baseline
`386887c8119467ca0e6dc7eb3ec72718633afe81` changes only the homepage hero visual
order at `lg` widths and the matching loading skeleton. Below 1024px the existing
image-first presentation is preserved; at 1024px and above the existing single
category/headline/meta block is visually ordered before the existing hero image.
The card keeps one article link and one `h1`; hero selection, article allocation,
image crop/aspect ratios, sidebar, monetisation, guide rotation, backend and data
are unchanged.

A new `HeroStoryCard.test.jsx` covers the single-link/single-heading contract,
metadata, href, image identity/crop/eager/high-priority behaviour, responsive
ordering, missing image and failed-image behaviour. Focused/related verification
passed 53 tests; the full frontend suite passed 465 tests; the production frontend
build and `git diff --check` passed. Local built-page browser checks confirmed
text-first ordering at 1024px and above and image-first below it. The current lead
headline rendered fully inside the 1440×900 viewport; short/long headline and
missing/failed-image cases also passed.

The hero follow-up was committed as `8ed336fe426a140d2cabb006b2c405611e22d594`,
pushed to `full-scrape-prod`, and confirmed Live on Render. Public health returned
HTTP 200 / healthy. A direct local geometry check before push measured the lead
headline at 310–405px and the hero image beginning at 461px in a 1440×900 viewport,
confirming the intended text-first desktop hierarchy.

### Commercial Trust Phase 1 — deployed and production-accepted

Implemented against `full-scrape-prod` at `40b3da2` on 26 September 2026.
Guide tool visibility no longer depends on affiliate links; unlinked options
remain visible without outbound CTAs. The schema has no explicit editorial-pick
field, so the automatic top-pick panel is removed. Amazon search/fallback cards
hide prices/ratings and use neutral shopping copy; Amazon UK tags are replaced
deterministically after exact hostname validation. Existing first-party commercial
events now cover guide provider/quick-comparison and Amazon widget outbound links,
with bounded identifiers rather than URLs. Known affiliate-link patterns receive
sponsored relationship attributes; plain merchant links do not.

Title-only tool compatibility is retained: a trimmed name takes precedence over
a trimmed title, resolved on a copy without mutating guide data. Unlabelled tools
are omitted; valid configured order and link-independent visibility are preserved.
Local verification after this correction: 34 focused tests, 64 related commercial tests, all 446 frontend
tests across 43 suites, production frontend build and diff whitespace check passed.
See [Engineering History](HISTORY/ENGINEERING_HISTORY_MASTER.md#26-september-2026--commercial-trust-phase-1-local-implementation)
for historical red/green evidence and limits. Commit `3a9b81e` is now deployed in
`dep-dasccr0ae00c73avpep0` and production-accepted. Linked/unlinked and zero-link
comparisons, removal of automatic top picks, neutral Amazon fallback copy,
single UK associate-tag handling and commercial rel attributes passed the earlier
bounded Phase 1 acceptance. These are presentation checks, not conversion evidence.

On 27 September the separately authorised production snapshot transaction changed
exactly two `authority_pages` records / four business fields: EMPLA's link was
cleared in `best-ai-productivity-tools-uk` (advertiser 127533 closed 25 September);
Emma Sleep's link was cleared in `best-mattress-deals-uk`, monetisation changed
from `affiliate` to `none`, and its promotional provider copy was replaced with
the approved neutral text (79506 is Emma App, not Emma Sleep). Each record also
received an `updatedAt` timestamp. Complete post-images matched; all seven AI
providers, including the six alternatives, remained unchanged otherwise.

A private two-record BSON backup outside Git was flushed, read back and validated
with 0700 directory / 0600 file permissions before either write. Both conditional
updates matched/modified exactly one record; commit was acknowledged. The complete
education control document, public API and crawler response remained unchanged.
All three API/crawler checks and six desktop/mobile guide checks passed. Isolated
browser interception blocked 22 commercial requests across two passes (the first
needed a test-selector correction); zero were allowed through, with no synthetic
clicks, horizontal overflow or runtime errors. No application code, provider
account, sponsor inventory or replacement programme was changed. Rollback requires
separate approval; the backup is not authority to restore automatically.

Alison UK monetisation remains unresolved; its education-guide link and CloudLearn
remain untouched. Broader disclosure-page wording, guide quality, plain-link
attribution and product-specific data verification remain separate work. Existing
ratings and unrelated copy were deliberately preserved. Click events are not
Amazon purchase/conversion evidence. Detailed evidence is in the
[Production Timeline](PRODUCTION_TIMELINE.md#27-september-2026--commercial-trust-production-acceptance-and-affiliate-correction).

### Virtual-office editorial baseline — production verified 27 September 2026

The separately authorised single-record Mongo snapshot transaction corrected
`best-virtual-office-services-small-business-uk`: 13 approved editorial fields
plus `updatedAt`, removing the unsupported 4.4 rating and ranking/suitability
wording in the targeted copy. A private one-record BSON backup outside Git passed
0700/0600 permissions, fsync and exact decode/equality checks. The conditional
update matched/modified 1/1, exact complete post-image checks passed before and
after acknowledged commit, and no retry was needed.

Registered Office (UK) Ltd / MYCO Works and Virtual Office / Your Virtual Office
London retain their stored names/order, original affiliate URLs and advertiser
IDs 36030/83191. Monetisation remains `affiliate`; slug, category, published state,
unlisted sections, placements, measurement identifiers and application code are
unchanged. Both provider ratings are now null. API and crawler copy/link checks
passed; 1440px desktop and 390px mobile acceptance retained both linked CTAs,
frontend disclosure and existing commercial rel attributes, without overflow or
runtime errors. Two isolated browser passes blocked 22 commercial requests and
allowed zero through; no affiliate clicks were generated. The first pass needed
temporary selector/rel assertions corrected to match existing markup, not a
production fix. Crawler HTML retains its existing lack of a disclosure block;
the verified disclosure is the public React frontend's unchanged disclosure.

This is the clean baseline for the first virtual-office affiliate engagement
experiment, not evidence of conversion/revenue improvement or a launched variant.
Natural observation and any later variation remain separately scoped. No Awin,
configuration, provider-link or deployment change was performed by this task.
See [Production Timeline](PRODUCTION_TIMELINE.md#27-september-2026--virtual-office-editorial-baseline-correction).

The commercial strategy is affiliate-first and reader-focused.

Current code supports:

- authority and comparison guides;
- active affiliate products and guide recommendations;
- sponsored placement slots with bounded weighted rotation;
- placement impression and click counters;
- advertiser leads and Admin review;
- Stripe-supported advertising checkout and payment state;
- manual advert approval and live notification;
- house adverts through the placement architecture where configured.

Payment does not automatically publish an advert. Commercial presentation must
remain clearly labelled, relevant and non-intrusive. No revenue or conversion
performance is claimed here.

Commits `89916c4` (`Reduce article monetisation clutter`) and `5256bd7`
(`Suppress article house-guide sponsor fallback`) were deployed and
production-verified on desktop and mobile through Render deployment
`dep-da5bvarl550s7385krgg`, instance `f594w`. Normal article pages no longer
show generic Useful Guides, Amazon Top Picks or article house-guide/
house-affiliate fallback placements; genuine paid/local sponsor capability and
one article-specific newsletter invitation remain available. The contextual
recommendation system and homepage monetisation are unchanged. Verification
found no empty-gap or layout regression, health returned HTTP 200, and no OOM,
restart or material 5xx was observed. **ARTICLE MONETISATION RESTRAINT
PRODUCTION VERIFIED.** This is visual/placement evidence only: it does not show
improved monetisation performance, CTR or revenue, does not fully validate
contextual recommendations, and did not dynamically exercise paid sponsor
delivery.

Dynamic affiliate inventory and sponsor-impression bot filtering remain open or
deferred roadmap work, not completed operating capabilities.

See [Monetisation Architecture](ARCHITECTURE/MONETISATION.md) and
[Commercial Gap Map](commercial-gap-map/).

## 11. Current QA posture

The current evidence-backed QA posture is summarised in [QA Master](QA/QA_MASTER.md).
Detailed closure criteria are in [Open Findings](QA/OPEN_FINDINGS.md).

`QA-SEC-001` retained its original Critical severity but closed on 11 August
2026 after production Admin-password rotation, invalidation of nine pre-rotation
Admin sessions, successful replacement-credential and bearer-token verification,
and HTTP 401 rejection of the historical password. The current tracked tree
remains contained; reachable Git history still retains the revoked historical
credential and was not rewritten. Production remained healthy.

`QA-SEC-002` retained its original High severity and closed on 12 August 2026
after commit `b497635` replaced wildcard browser origins with the canonical
production origin and two explicit local-development origins. Deployment
`dep-d9u594oae00c73bs1lvg` became live on instance `qmqjs` at 12:12:56 BST.
Canonical-origin and hostile-origin preflights, Admin authentication compatibility,
health and public frontend smoke checks passed without a production regression.

`CT-QA-2026-003` retained its Medium severity and closed on 13 August 2026.
Commit `d8943e8` changed article lock-acquisition errors from warn-and-continue to
error-and-skip. Seven focused tests prove seed and atomic-acquisition exceptions
cannot proceed to generation, cleanup or lock deletion while held, successful and
stale-lock paths remain intact. The natural 18:00 run on instance `qc88z` acquired
`article_gen_2026081317` once, completed one generation and cleanup sequence in
105.98 seconds, and remained healthy with HTTP 200. No production lock failure was
deliberately induced; the natural run verifies normal-path compatibility.

Highest-priority unresolved or monitoring items are:

- **High — partial natural acceptance:** the confirmed RSS-preview import-quality
  defect is implemented, tested and deployed in `bbc526c`. Core incomplete-preview
  routing and bounded HTML-boundary behaviour are naturally verified without a
  confirmed deployment defect. Natural evidence for a continuation-ended source
  receiving a genuinely distinct complete public replacement remains outstanding;
  the five historical affected Guardian records remain a separate editorial repair.

- **High:** `QA-OPS-001` remains **HIGH OPEN — RECURRENT PRODUCTION OOM
  CONFIRMED**. Cleanup lifecycle and projection changes remain structurally safe,
  and commit `b3550c0` added `batch_size(250)` only to the projected short-content
  cursor. Natural runs on instance `zthtp` reduced that isolated RSS interval to
  +3.9 MB over 4,249 records in 2.68 seconds on 20 August 18:00 and +1.0 MB over
  4,264 records in 2.65 seconds on 21 August 06:00, versus a supplied pre-batch
  range of about +26 to +51 MB and mean of about +39.5 MB. Both runs removed zero
  records, completed normally and showed no material runtime regression, so
  `batch_size(250)` is a **provisional keep**. This does not resolve allocator/native
  retention, elevated cumulative RSS or the wider OOM risk. Standard 2 GB remains
  temporary production-safety headroom. The 21 August Business/Tech-to-visible-
  pool interval added +57.7 MB and is evidence for a separate review, not approval
  for a visible-pool change.
- **Medium:** Editorial Similarity’s numerical three-run observation-count gate is
  satisfied. Two bounded calibration rounds covered 27 labelled pairs and found
  overlapping positive/negative score ranges plus four false positives from the
  tested composite. The current scorer needs deterministic event-identity feature
  design before routing; thresholds, UI and enforcement remain unapproved and the
  scorer remains scheduled-only and shadow-only.
- **Medium:** `CT-QA-2026-004` records a cross-source same-event duplicate-identity
  limitation. A 10–14 August read-only ledger found zero confirmed or probable
  archived-to-reimport cases through the normal scheduled hybrid importer, whose
  exact active/archive identity protection is functioning. Four strong
  cross-source or cross-format same-event clusters remain evidence that changed
  URLs, titles and images can bypass deterministic identity checks. Score-only,
  band-only and the tested cross-source composite are not safe for Manual Review
  routing. Commit `5e8f0ef` implements the approved bounded deterministic evidence
  layer without enforcement. Its healthy 15 August 12:00 natural run logged 20
  `phase2a_event_anchors_v1` evaluations (19 scored and one `no_match`) in
  `scheduled_log_only` mode. Seventeen emitted compact codes, limited in this run
  to `format_guard`, `cross_source`, `same_run` and noisy `locality_overlap`.
  No high-specificity positive or `same_run_event_compatible` case occurred, so
  calibration remains open and Manual Review routing remains unapproved.
- **Closed — production verified:** `QA-A11Y-001`. Commit `dcd5cfa`
  (`Improve public search accessibility`) added durable `Search news` naming,
  native article-result links, ordinary Tab/Enter semantics, Escape dismissal
  with input-focus retention, and polite loading/result/no-result feedback.
  Deployment `dep-da82j9uk1f9s73dgc1mg` ran on Standard instance `9sflp`
  (2 GB RAM / 1 CPU). Desktop and 390×844 mobile production checks preserved
  the two-character threshold, five-result limit, real article destinations,
  modifier/new-tab/copy-link semantics, visible focus, usable touch targets,
  layout and public homepage/article/category/authority surfaces. Health was
  HTTP 200 with no browser-console, startup, Mongo, scheduler, OOM, restart or
  material 5xx anomaly. Failure messaging and stale-response cancellation are
  deployed and test-covered; no production failure was manufactured. This
  closes the identified search defect, not site-wide accessibility or WCAG
  conformance, and no arrow-key combobox behaviour was introduced.
- **Closed — production verified:** `QA-SEO-002`. Commit `24f381e` added
  first-byte `X-Robots-Tag: noindex, nofollow, noarchive` protection for `/admin`
  and `/admin/`, retained first-byte noindex on unsupported nested Admin paths,
  and made wildcard, Googlebot and Googlebot-News exclusions for `/admin` and
  `/api/admin/` explicit. Deployment `dep-da7ala710e5c738ovtm0` on instance
  `824s7` (Standard, 2 GB RAM / 1 CPU) was production-verified on 26 August 2026.
  Public homepage, category and article SEO, canonical/social metadata, JSON-LD
  and both sitemaps were preserved. Robots and noindex are indexing controls only;
  Admin authentication and API authorization remain the security boundary.
- **Production-verified material improvement:** `QA-PERF-001` is narrowed to
  record that its original homepage database/materialisation defect has received
  an evidence-supported optimisation. Commit `70057e1` skips the unused
  `count_documents()` call and caps Local and UK candidate materialisation at 100
  each only for the exact public `GET /api/articles?limit=80` list shape. Force-
  live and fallback caps and semantics, visibility, Mongo predicates, projections,
  sorting, filtering, 2:2 interleaving, incident/crime handling, boosting, dedupe,
  slicing and response contracts remain unchanged. Read-only sufficiency analysis
  found deepest contributing Local/UK positions 42/58: 60/60 and 80/80 matched
  but lacked the selected operational headroom, while 100/100 retained an exact
  ordered match; force-live reduction was rejected and fallback was unchanged.
  A bounded five-request comparison measured median handler time
  1,081.639→708.314 ms (-373.325 ms, 34.5%), TTFB
  1,868.333→1,544.086 ms (-324.247 ms, 17.4%), and total time
  1,897.497→1,587.383 ms (-310.114 ms, 16.3%). Count time fell
  123.102→0 ms, Local materialisation 366.840→255.975 ms (-30.2%),
  and UK materialisation 248.688→132.848 ms (-46.6%). All five responses
  returned HTTP 200 and 79 articles with stable bytes, force candidates 33,
  pre-dedupe/final 80/79 and fallback 0/5; exactly five markers were emitted,
  with no traceback, material 5xx, OOM, exit 137 or unexpected restart. This is
  bounded evidence, not statistical or site-wide performance closure. The median
  post-change TTFB-minus-handler residual is 839.327 ms; its framework, encoding,
  compression, proxy/runtime, network or other composition is unmeasured and must
  not be attributed without a separate read-only investigation. Classification:
  **MATERIAL IMPROVEMENT — QA-PERF-001 OPTIMISATION VERIFIED.**
- **Search Console canonical audit — monitoring only:** representative inspection
  on 7 September 2026 classified **Alternate page with proper canonical tag** as
  **MOSTLY HISTORICAL ALTERNATE URLS — CURRENT IMPLEMENTATION HEALTHY**. The
  report remained `Validation Failed` with 82 examples (validation 16–25 July;
  latest report update observed 4 September), but sampled query consolidation,
  historical UUID identities, current Mongo-ID canonicals, archived noindex,
  sitemaps and internal links were coherent. No current canonical defect or code
  change was justified. **DO NOT PRESS VALIDATE FIX NOW.** Allow natural Google
  recrawl and recheck after a later report update or a newly crawled current
  mismatch; the detailed evidence is in
  [SEO and Crawler Architecture](ARCHITECTURE/SEO_AND_CRAWLERS.md).
- **Search Console canonical follow-up — website PASS, Google discovery PENDING:**
  the 15–16 October 2026 read-only investigation found no current canonical defect
  in the inspected examples. March–April “Alternate page with proper canonical
  tag” records reflected the former UUID-canonical architecture; those UUID URLs
  redirect once to the current Mongo-ID article URLs, while archived examples now
  self-canonicalise and correctly emit `noindex, follow`. The legacy homepage
  `?category=` views intentionally canonicalise to `/`, and dedicated category
  hubs self-canonicalise. Three active sitemap articles — Wilmslow tea-and-biscuits
  gatherings, Nantwich Christmas lights and the Runcorn pub refurbishment — each
  returned HTTP 200 without redirect, emitted `index, follow`, and had exact
  agreement across requested URL, Mongo-ID canonical, `og:url`, JSON-LD
  `mainEntityOfPage` and sitemap URL. Search Console nevertheless reported all
  three as **URL unknown to Google**, with no crawl date, user-declared canonical
  or Google-selected canonical. Classification: **website canonical implementation
  PASS for inspected examples; Google discovery/indexing PENDING; confirmed current
  canonical defects NONE.** Do not request indexing or validation. Repeat read-only
  URL Inspection on 23 October 2026 for the same three URLs and, if available, one
  currently active article with an established Google crawl record; distinguish
  indexed, discovered, crawled-not-indexed and unknown states.
- **Active:** documentation reconstruction and pending-source reconciliation.

### 20 October 2026 — Stage 2Z-A Daily Brief memory observability

Stage 2X multi-run memory acceptance **FAILED** after same-instance process RSS
reached 1,086.6 MiB. Stage 2Y classified a bounded Daily Brief observability
phase as **READY**: the Daily Brief ran between the morning and noon article
imports while cumulative traced Python heap peak rose from 79.2 to 681.8 MiB,
but that timing does not prove causation.

Stage 2Z-A adds log-only, fail-open Daily Brief memory checkpoints at scheduled
start, subscriber materialisation, candidate/context preparation, recipient
selection, article selection, delivery preparation, provider return, completion
persistence and function return. Each marker contains only its fixed phase,
elapsed time, current/process-high-water RSS, current Python heap, cumulative
process tracing peak and allowlisted integer counts. It does not log subscriber
identity, article content, unsubscribe credentials, provider payloads or
exceptions, and does not reset the process-wide tracing peak.

RED evidence was three intended failures: two missing-helper failures and one
missing nine-phase sequence. GREEN verification passed 4 focused tests, 219
directly related newsletter/memory tests and 1,974 broader newsletter tests.
Python compilation and diff validation are recorded with the local handoff.
Subscriber queries and limits, recipient calculation and order, rendering,
provider batching/calls, retry handling, persistence and scheduler behaviour are
unchanged. The implementation was committed as
`f12d63532014f7b871a6e10e7deebb60194831e7` and deployed to production; deployment
`dep-dbc4k45g1s2s738dl4ig` became the observation baseline on instance `kgcpr`.
No production memory improvement was established by deployment. Nub fallback
production acceptance remains partially inconclusive.

### 21 October 2026 — Stage 2Z-C/D production observation and investigation

Stage 2Z-C observed the first natural Daily Brief with Stage 2Z-A. Delivery
acceptance **PASSED**, but memory acceptance **FAILED**: provider return occurred
after 10.75 seconds and completion persistence after 1,031.52 seconds, while
current RSS rose from 174.2 to 520.6 MiB and cumulative traced Python heap peak
reached 693.6 MiB. Current traced heap returned to 20.1 MiB. The observation does
not establish a leak or a production memory improvement.

Stage 2Z-D investigation completed and identified a confirmed high-cardinality
path of at least approximately
3,000 sequential awaited database operations for 1,000 Resend acceptances and a
shared-service snapshot ordering risk.

### 21 October 2026 — Stage 2Z-E/E1 post-provider diagnostics (committed and deployed)

Stage 2Z-E now snapshots the four bounded
provider-evidence fields and accepted-recipient strings before the first
post-provider persistence await. Later mutation of the shared email service can
no longer change the current Daily Brief's evidence or recipient ledger input.
No recipient selection, provider request, batching, accepted-send accounting,
digest completion, ledger eligibility, cursor advancement, database query or
schema contract changed.

Five new fail-open checkpoints distinguish acceptance snapshot, provider-evidence
persistence, final digest persistence, send-ledger persistence and batch-cursor
persistence. They retain the existing current/high-water RSS and
current/cumulative-peak Python-heap semantics and emit only fixed phase names and
allowlisted integer counts. RED evidence reproduced the snapshot race and missing
phase sequence. GREEN verification passed 128 focused tests and 1,981 broader
newsletter tests; existing warning debt remained. Python compilation and diff
validation are recorded with the local handoff. The per-recipient persistence
architecture was deliberately not optimised. Stage 2Z-E1 corrects two independent
QA blockers before commit: the successful persistence diagnostic is named
`inserted_evidence_count`, and a repository exception after possible partial
persistence now makes that count unknown and omits the completion phase rather
than emitting a false zero. Successfully completed idempotent or empty operations
still report zero new inserts. Stage 2Z-E/E1 was committed as
`a02993605e12d943f57cb25d09a27c741326661e` and deployed successfully. The
23 October Stage 2Z-F natural Daily Brief passed delivery safety and diagnostic
acceptance: 1,000 recipients were prepared and provider-accepted, 1,000 evidence
rows were newly inserted and 1,000 accepted-recipient ledger rows were recorded.
Evidence persistence took approximately 1,070.8 seconds while current RSS rose
from 370.6 to 661.3 MiB. Memory stability therefore remains **INCONCLUSIVE**;
delivery and diagnostic acceptance do not establish a memory improvement.

### 23 October 2026 — Stage 2Z-I retained-event lookup index (local only)

Stage 2Z-G/H traced the existing acceptance-evidence path and historical design.
For 1,000 valid acceptance rows with no retained events, the implementation makes
at least 3,000 sequential awaited database interactions: one message upsert, one
message readback and one retained-event lookup per row. Repository history contains
no prior implementation, rejection or removal of a retained-event lookup index.

Stage 2Z-I locally adds one non-unique compound event index, in existing query-key
order: `(provider, provider_message_id, correlated)`, named
`newsletter_provider_event_retained_lookup`. It uses the existing declaration and
startup `ensure_indexes()` path. The retained-event query, persistence algorithm,
event correlation, delivery accounting and failure behavior are unchanged. This
is a query-plan improvement only: it does not reduce the sequential-await count
and is not evidence of production memory recovery. Two focused tests failed RED
solely because the index declaration and provisioning were absent; the existing
fail-open initialization test passed. GREEN verification passed all 37 delivery-
evidence tests and 1,981 broader newsletter/provider/scheduler tests with 12
existing skips. Python compilation and diff validation passed. The change is
uncommitted and undeployed; actual production indexes remain unverified and
require a separately authorised read-only inventory before rollout assessment.

Rendered public metadata duplication is recorded as remediated, deployed and
production-verified. Legacy Python compilation and the original external-test
mutation boundary are remediated at repository level. These closures do not
close adjacent production or maintenance risks.

See [Completed Phases](QA/COMPLETED_PHASES.md) and
[Test History](QA/TEST_HISTORY.md).

## 12. Current active milestone

The active milestone is **production hardening, QA reconciliation and controlled
production observation**.

### Track 1 — Documentation authority

Completed and committed:

- Phase 7 concise current-state replacement and preservation verification;
- Project Master, architecture, operations, QA and roadmap reconstruction.
- archive privacy decision and privacy-safe repository archive creation.
- Phase 7.3 archive-link correction, removing repository Markdown dependencies on
  the excluded exact archive and making clean-checkout links use the privacy-safe
  archive.

Still pending:

- the earlier seven-file reconciliation was reviewed and committed as `109134b`;
  the current Editorial Similarity acceptance documentation awaits separate
  review/commit;
- receive and reconcile the ChatGPT export;
- preserve and reconcile structured Codex history;
- reconcile historical PDFs;
- continue reconciling later production evidence as it is verified.

### Track 2 — Production observation

- observe normal scheduler runs only;
- capture all fifteen article-generation memory markers, including both helper-
  return boundaries and bounded Python-heap diagnostics;
- continue post-run stability monitoring after the duplicate-cleanup lifecycle,
  projected-scan and observability improvements; first duplicate Stage 1,
  visible-pool work, short-content scan variability and high-start process memory
  remain material evidence areas;
- retain bounded Editorial Similarity score, band, reason and provenance evidence;
- continue labelled calibration of bounded event-anchor evidence using natural,
  high-specificity same-run cross-source cases;
- confirm Version 1 decisions, Manual Review and publication remain unchanged;
- make no calibration, threshold, UI or enforcement decision without a separate
  reviewed evidence gate and approval.

No manual import should be triggered solely to accelerate observation.

## 13. Immediate approved priorities

1. Keep the isolated short-content `batch_size(250)` change provisionally and
   continue cumulative memory monitoring; its two-run phase improvement does not
   close `QA-OPS-001`.
2. Observe visible-pool memory after the committed `9bf8877` planning-state
   streaming change; do not describe that implementation as still pending or
   infer OOM closure without production evidence.
3. Continue Weekly Roundup delivery, bounce and engagement monitoring without
   treating provider acceptance as final inbox delivery.
4. Investigate the separate Apple Mail/iPhone management-email CTA compatibility
   issue read-only: the blue CTA failed while the complete fallback link worked.
   The generic-entry UX defect is closed as `CT-QA-2026-007`; the precise email-link
   transformation remains unproven and no email URL change is approved here.
5. Keep inactive-subscriber hygiene as future work after that audit. Do not delete
   subscribers merely because no open was recorded; first analyse engagement
   history, account age, open/click evidence and tracking limitations, preview the
   affected population and define a safe deactivate/delete policy.
6. Measure/design the remaining post-handler/client TTFB residual read-only before
   any further performance optimisation.

Security and reliability take precedence over speculative features.

## 14. Near-term priorities

- investigate the remaining homepage post-handler/client TTFB residual without
  assuming a subsystem cause or proposing another Mongo/index/query change;
- preserve and improve hermetic test isolation;
- reduce compilation/build/test warning debt in bounded changes;
- validate GA4 configuration and reporting separately from first-party analytics;
- complete event-level third-party consent verification when suitable isolated
  request-interception tooling is available; this does not block unrelated
  analytics or growth work;
- repeat read-only Search Console URL Inspection on 23 October 2026 for the
  Wilmslow gatherings, Nantwich lights and Runcorn pub active article URLs, plus
  one currently active article with an established Google crawl record if
  available; distinguish indexed, discovered, crawled-not-indexed and unknown
  states, and do not change canonicals or request indexing/validation without a
  current confirmed mismatch; continue separate Google News and Discover review;
- continue quality-first commercial SEO and affiliate guide development;
- design evidence-backed dynamic affiliate inventory;
- complete sponsor workflow readiness and reporting checks.

Each item requires its own reviewed scope, tests and deployment/production
verification plan.

## 15. Deferred work

The following remain deferred or unapproved:

- Version 2 brand refresh until audience and business value justify a coordinated
  rollout;
- Similar Stories or similarity Admin UI;
- automatic similarity blocking, merging, routing, archive or deletion;
- broad Admin navigation/dashboard redesign;
- speculative database indexes, caching or optimisation without measurements;
- intrusive advertising;
- automatic social publishing unless separately designed, reviewed and approved;
- new Save Draft or Publish contracts outside existing editorial safeguards.

Version 1 duplicate prevention remains authoritative while similarity is
observational.

## 16. Current operating rules

- Read [Project Master](PROJECT_MASTER.md) first.
- Read this Current Operational State second.
- Verify repository and mutable production state before acting.
- Confirm whether requested work already exists.
- Make one safe action at a time.
- Prefer safe scripted edits.
- Use `/usr/bin/grep`, not `rg`.
- Do not use `npm start` unless explicitly requested.
- Run the smallest relevant test after each change, then related validation.
- Inspect the complete diff and run `git diff --check`.
- Do not push, deploy or mutate production without approval.
- Preserve intentional untracked files and unrelated user work.
- Do not trigger manual production jobs for ordinary QA.
- Keep OpenAI Admin-only and draft-only.
- Preserve Manual Review, Version 1 duplicate rules and newsletter security.
- Record implementation, deployment and production verification separately.
- Update the documentation layer that owns the evidence.

## 17. Session-start checklist

1. Read [Project Master](PROJECT_MASTER.md) and this file.
2. Read relevant architecture, operations, QA and roadmap records.
3. Verify branch, HEAD, latest commit and working-tree status.
4. Check current production state where facts may have changed.
5. Identify and protect affected production systems.
6. Confirm the exact task, mutation boundary and approval scope.
7. Make one safe action and verify it before continuing.

## 18. Session-end checklist

1. Run tests, compilation, build or checks appropriate to the task.
2. Review the exact diff and repository status.
3. Record commit, deployment and live verification as separate evidence.
4. Update the correct current, architecture, QA, history or roadmap document.
5. Record unresolved findings and closure criteria.
6. Preserve historical evidence and source limitations.
7. Confirm no production change remains undocumented.

## 19. Documentation links

### Governance and current state

- [Project Master](PROJECT_MASTER.md)
- [Privacy-safe archived Project State](ARCHIVE/PROJECT_STATE_REDACTED_2026-08-06.md)
- [Source Register](HISTORY/SOURCE_REGISTER.md)

### History and decisions

- [Engineering History Master](HISTORY/ENGINEERING_HISTORY_MASTER.md)
- [Decision Register](DECISION_REGISTER.md)
- [Production Timeline](PRODUCTION_TIMELINE.md)
- [Editorial Evolution](EDITORIAL_EVOLUTION.md)

### Architecture and operations

- [Architecture Master](ARCHITECTURE_MASTER.md)
- [System Overview](ARCHITECTURE/SYSTEM_OVERVIEW.md)
- [Article Pipeline](ARCHITECTURE/ARTICLE_PIPELINE.md)
- [Newsletter Architecture](ARCHITECTURE/NEWSLETTER.md)
- [Editorial Similarity](ARCHITECTURE/EDITORIAL_SIMILARITY.md)
- [Analytics Architecture](ARCHITECTURE/ANALYTICS.md)
- [SEO and Crawlers](ARCHITECTURE/SEO_AND_CRAWLERS.md)
- [Monetisation Architecture](ARCHITECTURE/MONETISATION.md)
- [Deployment](OPERATIONS/DEPLOYMENT.md)
- [Render Operations](OPERATIONS/RENDER.md)
- [Monitoring](OPERATIONS/MONITORING.md)
- [Scheduler Operations](OPERATIONS/SCHEDULER.md)
- [Newsletter Operations](OPERATIONS/NEWSLETTER_OPERATIONS.md)

### QA and roadmap

- [QA Master](QA/QA_MASTER.md)
- [Open Findings](QA/OPEN_FINDINGS.md)
- [Completed Phases](QA/COMPLETED_PHASES.md)
- [Test History](QA/TEST_HISTORY.md)
- [Roadmap Master](ROADMAP_MASTER.md)

### Supporting records

- [Brand Assets](brand-assets/)
- [Commercial Gap Map](commercial-gap-map/)

Pending ChatGPT, Codex and historical PDF evidence is registered in the Source
Register. No nonexistent future history file is linked here.

## 20. Reconstruction and verification status

### Completed locally

- exact byte-for-byte historical Project State archive;
- source register and authority model;
- engineering history reconstruction;
- decision register;
- production timeline;
- editorial evolution;
- current architecture set;
- current operations runbooks;
- QA master, live findings, completed phases and test history;
- evidence-backed roadmap;
- permanent Project Master;
- this concise Current Operational State replacement.
- privacy-safe repository archive, with the byte-exact source retained locally and
  excluded from Git.

### Pending

- ChatGPT export receipt and reconciliation;
- structured Codex-history preservation and reconciliation;
- historical PDF reconciliation;
- post-HEAD production-evidence reconciliation;
- final review and approved commit of this current authority reconciliation.

Complete historical reconstruction has **not** yet been achieved.

This file is the concise repository operational authority. The 5 October
reconciliation was committed as `109134b`. This update records deployment and
first-natural-run acceptance through `214f3d0`, with Editorial Similarity still
shadow-only. This documentation update awaits separate review/commit; mutable
production facts require fresh evidence.


## 21. 6 October 2026 sidebar package production acceptance

Production/origin advanced from `8e8a089` to `6683413` with the verified three-commit sidebar package:

- `8a1b593 Clarify article sidebar related stories heading`
- `fdad609 Remove unrelated homepage Finance fallback`
- `6683413 Replace homepage Amazon sidebar with a useful guide`

Pre-push combined verification passed: `full-scrape-prod` was exactly three commits ahead of origin, origin was an ancestor of HEAD, `git diff --check` passed, and the production frontend build compiled successfully. The tracked working tree was clean apart from the two protected untracked files.

The useful-guide change had already passed isolated visual acceptance at 1440px, 1050px, 1023px and 390px. The Amazon homepage sidebar block was absent; at most one useful guide rendered on desktop; the sidebar was not mounted below 1024px; the selected sidebar destination did not duplicate the visible main guide strips; and measurement used the distinct `homepage_sidebar_guide` placement without generating production clicks or external affiliate requests.

Post-deployment verification confirmed local and origin HEAD at `6683413b5838e9966a0239896e33c67fb819ea1f`, public health HTTP 200, and the live homepage HTTP 200. The live production bundle referenced `main.3b0dac66.js` and contained `Related stories` and `homepage_sidebar_guide`, while the old `More in ` heading was absent. The live homepage also exposed the expected registered guide destination `/guides/best-accounting-software-uk`.

**Production acceptance: APPROVED.** No corrective code change was required after deployment.

`7004994 Record sidebar package production acceptance` preserved this evidence.

## 22. 6 October 2026 education and regional public-eligibility acceptance

Five imported records were investigated read-only: the Scotland AI teacher,
Trump/RAF Fairford, The Papers, Chester University and the Scotland £5.8bn story.
All existed in MongoDB and none was archived or Manual Review-hidden. Chester
University was correctly local/public; Scotland £5.8bn was initially public; The
Papers was intentionally filtered; RAF Fairford remained excluded by the existing
UK utility policy. The AI-teacher false negative was caused by singular `school`
not matching `schools`.

`871874d Allow plural schools in UK education feed` changed only `school` to
`schools?`. Focused RED/GREEN evidence passed and production observation showed
the AI-teacher story public before the later regional-policy work. Historical
comparison established that the September state had no general Scotland/Glasgow
exclusion: Scotland £5.8bn and Glasgow council were historically eligible, so
their exclusion was a newly approved bounded policy rather than a revert.

`a527e74 Align public eligibility and Admin Articles` introduced
`backend/app/public_article_eligibility.py`. The public feed and main Admin
Articles list now share binary editorial eligibility; Admin applies it before
pagination/counting. Filtered records remain stored, Archive/Manual Review are
unchanged, `force_live` remains an override, and homepage rank/interleave and
rank-dependent sensitive caps do not define Admin visibility. Verification
passed 40 focused and 158 broader tests. Initial production checks excluded the
AI-teacher and £5.8bn stories and retained Chester, but Glasgow remained because
its summary said “one of the UK’s biggest ever”, and bare `UK` was incorrectly
treated as proof of national scope.

`b413282 Tighten regional UK scope eligibility` removed bare `uk`, `united
kingdom`, `britain` and `british` as sufficient rescue signals. Explicit
`UK-wide`/`nationwide`/across-or-throughout-UK-or-Britain forms and the existing
UK/British Government, Westminster, Bank of England, House of Commons, Downing
Street and National Grid signals remain. Exact Glasgow and incidental UK/British
fixtures were added while national-scope, Chester, Scotland and The Papers
counterexamples remain covered. The combined helper/Admin gate passed 43 tests;
compilation and whitespace checks passed.

Read-only acceptance on 6 October returned HTTP 200/healthy and 97 public
articles: 49 Local News, 17 Business, 13 UK News, 9 Tech, 8 Finance and 1 Tax.
There were no exact or >=0.85 title duplicates and no obvious sports, video,
podcast, gallery or The Papers leakage. The Scotland AI teacher, Scotland £5.8bn,
Glasgow council and specified The Papers headline were absent; Chester University
was present. No current non-local devolved-marker story supplied a national-scope
example, so preservation remains established by the current helper tests. The
live bundle retained `Related stories` and `homepage_sidebar_guide`, omitted the
old `More in ` string, and the homepage/health documents returned HTTP 200.

**Acceptance: APPROVED WITH OBSERVATIONS.** A Drumcree/Portadown article remains
in the window because its title/summary contains none of the approved regional
markers; changing that is a separate editorial-policy decision. RAF
Fairford/defence-security also remains unchanged. The previously named stale AST
test `test_every_other_server_decision_matches_baseline` existed before the
shared-helper refactor but is absent at `b413282`; no current test debt under that
name was silently “fixed” in this documentation task.

## 2026-10-06 — Resend delivery evidence production acceptance

Production deployment at `4f2f006` includes `f6ddd7b Add Resend delivery evidence foundation`.

Operational configuration completed:
- Resend webhook endpoint: `https://cheshiretoday.co.uk/api/webhooks/resend`
- Webhook status: enabled
- Subscribed events:
  - `email.sent`
  - `email.delivered`
  - `email.delivery_delayed`
  - `email.bounced`
  - `email.complained`
  - `email.failed`
- `RESEND_WEBHOOK_SECRET` configured in Render.
- Unsigned webhook requests are rejected with HTTP 400 `Invalid webhook`.
- Public health and homepage remained HTTP 200 after deployment/configuration.

Production smoke acceptance:

Successful-delivery path:
- Synthetic campaign: `resend-foundation-prod-smoke-20261006`
- Resend batch accepted one message.
- Acceptance evidence persisted.
- Correlated webhook events received:
  - `email.sent`
  - `email.delivered`
- Final provider-message state: `delivered`
- Complaint flag remained false.

Bounce path:
- Synthetic campaign: `resend-foundation-prod-bounce-20261006`
- Resend batch accepted one message.
- Acceptance evidence persisted.
- Correlated webhook events received:
  - `email.sent`
  - `email.bounced`
- Final provider-message state: `bounced`
- Complaint flag remained false.

The full production chain is therefore proven for both successful delivery and terminal bounce:

`campaign/run -> Resend provider message ID -> signed webhook -> normalized event -> correlated campaign/message state`

Additional observations:
- `email.delivery_delayed` events were also received successfully in production.
- Controlled production smoke tests have not yet been run for `email.complained` or `email.failed`; both remain covered by automated tests and supported webhook ingestion.
- Historical messages sent before the foundation have no provider-message backfill and therefore cannot be correlated retrospectively.
- Provider acceptance remains distinct from confirmed delivery in Admin terminology.
- No automatic complaint/bounce suppression-policy change was introduced by this phase.

Operational note:
The local `backend/.env` Resend API key was found stale/invalid during smoke testing. Production Render uses a different valid key. Production acceptance was therefore performed from the Render shell using the production environment.

## 23. 7 October 2026 local-RSS retail-offence correction

The archived Chester Standard record “Chester man banned from parts of city centre for four years over retail offences” exposed a narrow pre-rewrite classification gap: its final copy was crime-like, but the raw RSS text used “retail offences” and `CBO`, neither of which matched the existing gate. A proposed broad post-rewrite classifier was tested and reverted because existing unbounded terms produced false positives such as `kill` in “skills”, `rape` in “grape”, `trial` in “industrial” and `cop` inside unrelated words. That abandoned approach was not shipped.

`36aeafe Block retail offence stories in local RSS` instead made the smallest pre-rewrite correction in `backend/app/local_rss_editorial_policy.py`: `retail offence(s)` is now a bounded crime phrase, and the existing stab expression is word-bounded so it no longer matches “established”. Bare `CBO` was not added. The regression proves a fresh raw retail-offence candidate is rejected before rewrite or publication. The wider gate passed 149 tests with six existing warnings; Python compilation and `git diff --check` passed.

The first natural 7 October 06:00 BST observation found 19 active records created in the checked window, zero active retail-offence matches, no reappearance of the archived source record and continued Manual Review routing for sensitive/weaker candidates. A second healthy natural observation at 12:00 BST / 11:00 UTC found 26 active records and again zero exact active retail-offence matches. The archived record did not reappear. A new Cheshire Live crime story, “Man labelled 'persistent problem in Chester' hit with four-year city centre ban”, was retained hidden with `verification_status=needs_manual_review` and `rewrite_status=manual_review_required`, while ordinary local planning/school stories passed, including auto-screened examples.

This is accepted production evidence with an explicit limitation: duplicate/archive handling may independently intercept the exact archived record, so its absence in either run does not prove the new phrase matcher executed. The committed fresh-candidate regression remains the direct proof; a naturally occurring nonduplicate runtime example is optional follow-up, not a deployment blocker. A BBC sexual-assault record was present in the active collection as `ai_rewrite_auto_screened`, but active-collection presence does not establish public visibility because shared public eligibility is a separate layer; no production defect is inferred from that observation.

## 24. 7 October 2026 desktop Further reading completion

The earlier article-sidebar package was correct for neutral wording and restrained commercial/editorial inventory, but remained incomplete relative to eliminating the empty lower column on long desktop articles. Related stories, the genuine sponsor or newsletter fallback, and Further reading all ended in finite normal flow.

`0e4c408 Keep article further reading visible on desktop` leaves Related stories and sponsor/newsletter in normal flow and moves only the existing Further reading block into a direct child of the desktop `<aside>` with `lg:sticky lg:top-24`. The wrapper renders only when the unchanged, maximum-four Further reading inventory exists. The existing `/api/articles?limit=24` request, first-12 reservation, duplicate exclusions, sponsor/newsletter exclusivity and mobile/tablet-hidden sidebar contract remain unchanged. No filler, repeated advertisement, new request or backend work was introduced.

The focused restraint suite passed 36/36, the directly related ArticlePage/component checks passed, the production frontend build succeeded with only the existing stale Browserslist notice, and `git diff --check` passed. The deployed long-article layout was visually accepted by the owner; public health/homepage remained HTTP 200 and local/origin matched `0e4c408`. The unrelated `PublicMetadataUniqueness` harness still mocks only the default `HeroMonetisationStrip` export while `HomePageV1` imports named `selectHomepageGuides`; that pre-existing mock defect is tracked separately and was not changed as part of this sidebar work.

## 25. 7 October 2026 automatic article-depth production acceptance

`efc79b1 Tighten automatic article depth screening` keeps the existing evidence-led
prompt ranges advisory, requires source verification to remain silent in public
copy, narrowly routes source-audit narration to hidden Manual Review, and adds a
200-word floor only for automatic AI screening. It does not add a retry for short
output, remove the existing 1,000-character safeguard, require padding, or change
manual-corrected content.

The natural 18:00 BST / 17:00 UTC run created 18 records in the checked window.
There were zero `ai_rewrite_auto_screened` records below 200 words and zero
matches for the checked source-audit constructions. Four sub-200-word rewrites
(127, 161, 191 and 192 words) were retained with
`verification_status=needs_manual_review`,
`rewrite_status=manual_review_required` and
`manual_review_hidden_from_public=True`. Four clean rewrites at 209, 223, 260
and 271 words retained `ai_rewrite_auto_screened` / `ai_rewritten`. A 281-word
owner-corrected Wilmslow banking article remained
`manual_corrected_verified_limited` / `manual_corrected`.

**Production acceptance: APPROVED.** This run proves the observed production
boundary and retention behaviour for its checked window. It does not prove that
every future short article will be classified correctly beyond the implemented
rules and tests, and zero observed source-audit matches does not prove that such
language can never recur.

## 26. 9 October 2026 homepage sidebar freshness production acceptance

The Business, AI & Tech and Finance homepage sidebar audit found that all three
visible modules could continue into arbitrarily old inventory, and that import
or ObjectId freshness could outrank source publication time. A separate,
unrendered `financeArticles` allocation also reserved newer Finance candidates,
while bare `rate`/`rates` and `save` admitted vaccination and campaign-language
false positives. The backend supplied older inventory but was not the principal
defect because newer suitable candidates were already present. Hero and Top
Stories were verified as satisfactory and deliberately left unchanged.

`10d5a8a Keep homepage sidebar articles fresh` applies a seven-day eligibility
boundary based only on valid `publishedDate` values to the three visible sidebar
modules. Existing deterministic fresh-first ordering remains; modules render
fewer cards rather than using older stories. The dead Finance allocation and its
reservation side effect were removed, and visible Finance no longer treats bare
`rate`, `rates` or `save` as sufficient. Mortgage, interest/fixed-rate, ISA,
savings, tax and the existing bounded property/planning enrichment remain.
There is no random rotation, unrelated fallback, backend/API/public-eligibility
change or additional request.

QA was RED then GREEN: the focused homepage suite moved from **13 failed / 17
passed** to **30/30 passed**; related components passed **45/45**; the frontend
suite excluding documented `QA-MAINT-002` passed **553/553**; the production
build and `git diff --check` passed. `QA-MAINT-002` remains the pre-existing
`PublicMetadataUniqueness` mock omission of named `selectHomepageGuides`; it was
neither caused nor fixed here.

Local and `origin/full-scrape-prod` matched
`10d5a8a4452868a69b91484cc64b2f62d2f0f895` after push. Production health
returned HTTP 200 with `{"status":"healthy","service":"cheshire-news"}` and
the homepage returned HTTP 200. The owner then visually accepted the corrected
Business, AI & Tech and Finance sidebar behaviour; Top Stories remained
satisfactory and unchanged. **Production acceptance: APPROVED.** This verifies
the observed deployed homepage, not every possible future inventory edge case.

## 27. 14 October 2026 Editorial Similarity shadow-hardening acceptance

`214f3d04ad78d6a1aa34d09a3afb1d16e4bed6cf` deployed the correction/revision,
reporting-period, analysis/explainer and bounded statistical-release hardening
without changing score thresholds, comparison bounds or article insertion.
Render deployment `dep-db7a5mu7bikc73cpk2e0` on service
`srv-d5virmm3jp1c73c9d6tg` was Live from approximately 22:32 BST on 13 October.

The first natural run began at 06:00:00 BST on 14 October on instance `dxknx`,
acquired `article_gen_2026101405`, completed hybrid import at 06:02:01, returned
from the wrapper at 06:02:09 and recorded its final checkpoint at 06:02:10. One
lock acquisition, start, hybrid completion and wrapper completion were observed;
no overlapping execution appeared. The run logged 1,513 all-feed and 212 local
candidates, then category counters Local 4, UK 4, Business 3, Tech 4 and Sports
0. Their total of 15 is retained/imported accounting, not a public-visible count.

The evaluator ran with `shadow_mode=scheduled_log_only` across `category_rss`
and `local_rss_manual_review`, with `active` and `same_run` provenance. Four
diagnostics emitted `stage_transition_guard` and one emitted `format_guard`.
Neither `reporting_period_conflict` nor `statistical_release_identity` appeared;
their absence is not failure because the observed candidate set need not exercise
every branch. Existing Manual Review routing remained independently active.
Insertion continued, and no similarity-driven review routing, archive or deletion
was observed. Architecture separately guarantees shadow non-authority; runtime
observation confirms how this run behaved, not every possible future run.

Runtime was 130.00 seconds. Final process RSS was 283.6 MB, current RSS 280.3 MB,
Python heap current 12.7 MB and heap peak 76.7 MB. No fatal error, OOM, restart or
second execution was observed. The earlier 5 October 12:00 success took 124.16
seconds, but it is not an equivalent workload and does not isolate shadow cost.
Lock release, aggregate duplicate skips, aggregate Manual Review count and cleanup
removals were not separately logged. One natural run does not establish all future
performance or classification behaviour.

**Production acceptance: PASS for shadow-only operation.** Editorial Similarity
remains advisory. Any authoritative duplicate-review gate requires separate
engineering approval, RED/GREEN regression coverage and production QA.

### Reviewed-story evidence extraction follow-up — 14 October 2026

`78b7a5fb62461a796d15c8877eb7dd42498ab660` added bounded event evidence for
three human-reviewed relationships without changing numerical scoring or runtime
authority. Render deployment `dep-db7qp3ss728c73dhk330` became Live at
approximately 17:26 BST. The first qualifying natural run began at 18:00:00 BST
on instance `v7xh6`, acquired `article_gen_2026101417`, completed hybrid import at
18:02:28.854, completed the wrapper at 18:02:37.636 and recorded its final
checkpoint at 18:02:37.759. One execution was observed, with no overlap, fatal
error, OOM or restart. Successful lock release was not logged separately.

The run logged 1,485 all-feed, 225 UK, 62 Finance and 210 local candidates.
Category counters were Local 5, UK 4, Business 5, Tech 2 and Sports 0; they are
not public-visible article counts. Twenty-six bounded diagnostics used
`shadow_mode=scheduled_log_only`, the unchanged
`phase2a_event_anchors_v1` scorer, and the 50 active + 50 archived comparison
pool. Ten diagnostics used `local_rss_manual_review`, reflecting independently
authoritative review routing. Scores were 0–47 and all bands were `low`.
`stage_transition_guard` appeared twice; `format_guard`,
`statistical_release_identity` and `reporting_period_conflict` did not appear.
The logs did not establish a qualifying IMF, Worldpanel or surgery-account
comparison, so this run is not runtime proof of those branches.

Runtime was 157.76 seconds. Final process RSS was 381.3 MB, current RSS 382.0 MB,
Python heap current 18.4 MB and heap peak 84.3 MB. The accepted 06:00 run took
130.00 seconds with final process/current RSS of 283.6/280.3 MB and heap
current/peak of 12.7/76.7 MB. The workloads differ, so attribution of the increase
to Editorial Similarity is unsupported. Cleanup scanned 5,093 documents twice
and removed zero records. Aggregate skips and public-visible insertion totals
were unavailable. Health and homepage checks returned HTTP 200 on 15 October.

**Production acceptance: PASS for safe shadow-only operation.** Continue
natural-run RSS/runtime observation and seek real qualifying evidence for the new
branches. Comparison-pool and shortlist false negatives remain unresolved, the
structural-count test still expects four insertion sites rather than five, and
the 14 October 12:00 opportunity remains a separate investigation. No
authoritative duplicate detection, similarity-based suppression, automatic
Manual Review routing, archive or deletion is approved.

## 27 November 2026 — Guide social-preview image metadata (offline checkpoint)

The owner authorised a minimal correction for the confirmed missing Open Graph
image metadata in the public guide crawler renderer. The release worktree
`/private/tmp/ct-portrait-cards.TgHWpf6k/worktree` was clean with an empty index
at detached HEAD `3c7a62ce9de410f4020c7b574099d338a6e28dc9`. A fresh read-only
GitHub branch check confirmed `full-scrape-prod` at that same commit before edits.
This is a local, uncommitted checkpoint, not evidence of a new Live deployment.

Exactly four runtime lines were added to `serve_guide_html()` in
`backend/server.py`: `og:image` identifies the existing
`https://cheshiretoday.co.uk/social-share.jpg`, with width `1200`, height `630`
and type `image/jpeg`. The accepted preceding diagnosis verified that public
asset and identified absent image metadata in the Facebook-user-agent guide
response. No new image, image fetch, database field, dependency, global fallback
or rendering infrastructure was introduced.

Guide titles, descriptions, canonicals, content, affiliate links, publication
filtering, cache policy and thin-guide `noindex` remain unchanged. Browser SPA
routing, article-specific preview images and all other production source remain
unchanged. The four tags apply within the existing guide renderer only.

Focused verification used synthetic stored documents, disabled environment-file
loading, blocked network connections and did not invoke application startup.
The new `tests/test_guide_social_metadata.py` first demonstrated four expected
missing-image failures and one passing not-found control. After the correction,
the final focused selection returned **11 passed, 5 warnings, zero failures**
in 1.39 seconds, with zero network attempts. It covers Facebook, Facebot and
Googlebot guide responses, exact image tags, retained escaped metadata/content
and affiliate links, non-mutation, thin-guide noindex, not-found handling,
article-specific images, browser guide routing, active article indexing,
archive noindex and hidden Manual Review noindex. The five warnings concern
existing multipart and FastAPI lifecycle deprecations, not the four new tags.

An earlier combined run was stopped after five guide passes when the historical
`test_article_social_metadata.py` fixture patched `_find_article_by_any_id`,
while the current article renderer calls `_find_article_with_archive_provenance`.
Its attempted localhost test-database connection was blocked. No claim of a
passing result is made for that interrupted selection; the historical tests
were not edited. A new focused article-image control uses the current lookup
contract, and the final selection above completed without network attempts.

Independent read-only reviewer **Godel** accepted the bounded four-line runtime
patch and found no blocking source defect. Syntax and whitespace checks passed.
The original checkout, unfinished work and protected metadata are preserved;
neither paused scheduler development worktree was accessed.

Release remains pending separate commit, push and deployment authorisation.
Facebook cache state and a refreshed live preview have not been verified; local
metadata tests do not establish Facebook rendering or Google indexing success.
No article edits, affiliate clicks, test leads or configuration changes occurred.
Scheduler remains **PAUSED** and QA-OPS-001 remains **HIGH OPEN**. Scheduler
architecture development remains stopped; the unresolved 22 November batch-3
bookkeeping qualification is preserved and historical RSS/OOM causation remains
unproven. The next action is separate owner authorisation for the local commit
of this bounded correction, its focused regressions and this append-only record.

## 27 November 2026 — Dedicated self-storage guide image (offline checkpoint)

The preceding guide-metadata commit `39209d7aaa6bccf26e5295e895dabb6425f9d570`
was subsequently pushed with owner authorisation and verified Live in Render
deployment `dep-dc4mb50jo6nc73br82bg`. The authorised Facebook re-scrape returned
200 and displayed the generic Cheshire Today image; its missing-image warning
cleared, while the separate `fb:app_id` warning remained. Those observations do
not establish deployment or Facebook acceptance of the dedicated image below.

This local implementation began from that same detached HEAD, a clean release
worktree and empty staging. A fresh GitHub `full-scrape-prod` check matched HEAD.
The owner supplied the approved original PNG as an attachment, not an inferred
Downloads file. Its SHA-256 is
`173531b790f56c5fc363db3441bda84c6eb37d901b2ffcb14f31e83315bef9c8`;
the original remains unchanged. Visual inspection confirmed the approved
self-storage design, Cheshire Today branding, headline and subtitle, with no
merchant branding visible. No image was regenerated or creatively altered.

The approved 1732x908 PNG (2,114,895 bytes) was mechanically converted using the
existing Pillow dependency to `frontend/public/images/self-storage-guide-2026.jpg`.
Proportional Lanczos resampling produced 1200x629; a one-pixel bottom-edge
extension produces exactly 1200x630 without cropping or stretching the design.
The optimised RGB JPEG is 215,944 bytes, quality 88, progressive 4:4:4. SHA-256:
`33064c6a1e5ed64301f6506d006424c28cd931f10f5bd0815975fa9286cbf0d4`.

Only `serve_guide_html()` changes at runtime: the exact
`best-self-storage-services-uk-home-business` slug selects
`https://cheshiretoday.co.uk/images/self-storage-guide-2026.jpg`; every other
guide retains `https://cheshiretoday.co.uk/social-share.jpg`. The existing
1200x630 and `image/jpeg` tags remain correct. Canonicals, `og:url`, guide titles,
descriptions, content, affiliate links, noindex rules, article images, Admin,
browser metadata and other SEO behaviour remain unchanged. No database fields,
requests, dependencies, upload system or rendering framework were added.

`tests/test_guide_social_metadata.py` retains its substantive assertions and
extends coverage to 14 cases, including exact/other/near-match slugs across
Facebook, Facebot and Googlebot, thin guides, not-found handling, article-image
preservation and a real offline ASGI asset response with JPEG decoding. Before
the selector change, four intended cases failed and ten controls passed. The
final directly related selection, including existing browser-routing and article
indexing/noindex controls, returned **19 passed, 5 warnings, zero failures** in
1.58 seconds. Warnings are the existing multipart/FastAPI lifecycle deprecations.
Environment-file loading and external connections were blocked; there were zero
network attempts, no application startup and no real database or business jobs.

Independent read-only reviewer **Plato** returned **PASS** with no blocker,
verified the image and reproduced its mechanical conversion in memory. Tests
were not independently rerun. Syntax and whitespace checks passed. No frontend
JavaScript changed and no full frontend build was rerun; production packaging
and a fresh live Facebook preview remain release-stage verification gates.

The original checkout, unfinished-work identities and protected metadata remain
unchanged; neither suspended scheduler worktree was accessed. This checkpoint
is uncommitted and undeployed. Separate owner authorisation is required before
commit, push, deployment or Facebook cache refresh. Scheduler remains **PAUSED**,
QA-OPS-001 remains **HIGH OPEN**, scheduler architecture development remains
stopped, the unresolved 22 November batch-3 bookkeeping qualification remains,
and historical RSS/OOM causation remains unproven.

## 28 November 2026 — Subscriber-cleanup initiative closed (owner decision)

**Binding closure:** the owner accepts the completed reconciliation of all 840
Resend suppressions, preserves the previous September deactivation of 2,422 cold
subscribers, and accepts the final paginated engagement assessment as **HOLD**.
All further subscriber-cleanup queries, diagnostics and development are stopped.
Earlier task-specific query approvals do not authorise another attempt. Additional
cold-subscriber eligibility remains **UNKNOWN**, not zero eligible. No further
deactivation or permanent deletion is authorised. Preserve engagement, consent,
unsubscribe, lifecycle and suppression history; do not reactivate, delete,
unsuppress, resend, replay or repair cursors under this closed initiative.

### Last accepted subscriber census and suppression correction

The accepted 28 November population census records **14,268 total subscribers:
11,580 active and 2,688 inactive**. The final assessment independently completed
coverage of 14,268 subscriber records, but did not certify new engagement or
cleanup counts. These are recorded observations, not a fresh database query made
for this documentation checkpoint. Inactive does not mean unsubscribed, and the
historical 2,422 cold deactivations are not an additional population to add to the
census or suppression totals.

The separately authorised correction reconciled **exactly 25 previously locally
unsuppressed active subscribers: 23 Resend bounce and two complaint records**.
Only `provider_suppressed`, `provider_suppression_reason`,
`provider_suppressed_at` and `provider_suppression_source` were set. Provider
timestamps were UTC-normalised to BSON millisecond precision and source is
`resend`. The recorded transaction returned **25 matched, 25 modified and 25
exact transactional readbacks**, with all 25 other-field before-images preserved
and all 815 existing reconciled control records unchanged. One commit attempt
received majority acknowledgement at **15:43:01 GMT on 28 November 2026**.
Recorded independent post-commit primary/majority verification confirmed all 25
persisted results; no uncertain commit was automatically retried.

Accepted post-correction totals are **840 local provider suppressions: 808 bounce
and 32 complaint; 608 active and 232 inactive**, reconciled to the authoritative
Resend roster. The arithmetic active, locally unsuppressed population is
**10,972 = 11,580 - 608**. This is not a newly certified Daily Brief or Weekly
Roundup eligible-recipient count: preferences, protection and other selection
gates remain distinct. No lifecycle, preference, consent, unsubscribe or
engagement fields were changed by the correction.

The previously verified private before-image backup of the exact 25 records is
retained at
`/Users/iuliandumitrascu/.cheshiretoday-private-backups/provider-suppression-pre-reconcile-25-20261128T130918Z.bson`:
25 records, 15,810 bytes, owner-only file mode `0600` in a `0700` directory.
Its verified SHA-256 is
`9ccdc140870070664fa7f08148e7f34b297ac6ef794c180fe21ec47efaced171`.
Backup and transaction evidence are preserved; the backup payload was not opened
or reproduced for this documentation-only closure. No recipient identities or
recipient hashes, credentials or tokens are recorded here.

### Final bounded engagement assessment — accepted HOLD

The one-off read used sequential existing `_id`-indexed pages, primary/majority
reads, disabled retries and disk spilling, two-second individual deadlines and
the unchanged 90-second overall execution budget. Cursors were released between
pages. All **430 completed pages** have timing and coverage records; all **19
observed namespace/application-lock activity gates** were clear. Maximum page
duration was 697.678 ms; no individual query timed out.

| Existing evidence source | Records read / fixed coverage boundary | Completed pages | Coverage |
| --- | ---: | ---: | --- |
| Subscribers | 14,268 / 14,268 | 29 | Complete |
| Accepted-recipient ledger | 194 / 194 | 20 | Complete |
| Digest records | 339 / 339 | 4 | Complete |
| Engagement analytics | 57,652 / 57,652 | 116 | Complete |
| Provider-message mappings | 70,767 / 70,767 | 142 | Complete |
| Provider delivery events | 59,500 / 151,734 | 119 | Incomplete |

The run stopped at **88.077602 seconds** because only 1.922398 seconds remained,
insufficient to start another two-second query. **92,234 delivery-event records
were unread**. The overall budget was not widened or exceeded. No partial
result is extrapolated into subscriber eligibility, non-delivery or inactivity.
Independent reviewer **Cicero** reconciled 311 complete-source pages plus 119
event pages to 430, confirmed the unread count and budget stop, and returned
**HOLD**, not candidate-selection acceptance.

Zero/one-to-four/five-or-more attributable opportunities, all-history engaged
subscribers, the fully qualifying cold cohort, its confirmed-versus-uncertain
delivery split, a recommended deactivation count and a numeric post-cleanup
mailing forecast were **not certified**. Missing delivery is not confirmed
non-delivery; provider acceptance is neither confirmed delivery nor human
engagement. The proposed 170-day age / five opportunities in 90 days / 65-day
acceptance-span policy remains a reviewed proposal, not an executed cleanup or
a reconstructed September selection predicate.

The aggregate-only assessment audit is preserved at
`/private/tmp/ct-final-subscriber-engagement-20261128-audit.json`, SHA-256
`6dfcf7103aafd2ad989a7c7d38ca2970e8010b78c2080632b5d06fa4f2b13c39`.
It records each completed page and activity gate without subscriber identities.
The assessment made **zero database writes or subscriber mutations** and added
no permanent reporting code, index, dependency or infrastructure. Existing
implementation and all offline work remain preserved.

### Operational truth and continuing restrictions

**Production scheduling remains operationally ACTIVE despite the recorded owner
pause restriction.** Earlier dated statements that the scheduler was "PAUSED"
record the restriction and must not be treated as proof of actual disablement.
The discrepancy was verified before this closure; no scheduler configuration,
restart, resumption, worker activation or deployment is authorised or performed
here. Scheduler-ownership development remains stopped indefinitely. Neither
suspended scheduler worktree is accessed or changed by this checkpoint.

The last accepted Live production release remains
`50757f9899c8f536bbd94703ba14cd3c25e16ef7`; this documentation-only action does
not claim a fresh Render verification or alter production. **QA-OPS-001 remains
HIGH OPEN.** The unresolved **22 November Sunday Roundup batch-3 bookkeeping**
qualification remains: provider acceptance must not be promoted to confirmed
durable completion or delivery, and no retrospective replay or cursor repair is
authorised. Historical RSS/OOM causation remains unproven.

**Next action: none within subscriber cleanup.** Retain the accepted suppression
reconciliation and prior cold deactivations, preserve the evidence and existing
functionality, and stop. Any reopening requires a new explicit owner decision;
do not extend this initiative into another query, reporting or infrastructure
project. This append-only local checkpoint is uncommitted and undeployed.

## 29 November 2026 — Affordable local advertising pricing (offline implementation)

The owner approved final customer-payable prices of **Local Starter £15,
Local Featured £29 and Local Partner £59 per 30-day campaign**. The business is
not currently VAT registered and no VAT is currently charged. The £9.99 proposal
is cancelled. There is no discount, automatic renewal, subscription, long-term
commitment or 12-month price guarantee. The initial commercial target is ten
paying local businesses, subject to inventory; exposure and results are not
guaranteed. This is an offline implementation, not a release or outreach approval.

Work is isolated at
`/Users/iuliandumitrascu/Downloads/CheshireToday-Release-Worktrees/advertising-7e9f7ca`,
detached HEAD `7e9f7ca04710ae182b86350d8180dbc3b0e1f0ce`, exact parent
`50757f9899c8f536bbd94703ba14cd3c25e16ef7`. A fresh read-only GitHub branch check
still identified that parent as `full-scrape-prod`. HEAD adds documentation only;
production application functionality was retained before this bounded patch.
No new Render Live verification is claimed.

The accepted preceding authenticated readiness check found one archived internal
test lead, no external customer enquiries in the complete current Admin list,
four active house-guide placement rows and six expired rows, with no live paid
customer campaign observed. The Stripe live account returned two historical £49
internal-test Checkout sessions, both expired and unpaid, zero open sessions,
zero Stripe Payment Links and zero Stripe quotes; returned lists were complete.
Application pay-later tokens are separate and were not proven expired, but no
external lead obligation was identified. Off-platform agreements and deleted
historical records are not certified absent. No account/customer mutation was made.

Runtime scope is exactly four files: three advertising amounts in
`backend/server.py`; public pricing/terms in `AdvertisePage.jsx`; existing
starting-price fallback copy in `SponsoredPlacement.jsx`; and advertising price
guidance in `AdminDashboard.jsx`. The public proposition is “Local advertising
from just 50p a day”, supported by “£15 paid upfront per 30-day campaign. No
long-term commitment. No automatic renewal.” Prices consistently use 30-day
terminology. Copy explains manual approval, publication-based campaign start,
advertiser-supplied creative, recorded impressions/clicks/CTR reporting, no
guaranteed results/exclusivity and editorial independence. Local Partner retains
its Spotlight benefit with advertiser-supplied information and one consolidated
revision. Unsupported popularity, advertiser-dashboard and comparative-trust
claims were removed. Existing page styles, handlers and navigation are unchanged.

Package IDs, 30-day duration, weights **1/2/4**, priorities **10/20/30**, placement
eligibility/rotation, house guides, one-off GBP Checkout, paid verification and
manual approval are preserved. Whole-backend AST comparison confirms every
statement outside the advertising-package constants is unchanged. No receipt
rewrite was necessary for the observed cutover: there was no payable old-price
session. The existing mutable-lead receipt limitation remains relevant to a
future transition with overlapping differently priced sessions. No quote,
payment, test session, placement, schema, dependency or Stripe setting changed.

Focused offline verification: **9 backend tests passed, 16 warnings**, and
**56 frontend tests passed across three suites**, zero failures. The new backend
module `tests/test_advertising_pricing.py` reuses the existing source-extraction
pattern to execute actual production constants/models/checkout and payment-status
bodies with fake Stripe/Mongo operations and blocked external connections. It
does not import/start the application. Coverage verifies 1500/2900/5900 pence,
prevention of untrusted client-price overrides, pending approval,
invalid packages, unpaid/paid pay-later behaviour, provider-paid verification and
missing-transaction rejection. The warnings are existing multipart/UTC-datetime
deprecations exercised by unchanged production bodies.

Frontend selection: new `AdvertisePage.test.jsx`, updated
`SponsoredPlacement.test.jsx`, and existing
`ArticlePageV2MonetisationRestraint.test.jsx`. It covers all three selected prices,
review-before-request behaviour, enquiry/checkout payload consistency, approval
copy, scrolling restoration, genuine sponsors, house-guide preservation and
article fallback suppression. No real payment, advert click or lead was created.

The production frontend build compiled successfully with existing Node fs.F_OK
and stale Browserslist-data notices. Existing installed dependencies were reused;
generated output is outside the worktree at
`/private/tmp/ct-advertising-pricing-20261129/build`. Its source maps match all
three changed frontend runtime sources exactly. Safari reviewed that actual build
on localhost with a restrictive response policy blocking APIs and external
requests. At 320px and 390px, package cards stack and price text wraps readably;
at 1440px the three-column presentation remains intact. The 390px enquiry form
shows the selected £15 price and approval/start terms. No clipping was observed
in those screenshots; this is not a numeric overflow audit, physical-iPhone
acceptance, full accessibility certification or live Stripe redirect/email test.

Independent read-only reviewer **Godel** returned **PASS**, finding no blocker or
scope creep in the implementation/tests and confirming backend-only-price and
frontend-copy boundaries. The reviewer did not rerun tests or perform the browser
checks. Python syntax and diff whitespace checks passed.

Manual renewal remains expiry followed by a fresh order/payment, verification,
approval and new placement. Editing an existing placement still resets dates;
do not use it to append time or shorten an unexpired paid campaign. Automatic
continuity and reserved inventory are not promised. No renewal redesign is added.

All preceding documentation bytes are preserved. The original checkout remains
at `b25bc92b` with unrelated unfinished work retained. Neither suspended scheduler
worktree was accessed or changed; no missing temporary checkout was repaired.
No commit, push, deployment, production database operation, live charge, outreach,
subscriber cleanup or scheduler action occurred. Production remains unchanged.
Production scheduling remains operationally active despite the owner pause
restriction; scheduler development remains stopped. **QA-OPS-001 remains HIGH
OPEN**, the unresolved **22 November Sunday batch-3 bookkeeping qualification**
is preserved, and historical RSS/OOM causation remains unproven.

Next action: separate owner authorisation for a bounded local commit after review
of this implementation checkpoint. No release or commercial outreach is authorised.

## 29 November 2026 — Advertising campaign social preview (offline implementation)

The owner approved the displayed campaign JPEG and the exact route-specific
metadata correction before implementation. Work began from clean detached HEAD
`923f42d6f8a14d6aca17a603af8778a6b0f5288e` in the durable advertising release
worktree. A fresh read-only GitHub check confirmed `full-scrape-prod` at that
same SHA. This is not a new Render Live verification or release. Earlier
metadata decisions `6bfe896`/`1e5c2da`, the newsletter landing implementation
`d845ddd`, and guide fixes `39209d7`/`50757f9` were reviewed to preserve managed
page ownership and avoid global homepage fallbacks or duplicated metadata.

Exactly six files comprise this local change: `backend/server.py`,
`frontend/src/pages/AdvertisePage.jsx`, its existing focused test file,
`tests/test_advertise_social_metadata.py`,
`frontend/public/images/cheshire-today-advertising.jpg`, and this append-only
checkpoint. No shared index template, global metadata owner, dependency,
database field, advertising feature or rendering framework changes.

The approved 1200x630 RGB JPEG is copied unchanged, not redesigned or recompressed:
335,205 bytes, SHA-256
`5b2772918ff808971faa221963d62b95eac4267249dfd034b285674fd46f580d`.
The owner-approved logo-reference replacement is retained exactly. Its original
attached campaign PNG remains preserved separately with verified SHA-256
`97bf71672f5bae3ada4699068caa2684575dd150c41322f627162b216525bc1b`.

Only exact `/advertise` and `/advertise/` GET/HEAD responses use a bounded helper
inside the existing SPA-serving path. It retains the built application's body
and scripts and replaces only the designated head tags, identically for ordinary
browsers and recognised crawlers. Canonical and `og:url` become
`https://cheshiretoday.co.uk/advertise`, excluding attribution queries/fragments.
Title/OG title are `Advertise on Cheshire Today`. Description/OG description reuse
existing approved page copy: "Local advertising from just 50p a day. £15 paid
upfront per 30-day campaign. No long-term commitment. No automatic renewal."
The dedicated image is `/images/cheshire-today-advertising.jpg`, with absolute
HTTPS social URLs, width 1200, height 630 and `image/jpeg`; corresponding Twitter
fields and descriptive image alternatives agree. Existing cache semantics,
robots directives, site/app metadata and structured data remain unchanged.

AdvertisePage now owns the same metadata through the existing page-local
`Helmet defer={false}` convention. The existing homepage reconciliation owner
and `data-rh` shell-tag ownership are unchanged. This covers SPA navigation as
well as direct first-response metadata. Payment/enquiry subroutes and near-match
paths do not inherit the campaign override. No redirect, new crawler renderer,
API/database lookup, image fetch or global fallback is introduced.

Before runtime edits, eight raw-response cases failed on the inherited homepage
canonical; two frontend metadata cases failed on the inherited homepage title,
while all nine existing advertising controls passed. Final focused verification
returned **50 backend passes, 21 warnings, zero failures/skips**, plus **15
frontend passes across AdvertisePage and NewsletterPage**. Backend coverage uses
actual offline ASGI responses, exact image decoding/hash, route isolation,
GET/HEAD parity, existing guide/article/newsletter preview controls and existing
advertising checkout/payment safeguards. Environment-file loading and external
socket connections were blocked; application startup was not invoked. All
payment/provider/database operations were synthetic. No real charge, advert
click, enquiry, send or scheduled business callback was executed.

The production frontend build compiled successfully into
`/private/tmp/ct-advertise-social-20261129/build`, outside the worktree. Eight
additional offline checks against that actual minified build passed browser/
Facebook/Facebot/Googlebot and clean/attributed-path parity, unique metadata,
unchanged body/scripts, HEAD headers and the exact packaged JPEG. Its source map
matches the current AdvertisePage source exactly, and CSS is byte-identical to
the accepted pricing build. An initial provenance helper used an overly strict
source-map path suffix; correcting that inspection selector passed without a
source/build change. Known Node fs.F_OK/Browserslist notices remain. Backend
warnings comprise existing multipart/FastAPI/UTC-datetime deprecations and one
known gzip closed-file cleanup warning; none was hidden or repaired in this scope.

Independent read-only reviewer **Wegener** returned **PASS** for the bounded
source/test correction, with no blocking implementation defect. The reviewer
did not rerun tests or inspect production. A reported test qualification was
corrected: the navigation scenario now forces a fresh MemoryRouter mount so its
initial UTM/fbclid route really applies. The affected 11 AdvertisePage cases were
rerun and passed; the reviewer accepted that setup correction. Production source
and build did not change. The original four NewsletterPage passes remain valid;
these repeated runs are not added together to inflate totals.

Limitations remain explicit: navigation uses the actual AdvertisePage and
PublicMetadataDefaults with a minimal home metadata fixture, not a complete
live-site browser journey through every page owner. Hydration from the rewritten
server head was not independently exercised in a real browser. The bounded head
replacement relies on the current quoted attributes and literal `</head>`;
actual public-template and minified-build checks establish this snapshot, not
arbitrary future HTML transformations. No Facebook re-scrape, live public asset
check, actual-iPhone acceptance, indexing request or production claim is made.

Whole-backend AST comparison confirms every statement outside the new helper and
the two exact route handoffs is unchanged. Removing only the new Helmet import,
constants and block reproduces AdvertisePage's prior source byte-for-byte.
Prices £15/£29/£59, duration, rotation 1/2/4, placements, house guides, manual
approval, checkout/payment verification, enquiries, article metadata, authority
guide images, homepage metadata, robots/noindex and unrelated functionality are
preserved. Original unfinished work remains untouched and neither suspended
scheduler worktree was accessed. All earlier documentation bytes are preserved;
staging remains empty. No commit, push, deployment, production data/configuration
change or operational activation occurred. QA-OPS-001 remains **HIGH OPEN**;
scheduler development stays stopped, the last recorded production scheduler state
is active despite the owner pause restriction, the unresolved 22 November batch-3
bookkeeping qualification remains, and historical RSS/OOM causation is unproven.

Next action: separately authorise the bounded local commit after reviewing this
implementation checkpoint. Push, deployment and live Facebook acceptance require
their own subsequent approval; no commercial publishing is authorised here.

## 29 November 2026 — Advertising social-preview production acceptance

Following separate owner approval, the six-file correction was committed locally
as `fbef7485b629000d859554bdf974e0ff31ed893d`, exact parent
`923f42d6f8a14d6aca17a603af8778a6b0f5288e`. All six accepted file hashes,
clean release worktree and empty staging were reverified before release. GitHub
still matched the parent; Render showed it Live, Auto-Deploy On Commit and one
configured instance, with no competing deployment observed. At 20:12:47 GMT,
the authenticated process-local activity report was known/ok, all eight counters
were zero, runtime instance matched the single-instance shell and worker count
was one. Health was healthy and the next scheduled operation was 30 November
06:00 GMT. These are point-in-time checks, not a distributed execution lock.

One normal fast-forward push advanced `full-scrape-prod` from `923f42d` to the
exact approved `fbef7485b629000d859554bdf974e0ff31ed893d`; remote HEAD was
independently rechecked. Existing Auto-Deploy created
`dep-dc68f1a9lscs73870hv0` at 20:13:57 GMT. Render confirmed Deploy succeeded/Live
for that exact commit after 2m39s; logs recorded application startup at 20:16:33
and service Live at 20:16:36. No manual or duplicate deployment was triggered.

Bounded live HTTP acceptance confirmed `/advertise` returns 200 with identical
ordinary-browser and simulated Facebook-user-agent HTML, one self-canonical and
matching `og:url`, the approved title/description and dedicated image metadata.
The public JPEG returns 200, `image/jpeg`, 1200x630 and 335,205 bytes; SHA-256
remains `5b2772918ff808971faa221963d62b95eac4267249dfd034b285674fd46f580d`.
Before/after sampled metadata matched exactly for the homepage, the Glebe Farm
cafe article (`69adb9abe6bdac81ac9b81f9`), the self-storage guide and the
virtual-office fallback guide. Their observed indexing directives and guide
affiliate-anchor fingerprints were unchanged. This is representative acceptance,
not a claim to inspect every page. Public health remained healthy.

Safari displayed the live advertising page, its £15/£29/£59 per-30-day prices,
existing enquiry controls, payment/manual-approval terms and campaign reporting.
No enquiry, payment or advertising click was submitted. Checkout, enquiry and
placement preservation relies on the reviewed unchanged source and earlier
accepted offline controls, not a new end-to-end payment or campaign transaction.

The authenticated Facebook Sharing Debugger initially retained its 12 May scrape,
homepage identity and inferred-image warning. Exactly one authorised Scrape Again
refresh returned 200, changed canonical/`og:url` to
`https://cheshiretoday.co.uk/advertise`, and displayed the approved complete
campaign image and advertising title/description in the native link preview.
The prior warning was no longer displayed. Facebook's actual scrape is distinct
from the simulated-user-agent HTTP checks above. The preview's reported identity
is the advertising page, not the homepage; no preview/ad click or publication
was used to manufacture acceptance.

Production scheduling remains operationally **ACTIVE**, with all eight jobs and
next article generation at 30 November 06:00 GMT. Startup logs also confirmed
the existing enabled configuration. The owner's pause restriction is not proof
of actual disablement; no scheduler setting, worker, ownership architecture or
explicit resumption was changed here. QA-OPS-001 remains **HIGH OPEN**. Preserve
the unresolved 22 November batch-3 bookkeeping qualification and unproven
historical RSS/OOM causation. Suspended scheduler worktrees were not accessed.

No tests/build were repeated, no implementation changed after acceptance, and no
additional commit, production data edit or commercial publishing occurred. This
append-only release record is local and uncommitted; the Live release remains
the exact approved `fbef748`. Any documentation commit or campaign publication
requires separate owner approval. No further operational action is authorised.

## 29 November 2026 — Bounded desktop hybrid editorial layout, local acceptance

Owner authorised an offline desktop-only hybrid correction, not a redesign or
release. The release worktree remains detached at
`fbef7485b629000d859554bdf974e0ff31ed893d`; fresh remote verification matched
`full-scrape-prod`, and authenticated Render inspection confirmed that exact
revision Live on `dep-dc68f1a9lscs73870hv0`. Initial staging was empty. The
existing local production-acceptance append above was retained in full. Accepted
natural-proportion image decisions from `2924a8ae`, `9bb8e5ee` and `3c7a62ce`
were reused; no cropping, side panels or image-height caps were reintroduced.

Runtime scope is only `CompactArticleCard.jsx`, `HomePageV1.jsx` and
`ArticlePageV2.jsx`. An opt-in `desktopCompact` presentation applies exclusively
at the existing `lg` breakpoint (1024px). Each affected section retains its first
three prominent cards with identical geometry; subsequent stories use paired
image-beside-text cards with 112px-wide natural-proportion portrait photographs;
landscape images retain their existing cover behaviour. An unpaired final card
spans the row. Homepage Latest, Business & Finance and More
Stories, plus article-page More Stories, opt in. Existing first-six guide
insertion, ordering, selection, Hero exclusion, deduplication and category logic
are unchanged. Hero, Top Stories, article hero, related sidebar, shared image
helper, branding, typography, advertising call sites, SEO/social metadata and
backend are untouched. Existing links, image-error handling and portrait
no-zoom behaviour are retained. Advertising and guides retain their insertion
positions in the content order; their absolute vertical coordinates naturally
move as editorial sections become shorter.

Focused coverage comprises the new `CompactArticleCard.desktop.test.jsx` and
updates to `HomePageV1.test.jsx` and
`ArticlePageV2MonetisationRestraint.test.jsx`. It verifies opt-in/breakpoint
behaviour, natural portraits, replacement/error/legacy images, section order,
expansion, guide placement and four/five/six-card pairing. Final verification:
**205 passed, seven suites, zero failures**, using the three files above plus
`CompactArticleCard.mobile.test.jsx`, `PortraitArticleCards.test.jsx`,
`ArticleCardImage.test.jsx` and `homepage/HeroStoryCard.test.jsx` with
`CI=true npm --prefix frontend test -- --watchAll=false --runInBand
--runTestsByPath` and those exact seven paths under `src/`. The production build
passed with `REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk` and
`BUILD_PATH=/private/tmp/ct-desktop-hybrid-20261129/build`; final bundles are
`main.fc540be9.js` and `main.db6394a7.css`. Source-map checks matched all three
runtime sources. Existing React fetchPriority, Node fs.F_OK and Browserslist
notices remain; no dependency or framework was added. Earlier test-setup errors
and one command containing a nonexistent test path were corrected before this
final clean selection; they are not counted as successful acceptance runs.

Actual Safari before/after comparisons used the same fixed public article data
and original public photographs in the complete baseline/candidate builds at
1024, 1280 and 1440 CSS pixels. Inert local GET fixtures prevented production
analytics, advertising events or business submissions. Baseline source maps
matched HEAD. Screenshots were captured inline in the review. Fully loaded
section heights (before -> after, pixels, rounded) were:

| Width | Latest | Business & Finance | Homepage More Stories | Article More Stories |
| --- | --- | --- | --- | --- |
| 1024 | 1908 -> 1809 | 1586 -> 1491 | 1585 -> 1486 | 904 -> 801 |
| 1280 | 1992 -> 1692 | 1688 -> 1417 | 1688 -> 1365 | 975 -> 781 |
| 1440 | 2020 -> 1674 | 1717 -> 1423 | 1716 -> 1370 | 975 -> 781 |

Every comparison retained identical story order/counts and first-three card
geometry. Delamere Manor displays the full four-person photograph at 112x140px;
Wilmslow and Sandbach portrait examples display at 112x149.33px. Natural aspect
ratios, top-aligned text and complete image edges were verified without panels
or distortion. No homepage overflow was observed. At a 1024px viewport the article
root has a `scrollWidth` of 1033px in BOTH baseline and candidate: this pre-existing
9px overflow is not fixed here, and no page-wide zero-overflow claim is made.
Changed cards remain within their column. Existing three-line headline clamping
remains, including narrower text at 1024px; first-row natural portraits may
still create uneven feature-card baselines by deliberate accepted design.

No fresh mobile-browser or iPhone visual acceptance is claimed. A mobile UI
comparison was blocked by the earlier desktop-only review restriction and was
not retried. Below-1024px compiled CSS is byte-equivalent to the baseline after
excluding desktop media rules/comments; focused mobile and breakpoint controls
pass. This is source/CSS/test preservation evidence, not actual-phone acceptance.

Independent read-only reviewer Anscombe returned **PASS for the bounded local
implementation**, with no remaining source-review blocker. The review caught a
five-card pairing defect and a permissive Business test setup; both were fixed
before the final test/build/browser snapshot. The reviewer required the 1024px
overflow and absent fresh mobile visual acceptance qualifications above. No
independent reviewer edited files or reran tests. This verdict does not authorise
release. Comparison data and measurements remain under
`/private/tmp/ct-desktop-hybrid-20261129/` as temporary review evidence.

All pre-task documentation bytes are preserved. Staging remains empty; original
unfinished work is untouched and suspended scheduler worktrees were not accessed.
No commit, push, deployment, production data/configuration change or commercial
publication occurred. QA-OPS-001 remains **HIGH OPEN**. Scheduler development and
subscriber cleanup remain closed; the last recorded production scheduler state
is operationally active despite the owner pause restriction. Preserve the
unresolved 22 November batch-3 qualification and unproven historical RSS/OOM cause.

Single next action: owner visual approval of the actual desktop before/after
comparisons. Any local commit or release requires separate authorisation.

## 29 November 2026 — Desktop hybrid visual HOLD and bounded refinement

Fresh actual Safari review superseded the preceding local visual assumption:
the owner held the hybrid release after inspecting the saved comparisons.
Independent reviewer Singer confirmed a 1024px headline-readability regression;
the owner additionally identified undersized landscape thumbnails, excessive
internal gaps and low category/headline alignment in the 1280px Business view.
Those findings were not dismissed as accepted full-photo trade-offs. The earlier
implementation/test record remains historical evidence, not release approval.

The owner then authorised a bounded offline refinement. Pre-change detached HEAD
and fresh remote `full-scrape-prod` both remained
`fbef7485b629000d859554bdf974e0ff31ed893d`; staging was empty. The documentation
snapshot was `b378627f7edeb25933a9919f12ade76ee863a45ba053f27145695df796270523`
(233,580 bytes). All existing unfinished changes were retained; suspended
scheduler worktrees were not accessed. No fresh Render operation was needed or
performed; the preceding verified production release remains the checkpoint.

Runtime scope is four files: `CompactArticleCard.jsx`, `ArticleCardImage.jsx`,
`HomePageV1.jsx` and `ArticlePageV2.jsx`. Only opt-in desktop compact cards change.
Two optional orientation-specific frame-class props reuse the shared image
helper's existing verified/native orientation; their defaults preserve every
other consumer. Portrait photographs remain 112px wide at their natural ratio.
Nonportrait thumbnails grow responsively to a maximum 160px and 40% of available
inner-card width. Desktop frame aspect and image height are automatic, preserving
the complete landscape/square source proportions rather than stretching or
forcing an arbitrary-height frame. Desktop compact hover scale is reset to one,
so the enlarged images do not clip their edges on hover. Existing mobile hover,
source replacement, error and fallback behaviour remain intact.

The low category position was traced to a 24px line-height inherited from the
homepage text wrapper. Desktop compact categories now use 12.5px line-height;
their following gap drops from 8px to 4px. Card padding and image/text gap reduce
from 16px to 12px; the headline-to-footer margin reduces from 16px to 8px and
horizontal footer spacing reduces from 12px to 8px. Text and image boxes
share the same top edge. Font families, font sizes, colour themes and the existing
headline clamp remain unchanged. Compact rows are single-column at 1024–1279px
and paired from 1280px. Remaining-grid orphan spans activate only at `xl`, so a
single-column layout cannot accidentally create an implicit second column.

Delamere's full-row span is deliberate, not an image defect: three feature cards
are followed by three compact cards within the existing six-card block boundary.
The third compact card is unpaired and spans the row to avoid an empty cell.
Business has no guide insertion at that boundary; the block split, not a guide,
is the relevant constraint for its Delamere card. This clarifies the earlier
generalised guide-boundary explanation without rewriting historical records.
This order and block boundary remain unchanged. The first three feature
cards, Hero, Top Stories, related sidebar, article photographs, advertising call
sites, category/Latest selection, Hero exclusion, deduplication, metadata,
commercial behaviour and backend are preserved. The shared helper's empty
default hooks do not change other image consumers.

Final focused verification: **207 passed, seven suites, zero failures** (2.649s).
Selection remains `CompactArticleCard.desktop.test.jsx`, `HomePageV1.test.jsx`,
`ArticlePageV2MonetisationRestraint.test.jsx`, `CompactArticleCard.mobile.test.jsx`,
`PortraitArticleCards.test.jsx`, `ArticleCardImage.test.jsx` and
`homepage/HeroStoryCard.test.jsx`, run with `CI=true npm --prefix frontend test
-- --watchAll=false --runInBand --runTestsByPath` and their exact `src/` paths.
Two additional native-height nonportrait cases cover landscape and square data;
existing substantive assertions and safety controls remain. The production build
passed with the existing backend URL and output outside the worktree at
`/private/tmp/ct-desktop-hybrid-20261129/refined-build`; bundles are
`main.4830af20.js` and `main.5ed21174.css`. Source maps match all four runtime
files. Below-1024px compiled CSS is byte-equivalent to the held candidate after
excluding desktop media rules/comments. Existing React fetchPriority, Node
fs.F_OK and stale Browserslist notices remain; no dependency was added.

Actual Safari inspection used the same fixed published articles and original
photographs as the held candidate, with local inert API fixtures preventing
production submissions or analytics events. It covered 1024, 1280 and 1440px,
plus the 1279px boundary and light-theme Business/article More Stories. At 1280px,
the marked landscape image grew from 112x70px to approximately 145x81px; its
card reduced from approximately 169px to 137px. Loaded compact image/text top
edges match. Delamere, Wilmslow and Sandbach portraits remain complete. Story
order and first-three feature-card geometry match the held candidate at all
three requested widths. No homepage overflow was observed. Article root
`scrollWidth` remains 1033px at a 1024px viewport, the same pre-existing 9px
overflow; this is not a whole-page zero-overflow claim.

Independent read-only reviewer Planck returned **PASS for the bounded local
source and visual refinement**, including the owner's specifically marked
thumbnail, alignment, spacing, balance and Delamere questions. The reviewer
inspected all four 1440px section captures and the supplied 1024/1280 and light
views; no marked visual blocker remained. The primary agent executed the tests
and build; the reviewer did not rerun them or modify files. Owner visual approval
is still outstanding and release remains **HOLD**.

Durable evidence is preserved in
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/desktop-hybrid-20261129/`:
16 new original JPEGs (including a fresh held Business control), 12 new paired
comparison PNGs, `refinement.html` and `refinement-manifest.json`. Earlier captures,
the original gallery and its manifest remain unchanged. Comparison PNGs only
arrange/proportionally resize actual captured pixels. Some captures retain an
earlier measurement banner; their viewport selector and manifest identify the
capture width, and stale banner figures are not acceptance measurements.

Qualifications: 1024px single-column sections are taller overall, trading density
for readable headlines. Unequal portrait/landscape card bottoms and some row
space remain intentional consequences of complete photographs. Legacy images
without verified dimensions can change orientation/width after native loading;
zero layout shift is not claimed. Square geometry has focused test coverage but
no actual square-photograph Safari acceptance is claimed. No fresh mobile/iPhone
visual acceptance or complete article-hero visual certification is added.

All previous documentation bytes are preserved. No commit, push, deployment,
article/data/configuration change or operational activation occurred. Staging
remains empty; original unfinished-work hashes are unchanged. QA-OPS-001 remains
**HIGH OPEN**. Scheduler development and subscriber cleanup were not reopened;
preserve the recorded operationally active production scheduling versus owner
pause restriction, unresolved 22 November batch-3 qualification and unproven
historical RSS/OOM causation. Single next action: owner visual approval of the
saved refinement comparisons. No release is authorised by this checkpoint.

## 29 November 2026 — Smaller paired desktop portrait thumbnails, local only

The owner marked the Wilmslow/energy-bills row and authorised a proportional
portrait reduction after the proposed 112px -> 84px adjustment. Detached HEAD
remains `fbef7485b629000d859554bdf974e0ff31ed893d`; staging was empty and all
eight prior file hashes matched the recorded refinement checkpoint. The existing
documentation prefix was 241,318 bytes with SHA-256
`dcc4f0df3ef9a222a19938d63d34935a137811ab78fb23fa8441c37e188a69a9`.

The incremental runtime change touches only CompactArticleCard, HomePageV1 and
ArticlePageV2. A `desktopPaired` flag follows the existing wrapper pairing rule
at all eight call sites. Only paired compact portraits gain `xl:w-[84px]`;
their complete source aspect ratio and no-zoom presentation remain unchanged.
Full-width/unpaired portraits, including Delamere, retain 112px. Landscapes,
the first three feature cards, mobile and 1024–1279px presentation, Hero,
Top Stories, related sidebar, article photographs, ordering, advertising and
metadata remain unchanged. No article-specific URL/identity rule is introduced;
the shared image helper requires no further change.

Focused verification passed **208 tests across seven suites**, zero failures
(2.779s), using the same exact seven-path command recorded above. One new paired
portrait case and additional pairing assertions preserve full-row/landscape
controls; no existing substantive assertion was removed. The production build
passed at `/private/tmp/ct-desktop-hybrid-20261129/paired-portrait-build`, with
`main.069e4cc7.js` and `main.658a63ff.css`. Source maps match the three incremental
runtime files. Compiled CSS below 1280px is byte-equivalent to the preceding
refinement after excluding `xl` media rules/comments. Existing warnings remain.

Actual Safari measurements at both 1280 and 1440px show the Wilmslow photograph
at 84x112px rather than 112x149.33px. Its card is 138px tall beside the unchanged
137.28125px energy-bills card: a bottom-edge difference of about 0.72px. Delamere
remains 112x140px and its full-row card remains 166px tall. Complete photographs
and readable headlines were observed. No homepage overflow was measured in
either view. This is not a universal equal-height guarantee: other photographs,
headlines and metadata can still produce different footer baselines.

Independent read-only reviewer Dewey returned **PASS** for source and the saved
1280/1440px visual comparisons. Four/five/six-card pairing and remaining odd-card
logic were reviewed; odd remaining behavior is source-verified without a new
dedicated test case. The primary agent ran tests/build; the reviewer did not.
Earlier operational, legacy-loading, article-overflow and mobile-visual
qualifications remain unchanged.

Two new full-window JPEGs, two before/after PNGs, an actual marked-row crop,
`portrait-size.html` and `paired-portrait-manifest.json` are saved in the existing
durable visual-review folder. Earlier source captures and galleries are retained
unchanged. These are actual captured Safari pixels, not conceptual mock-ups.
All earlier documentation bytes are preserved. No commit, push, deployment,
production data/configuration change or scheduler/subscriber work occurred.
QA-OPS-001 remains **HIGH OPEN**. Release remains **HOLD** pending owner visual
approval of this adjustment; no further operational action is authorised.

## 30 November 2026 — Desktop photograph/text top-and-bottom alignment, local only

The owner clarified that both edges of each secondary card photograph must
align with the entire adjacent text block, including category, headline and
date/read-time metadata. The owner then authorised proportional variable image
widths and full-width rows where pairing would make headlines too narrow. This
supersedes the previous top-only alignment target, not its historical record.
Release remains **HOLD** pending final owner visual approval.

Pre-change detached HEAD and freshly read remote `full-scrape-prod` both matched
`fbef7485b629000d859554bdf974e0ff31ed893d`. All eight entries in the saved
paired-portrait manifest matched; staging was empty. The complete prior
documentation prefix is 244,740 bytes, SHA-256
`dd4e09f4a485db273da78992d4f1da2b03883c41615348df62e319534fec4716`.
Production was not changed. No new Render verification is claimed here.

Incremental runtime changes are limited to CompactArticleCard and the existing
compact-card wrappers in HomePageV1 and ArticlePageV2. A card-local
ResizeObserver measures the natural text block. A desktop-only custom width is
that height multiplied by the exact verified/native source ratio; photograph
height remains automatic. Text is not stretched or padded to fake alignment.
Native/cached loading, exact-source invalidation and existing image-error
handling remain. No separate image fetch, dependency or fixed image height is
introduced. The shared ArticleCardImage helper retains its preceding bytes.

At 1280px and above, a photo requiring more than 40% of a paired card's inner
width causes that pair to become individual full-width rows. Scoped sibling
selectors preserve order and avoid a vacant half-row; first-three feature cards
and the existing odd final full-row rule remain. The wide choice is latched
through its own reflow and reconsidered on viewport/source changes, avoiding a
pair/wide toggle driven by its own width. Below 1280px existing single-column
desktop placement remains. Below 1024px the custom sizing has no CSS effect.

Independent reviewer Hubble identified an unrestricted-width panorama edge
case in the first candidate. It was corrected before completion: if even a
full row cannot accommodate the proportional photo beside at least 200px of
readable text plus the existing gap/padding, the complete photograph uses its
natural full-width presentation above the text. No photo is capped, clipped or
stretched to manufacture alignment. Side-by-side top/bottom alignment is not
claimed for that explicit extreme-panorama fallback. None of the 90 measured
published compact-card instances needed it; its regression is synthetic.

Final verification passed **214 tests across seven suites, zero failures**
(2.635s), using:

```text
CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath
  src/components/CompactArticleCard.desktop.test.jsx
  src/pages/HomePageV1.test.jsx
  src/pages/ArticlePageV2MonetisationRestraint.test.jsx
  src/components/CompactArticleCard.mobile.test.jsx
  src/components/PortraitArticleCards.test.jsx
  src/components/ArticleCardImage.test.jsx
  src/components/homepage/HeroStoryCard.test.jsx
```

The new cases cover proportional text-height fitting for portrait, landscape
and square data, latched widening, desktop-to-mobile reset, stale source
invalidation and the extreme-panorama fallback. Existing ordering, orphan,
navigation, mobile, image and Hero controls remain. Wrapper expectations now
check the intentional adaptive span selectors rather than requiring the old
static class string. An initial test mock incorrectly froze matchMedia.matches;
it was corrected to a live getter. That failed attempt was not a production
failure or a relaxed assertion. No unrelated accepted suite was rerun.

The final production build passed with
`BUILD_PATH=/private/tmp/ct-desktop-hybrid-20261129/edge-safe-build` and
`REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk npm --prefix frontend run build`.
Final bundles are `main.7f6e43b4.js` and `main.de014f28.css`; source maps match
all four runtime files in the complete local patch. Compiled CSS below 1024px
is byte-equivalent to the preceding paired-portrait candidate after excluding
desktop media rules/comments. Existing fetchPriority, Node fs.F_OK and stale
Browserslist notices remain. The earlier 213-pass build and screenshots are
preserved separately as preliminary evidence, not labelled as the final build.

Actual Safari verification used the same preserved published articles and
original photographs at 1024, 1280 and 1440px. Final measurements cover 27 loaded
homepage compact cards and three loaded article More Stories cards at each
width: **90 instances**. Image/text top differences are zero; bottom differences
are at most 0.015625 CSS px. Complete Delamere, Wilmslow and Sandbach photographs
remain proportional. Marked energy-bills, Vendeze and Shavington images align
with their adjacent full text blocks. Measured homepage story ordering matches
the fresh before records at all three widths; the article order matches the
available fresh 1440px control. First-three feature geometry is unchanged.

Important visual trade-offs require owner acceptance: most landscape pairs in
this sample become full-width rows, so section density is not the same as the
previous paired layout. A short text block also means a smaller complete
portrait: Delamere is approximately 70x88px at 1280 and 51x64px at 1440. No
universal equal-card-height or equal-headline-baseline claim is made. Homepage
horizontal overflow was not observed. Article-root scrollWidth remains 1033px
at a 1024px viewport, the pre-existing 9px overflow; changed cards are contained.
No fresh iPhone/mobile, real square-photograph or extreme-panorama Safari
acceptance is claimed. Legacy images without verified dimensions still require
native loading before fitting; zero cold-load layout shift is not guaranteed.

Hubble performed independent read-only source, final source-map, measurement
and screenshot review, returning **PASS after closure of the panorama P2**.
The reviewer did not edit files, run tests, control Safari or access production.
Suggestions for additional wrapping-sensitive/viewport-round-trip coverage are
recommendations, not demonstrated blockers. This is bounded local desktop
acceptance, not production release authority or commercial-flow certification.

Durable evidence remains in
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/desktop-hybrid-20261129/`.
There are 12 preliminary candidate JPEGs, six final-build JPEGs, four fresh
before controls and separately labelled comparison galleries/manifests. The
final owner gallery is `edges-final.html`; `edges-final-manifest.json` records
original hashes, final source identities and six final measurement records.
Comparisons only arrange/proportionally resize actual Safari screenshot pixels,
not conceptual mock-ups. Earlier screenshots, builds and manifests remain.
The isolated preview uses inert API fixtures and blocks production submissions
and analytics; paid-campaign rendering is not newly certified by those fixtures.

All prior documentation bytes and the original dirty-repository unfinished-work
hashes remain unchanged. The local delta remains the same eight paths, including
the pre-existing shared-helper change and desktop test file. Staging is empty.
Hero, Top Stories, article photographs, related sidebar, typography, mobile
layout, feed selection/order, metadata, advertising placements and commercial
logic are not changed by this incremental correction. No commit, push,
deployment, content/data/configuration change or operational activation occurred.
Scheduler and subscriber projects were not accessed or reopened. Preserve the
recorded operationally active production scheduling versus the owner pause
restriction, QA-OPS-001 **HIGH OPEN**, unresolved 22 November batch-3
qualification and unproven historical RSS/OOM causation.

Single next action: owner visual approval of the final saved desktop comparisons.
No release or additional operational action is authorised by this checkpoint.

## 30 November 2026 — Owner rejects full-width design; paired-card balance restored

**Binding owner decision:** the adaptive full-width desktop design is rejected,
regardless of its earlier numerical alignment or bounded technical PASS. Retain
the previously reviewed paired-card candidate and demonstrate a small visual
compromise within individual cards. Do not reintroduce measured-width observers,
automatic full-width promotion or further layout architecture to force matching
edges. Release remains **HOLD** for owner visual approval.

Pre-change detached HEAD and fresh remote `full-scrape-prod` both remained
`fbef7485b629000d859554bdf974e0ff31ed893d`. All eight rejected-candidate file
hashes matched `edges-final-manifest.json`; staging was empty. Those exact files,
their manifest and the tracked binary-capable diff are preserved privately in
the existing durable review folder under
`rejected-full-width-snapshot-20261130/`. No reset, checkout, deletion, commit or
history rewrite was used. The preceding documentation prefix is 252,928 bytes,
SHA-256 `a1c39fef0912058a1ad5e71e39b832a05be3782987b658cbaf27141ee547761b`.

The exact preferred candidate is `main.069e4cc7.js` / `main.658a63ff.css`.
Its preserved source map reproduces the recorded CompactArticleCard,
HomePageV1 and ArticlePageV2 hashes in `paired-portrait-manifest.json`. These
three sources and all three affected tests were first restored to their exact
paired identities. HomePageV1, ArticlePageV2, their two tests and ArticleCardImage
remain byte-identical to that candidate after the bounded refinement. The
rejected observer, dynamic sizing, adaptive span selectors and stacked fallback
are absent from the active candidate, but their evidence and implementation
remain in the rejected snapshot.

Only two runtime components differ incrementally from the preferred candidate:

* CompactArticleCard uses stretched flex-column text and an automatic footer
  margin beside natural-height photos, leaving category/headline at the top.
  Desktop horizontal padding changes 12px to 10px, gap 12px to 8px, and the
  landscape width cap 40% to 42%, retaining the 160px maximum and automatic
  image height. Portrait widths stay 84px paired and 112px unpaired. Existing
  static pairing, odd final full-row handling and the 1024–1279px single-column
  rule are unchanged. No new full-width rows are introduced for alignment.
* Mobile CompactArticleCard text becomes a stretched column with tighter
  category leading/spacing and footer positioning; the feature-card styling
  resets at `sm`. Mobile TopStoriesGrid replaces centred text with the same
  simple top/footer treatment, resetting its former desktop presentation at
  `lg`. Existing narrow-screen wrapping, links, full titles and image handling
  remain. Neither component adds JavaScript layout state or image requests.

This is intentionally **not universal exact bottom alignment**. Actual 1440px
Business measurements show the marked landscape width growing 150px to about
159px while headline width stays approximately 212px rather than 213px. The
energy-bills photo still ends about 22px above its footer; Vendeze about 5px and
Shavington about 2px. At 1280px their remaining differences are approximately
25px, 9px and 6px. Portrait footers meet photo bottoms without changing the
complete source photograph. This is the shown natural-ratio/readability
compromise, not owner acceptance of a new forced-height policy. Existing mobile
landscape cover frames are unchanged; do not claim all mobile landscapes are
uncropped. Important portrait photographs remain complete.

Focused verification: **211 passed, eight suites, zero failures** (2.591s), using
the previous seven-path focused command plus
`src/components/homepage/TopStoriesGrid.reflow.test.jsx`. The selection consists
of the paired candidate's 208 cases, one new CSS-balance test and the two
existing Top Stories reflow cases, now with alignment assertions. The rejected
observer-specific tests are preserved with the rejected implementation rather
than asserted against a removed design. Static pairing assertions were restored,
not relaxed. The final build passed at
`/private/tmp/ct-desktop-hybrid-20261129/paired-balance-build`, producing
`main.19911a04.js` and `main.b3e71bd8.css`. Source maps match all five relevant
runtime files. Existing fetchPriority, fs.F_OK and Browserslist notices remain.

Actual Mac Safari views cover Business at 1024, 1280 and 1440px, both desktop
themes at 1440px, desktop Latest, homepage More Stories and article More Stories,
plus separately labelled 390px Safari Top Stories. Physical iPhone Mirroring
was also used with the same isolated builds and public article fixtures via
local Wi-Fi. Actual before/after phone Top Stories and Latest captures show
tighter text grouping; the Delamere capture clearly shows all four people
head-to-foot. Homepage More Stories includes the complete Sandbach portrait.
The phone article More Stories capture covers its leading feature card, not
its lower vertical cards. The native Read more interaction was exercised only
to inspect that reading flow; no form, subscription, enquiry, advert or payment
was submitted. Production actions and analytics were blocked by the existing
preview. The temporary LAN listener was stopped after inspection.

Twenty original JPEGs and seven actual-pixel comparison PNGs are saved in
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/desktop-hybrid-20261129/`.
The owner gallery is `paired-balance.html`, with identities in
`paired-balance-manifest.json`. Comparisons arrange/proportionally resize actual
captures, not mock-ups; scroll offsets can differ. The seven phone originals
are explicitly separated from desktop Safari's 390px view.

Independent read-only reviewer Bacon returned **bounded PASS** for the source
and saved desktop/physical-phone comparisons, with no new visual blocker. The
reviewer did not edit, run tests, control the browser or access production.
Visual owner approval remains outstanding. Exact square-photo visual behaviour
is **UNKNOWN**: none of the 35 preserved article-image files is square. Only two
owner-marked originals are exposed in this session. Targeted retrieval of the
relevant earlier chat records confirmed those same two local-image references;
the two other images reported from the mobile chat were not exposed. Their
absence is not proof they were never supplied. Fresh phone captures supplement,
but do not claim to replace inspection of unavailable marked originals.

No Hero, article hero, header, navigation, typography, ordering/deduplication,
category selection, advertisement position, commercial logic, SEO or social
metadata source was changed by this incremental correction. The previous 9px
article-root overflow qualification at 1024px is not resolved or newly certified
by this task. The original repository remains at `b25bc92`; its five known
unfinished-work hashes are unchanged. Suspended scheduler worktrees were not
accessed. All previous documentation bytes remain intact; staging is empty.
The complete local delta now spans eleven directly related paths, including
the earlier hybrid patch, two mobile/Top Stories tests and this append.

No commit, push, deployment, production data/configuration change or operational
activation occurred. QA-OPS-001 remains **HIGH OPEN**. Preserve the distinction
between operationally active production scheduling and the owner's pause
restriction, the unresolved 22 November batch-3 qualification and unproven
historical RSS/OOM causation. Scheduler development and subscriber cleanup remain
closed. Next action: owner visual approval or rejection of the saved paired-card
compromise; no release is authorised.

## 30 November 2026 — landscape-only compact-card alignment visual trial (HOLD)

Owner accepted the existing candidate verification but explicitly identified
remaining image/metadata misalignment. This authorisation permits controlled
landscape-thumbnail cropping as a reversible visual trial, not a permanent
design acceptance or production release. Preserve the preferred paired-card
arrangement exactly; protect portrait photographs from destructive cropping.

Checkpoint: release worktree remains detached at
`fbef7485b629000d859554bdf974e0ff31ed893d`. All eleven pre-trial reviewed file
identities matched the paired-balance manifest. Exact copies were preserved in
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/desktop-hybrid-20261129/preferred-paired-before-crop-trial-20261130/`.
The previous rejected full-width snapshot and all earlier review evidence remain
untouched. No destructive reset or production operation occurred.

The bounded incremental runtime change affects only `ArticleCardImage.jsx`,
`CompactArticleCard.jsx` and `homepage/TopStoriesGrid.jsx`. Optional, empty-default
landscape styling hooks apply only when verified exact-URL dimensions or the
already-loaded native dimensions establish width greater than height. Known
landscape frames stretch to the adjacent text/metadata height and use the
existing cover behaviour; their images are positioned inside their own frames.
Compact-card hooks are limited to authorised mobile/desktop compact breakpoints.
Top Stories applies the trial below its desktop breakpoint and restores its
existing desktop image behaviour. No execution-time measurement, observers,
height caps, side panels, new dependency or alternate layout was introduced.
Portraits keep the prior native-ratio/contain handling. Squares and unknown
orientation receive no new crop hooks. Existing URL-change/stale-load protection
is unchanged; a different photograph served at the same URL remains subject to
the existing metadata/native-load qualification.

Parent homepage/article sources and their tests are byte-identical to the
preferred paired baseline. Card arrangements, first three feature cards,
editorial order, typography, Hero/article hero, Related Articles sidebar,
advertising positions and commercial/SEO/social behaviour are not changed by
this increment. Article More Stories mobile remains its existing vertical
presentation; only its desktop compact path receives these hooks.

Five focused cases were added to `ArticleCardImage.test.jsx` for strict
landscape gating and native-load/URL-replacement isolation. Existing assertions
were preserved. The previous 211-test selection was not rerun. After the change:

```text
env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/components/ArticleCardImage.test.jsx src/components/CompactArticleCard.desktop.test.jsx src/components/CompactArticleCard.mobile.test.jsx src/components/homepage/TopStoriesGrid.reflow.test.jsx
22 passed; four suites; zero failures.
```

After adding the Top Stories relative containing block, only its directly
affected reflow module was rerun: two existing tests passed, not two additional
unique cases. Final production build passed with
`BUILD_PATH=/private/tmp/ct-desktop-hybrid-20261129/landscape-crop-trial-build`
and `REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk`. Final assets are
`main.01e98109.js` / `main.0f4d9406.css`; their source map exactly matches the
three changed runtime files and both unchanged parent pages. Existing fs.F_OK
and stale Browserslist notices remain qualifications, not newly introduced
failures.

Actual Mac Safari comparisons use the same preserved published articles at
1280px, 1440px and a 390px mobile CSS viewport. Energy bills and Post Office
desktop thumbnails now align at the text top and footer bottom: measured
1280px lower gaps reduced from approximately 24.9px to zero, corroborated by
actual captured images rather than treated as visual approval alone. Delamere's
112x140 desktop portrait is unchanged and shows all four people head-to-foot.
Mobile-width Top Stories/Latest captures cover Sandbach, Post Office and
Poundland; Business captures include energy bills, Wilmslow and complete
Delamere. No horizontal overflow was observed in these selected homepage views
or the 1440px article More Stories view. The older 1024px article-root overflow
qualification is not newly resolved by this trial.

Independent read-only reviewer Lovelace confirmed the bounded source isolation
and observed alignment improvement, with no definite destructive-crop blocker
in the supplied captures. Important owner-visible trade-offs remain: mobile
Post Office loses more red signage at the right edge; Sandbach and energy-bills
subjects are more tightly framed; the article charity photo is tighter around
the rightmost person. A mismatched Latest scroll capture was retained and a
new matched-framing capture saved separately, not overwritten. Owner judgment
of those landscape crops remains mandatory. No physical-iPhone acceptance is
claimed: Mirroring was locked, and the owner explicitly instructed continuation
without it because not near the Mac. The 390px images are Mac Safari evidence
only. Exact square-photo visual evidence remains unavailable.

Actual screenshots, comparisons and integrity manifest are saved in the same
durable visual-review folder as `crop-trial-*.jpg`,
`crop-trial-comparison-*.png`, `crop-trial-manifest.json` and `crop-trial.html`.
Comparison images arrange/crop/proportionally resize actual captured pixels,
not conceptual mock-ups. Full original captures remain available. The complete
unfinished hybrid delta now spans twelve paths; this increment changes three
runtime files, one directly relevant test and this append only. Empty staging,
original unfinished-work identities and the original documentation prefix are
preserved; suspended scheduler worktrees were not accessed.

Release remains **HOLD** for owner visual approval. No commit, push, deployment,
production data change or operational activation is authorised. QA-OPS-001 stays
**HIGH OPEN**. Preserve the operationally-active scheduler/owner-pause distinction,
unresolved 22 November batch-3 qualification and unproven historical RSS/OOM
causation. Scheduler development and subscriber cleanup remain closed. Next
action: owner accept or reject this saved landscape-only visual compromise.

## 30 November 2026 — owner approves exact paired-card candidate for local commit consideration

Owner visual approval is confirmed for the exact current paired-card candidate,
including controlled landscape-thumbnail cropping and complete portrait
preservation. This supersedes the preceding owner-visual-approval HOLD only;
it does not authorise a commit, push, deployment or operational change. No
further design or implementation changes are approved. Physical-iPhone live
acceptance is explicitly retained as a separate post-deployment gate, not
represented as completed by Mac Safari's mobile-width previews.

The release worktree remains detached at
`fbef7485b629000d859554bdf974e0ff31ed893d`. Before this append, all twelve
candidate file hashes exactly matched `crop-trial-manifest.json`, staging was
empty, and all twenty-two recorded original/comparison artifact hashes plus six
final visual artifact hashes matched their preserved manifests. The existing
documentation was 267106 bytes with SHA-256
`0921785ff807d2f920867875c6757483009d0eade8ac38a30f4139ea7da14bf9`;
every byte of that prefix is preserved. Only this append advances its identity.
All eleven implementation/test file identities remain unchanged.

Final bounded commit-consideration scope is twelve paths:

```text
docs/PROJECT_STATE.md
frontend/src/components/ArticleCardImage.jsx
frontend/src/components/ArticleCardImage.test.jsx
frontend/src/components/CompactArticleCard.jsx
frontend/src/components/CompactArticleCard.desktop.test.jsx
frontend/src/components/CompactArticleCard.mobile.test.jsx
frontend/src/components/homepage/TopStoriesGrid.jsx
frontend/src/components/homepage/TopStoriesGrid.reflow.test.jsx
frontend/src/pages/ArticlePageV2.jsx
frontend/src/pages/ArticlePageV2MonetisationRestraint.test.jsx
frontend/src/pages/HomePageV1.jsx
frontend/src/pages/HomePageV1.test.jsx
```

The complete delta contains five runtime frontend files, six directly relevant
test files (including the new desktop test), and append-only project history.
There is no backend, dependency, article-data, advertising, SEO/social-metadata,
Hero component or suspended scheduler-worktree change. Preferred paired-card
arrangements and editorial order are retained as accepted. The earlier rejected
full-width design and previous candidates/screenshots remain preserved, not
silently removed from the historical record.

Verification is reused, not repeated: the prior paired-baseline 211-test
selection, the later 22 focused crop-trial checks, the two-test containing-block
retest and successful final production build retain their exact recorded scope.
Do not add overlapping test selections together or imply that the original
211-test suite was rerun against the final crop increment. Final build assets
remain `main.01e98109.js` / `main.0f4d9406.css`, with source-map identities
matching all five runtime sources. Existing notices and limitations remain as
recorded above.

Actual final Safari evidence is preserved as
`final-visual-crop-1440-business.jpg`, `final-visual-crop-1280-business.jpg`,
`final-visual-crop-390-top-stories.jpg`, `final-visual-crop-390-latest.jpg` and
`final-visual-crop-390-business.jpg`, with the readable actual-pixel contact
sheet `final-visual-crop-safari-mobile-contact-sheet.png` and its integrity
record `final-visual-crop-safari-evidence.json` in the existing durable review
folder. No physical-iPhone result is inferred. The owner accepts the landscape
framing trade-off, including tighter Post Office signage and subject framing;
portrait completeness is retained. The prior independent read-only findings
are preserved; no new independent review or test execution is claimed here.

Local commit-consideration readiness: **PASS**, limited to this exact approved
snapshot and preserved evidence. Staging remains empty; no commit is created.
The older 1024px article-root overflow qualification, unavailable exact-square
visual example and same-URL replacement qualification remain recorded. A future
production release requires separately authorised fresh Git/Render operational
preflight, followed by separately authorised deployment and physical-iPhone live
acceptance. No production readiness or release authorisation is implied.

QA-OPS-001 remains **HIGH OPEN**. Production is unchanged by this task. Preserve
the distinction between operationally active production scheduling and the
owner's pause restriction, the unresolved 22 November batch-3 qualification and
unproven historical RSS/OOM causation. Scheduler development and subscriber
cleanup remain closed. Single next action: obtain explicit authorisation for
one bounded local commit containing only the twelve listed paths.

## 30 November 2026 — editorial-card release Live; visual acceptance HOLD

Following separate owner authorisation, the exact twelve-file candidate was
committed as `92942bd6cfc213c31c7f8f00314a6fbb769a224a`, with sole parent
`fbef7485b629000d859554bdf974e0ff31ed893d`. All twelve approved committed and
working-file hashes matched the owner-approved manifest before release; the
release worktree and staging were clean. Original unfinished-work identities,
protected metadata and existing regression/build/visual records were preserved.
No accepted tests or builds were repeated.

Fresh GitHub checks confirmed `full-scrape-prod` still matched the expected
parent. Render showed that exact parent Live, Auto-Deploy On Commit, Standard
compute and one configured instance, with no newer/conflicting deployment.
At 10:58:21 UTC, the existing authenticated active-operation report was known/ok
and all eight counters were zero; the matching process/instance identified the
single Uvicorn server. A broad process-string count initially returned two rows;
sanitised structural readback resolved them as PID 1 bash launcher and its PID 61
Uvicorn child, not two application workers. The next scheduled job was noon UTC.
This is point-in-time process-local evidence, not an all-instance lock or a
guarantee against work starting later.

One normal fast-forward push advanced GitHub to the exact approved `92942bd`.
Existing Render Auto-Deploy created `dep-dc6ldv5bedkc73fu8qpg`, triggered at
10:59:08 UTC. Render subsequently confirmed **Deploy succeeded / Live**, exact
source `92942bd6cfc213c31c7f8f00314a6fbb769a224a`, duration 2m43s. No manual
deployment, restart, rollback or production configuration change was performed.

Actual live Mac Safari inspection at a 1440x900 responsive viewport observed
the accepted paired secondary arrangement in Latest, Business and homepage More
Stories. The energy-bills image/metadata alignment, complete Delamere portrait,
readable observed headlines, existing advertising CTA/house guides and dark/light
themes were captured. Original screenshot files are saved under
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/desktop-hybrid-20261129/`
with prefix `live-92942bd-`. These are live-site Safari captures, not local fixture
screenshots or generated mock-ups.

**New live visual qualification: HOLD.** In homepage More Stories, the landscape
photograph for “Petition launched to reinstate Nantwich responder’s blue lights”
clips the tops of the two men's heads in its short full-row thumbnail. Direct
Safari comparison with the existing original source photograph confirms those
heads are present in the original; this is rendered thumbnail cropping, not a
pre-cropped source. Evidence is retained in
`live-92942bd-1440-home-more-light.jpg` and
`live-92942bd-nantwich-original.jpg`. This case was not represented as covered by
the earlier owner approval of the marked landscape examples. No correction,
redesign or automatic rollback has been attempted. Stop further acceptance and
seek an explicit owner decision on this evidenced crop before proceeding.

Mirroring was locked; the owner explicitly substituted Safari for this release
inspection. Physical-iPhone acceptance therefore remains **UNKNOWN / not run**.
The 390px live Safari view was opened, but complete mobile Top Stories/Latest,
article-hero and article More Stories acceptance was not completed before the
new desktop qualification stopped the visual gate. Do not infer those results
from the accepted offline candidate, earlier live release or partial views.
Checkout/enquiry/payment actions and advertising clicks were not exercised.

At 11:09:45 UTC, public `/health` returned HTTP 200 and healthy. At 11:09:46 UTC,
`/api/scheduler-status` returned HTTP 200, `scheduler_running=true`, eight jobs,
next article generation noon UTC and next Daily Brief 1 December at 07:30 UTC.
Production scheduling remains operationally **ACTIVE**, despite the recorded
owner pause restriction; it was not enabled, disabled or otherwise changed here.
QA-OPS-001 remains **HIGH OPEN**. Preserve the unresolved 22 November batch-3
qualification and unproven historical RSS/OOM causation. Neither suspended
scheduler worktree was accessed; scheduler development/subscriber cleanup remain
closed. Production is now the verified Live `92942bd`, but overall visual
acceptance is HOLD. This append is documentation only, uncommitted and unpushed.
Single next action: owner review of the saved Nantwich crop evidence and an
explicit decision on whether to authorise a bounded correction; no further
implementation or release operation is implied.

## 30 November 2026 — conditional landscape minimum: bounded local visual trial

After the accepted targeted historical review, the owner authorised a limited
height trade-off for unusually shallow compact landscape frames. This is not
authorisation to restore native-height sizing everywhere, change arrangements,
or release a correction. Fresh GitHub and detached release HEAD both matched
`92942bd6cfc213c31c7f8f00314a6fbb769a224a`. The only pre-existing release-worktree
change was the preceding 70-line documentation append. Its full 276458-byte
prefix, SHA-256 `9793945b002e405badf686bede30cdd6c55a913f4fc75bcd8aa9fea3512ddafa`,
is preserved byte-for-byte by this append. Staging remained empty.

The trial changes three runtime files only: ArticleCardImage.jsx adds an opt-in,
aria-hidden natural-ratio flow reserve for known landscape images;
CompactArticleCard.jsx opts in at the existing compact mobile/desktop ranges;
homepage/TopStoriesGrid.jsx opts in below lg, retaining its existing frame floor
and using min-content minimum sizing with an explicit desktop reset. The reserve
uses existing exact-URL-validated or loaded native dimensions. It does not
measure widths or infer dimensions. Existing taller frames continue stretching
to their text; only shorter frames gain the source-ratio minimum. Portrait,
square, unknown-orientation and non-opted-in consumers receive no new reserve.
No individual image exceptions, focal points, fixed-height caps, side panels,
full-width conversion or new dependencies were introduced.

Tests were appended to ArticleCardImage.test.jsx and
homepage/TopStoriesGrid.reflow.test.jsx; all previous bytes/assertions in those
files remain intact. Final focused verification was:
`env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/components/ArticleCardImage.test.jsx src/components/CompactArticleCard.desktop.test.jsx src/components/CompactArticleCard.mobile.test.jsx src/components/homepage/TopStoriesGrid.reflow.test.jsx`
Result: **32 passed, four suites, zero failures**. An earlier 30-pass run is
superseded, not additive. Production frontend build passed with
`BUILD_PATH=/private/tmp/ct-desktop-hybrid-20261129/natural-minimum-trial-build`
and `REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk`; assets are
`main.83f41cc2.js` / `main.81ea5e38.css`. All three runtime source-map contents
match the reviewed working sources exactly. Existing fs.F_OK/Browserslist
notices remain; no dependency update was performed.

Actual Mac Safari comparisons used the same preserved published article records
and original photographs, at 1440px desktop and 390px mobile CSS widths. They
are local isolated-build captures, not live production or physical-iPhone/iOS
Safari acceptance. Sixteen full captures, eight actual-pixel comparison sheets,
raw measurements and the integrity manifest are preserved in the existing
`CheshireToday-Visual-Reviews/desktop-hybrid-20261129` folder with
`natural-minimum-` prefixes and index `natural-minimum-trial.html`.

Observed desktop frame changes: Nantwich responder 160x64.09375 to 160x86.875;
article More Stories Norse 160x64.09375 to 160x89.328125. Both Nantwich men's
complete heads and the aircraft are visible in those trial views. The paired
energy-bills frame remains 159.171875x111.28125, rather than reverting to the
earlier short native-height image/footer gap. Delamere remains 112x140 on
desktop and 88x110 in mobile Business, with all four people head-to-foot.
Mobile Latest Post Office, Sandbach and Poundland retain 88x100.5 frames and
their accepted alignment; observed Top Stories remains unchanged. Mobile
article More Stories Norse remains 356x222.5. Observed reports show no horizontal
overflow. Original paired arrangements, thumbnail widths, feature/hero/related
consumers and advertising insertion code are unchanged. Paid campaigns,
checkout and advertisement measurement were not exercised by inert fixtures.

**Important remaining limitation:** mobile homepage More Stories Nantwich stays
88x100.5 and still crops out the leftmost man horizontally, in both baseline and
trial. A minimum-height rule cannot guarantee complete subjects when an existing
taller cover frame crops the sides. No broader solution is claimed or attempted.
The affected desktop rows are about 23/25px taller, with more short-headline to
bottom-metadata space. Legacy images without verified dimensions can establish
the minimum only after native loading. Offscreen lazy images in raw reports may
be unloaded; zero natural dimensions are not proof of missing source metadata.

Independent read-only reviewer **Bohr** found the initial Top Stories min-content
edge case; it was corrected before final verification. Final source and supplied
desktop/mobile-width screenshot review returned bounded **PASS**, with no new
alignment regression, but explicitly not universal photograph-preservation
approval. The reviewer ran no tests/builds and accessed neither production nor
scheduler worktrees. Earlier native-height, full-width and crop-position
experiments remain preserved; none is restored wholesale.

Trial verification is complete; **release/visual acceptance remains HOLD for
owner approval**, including the explicit mobile subject-crop limitation. No
commit, push, deployment, article/data change or scheduler operation occurred.
Production remains the previously verified Live `92942bd`; production scheduling
is operationally **ACTIVE**, not paused by this task. QA-OPS-001 remains **HIGH
OPEN**. Preserve the unresolved 22 November batch-3 qualification and unproven
RSS/OOM causation. Suspended scheduler worktrees and original unfinished work
were not accessed. Single next action: owner visual decision on the saved
conditional-minimum comparison and its mobile limitation; no further change is
authorised by this checkpoint.

## 30 November 2026 — owner accepts conditional-minimum candidate for commit consideration

The owner accepts the exact preceding local conditional natural-height minimum
candidate, its reported Safari comparisons and Bohr's bounded independent
verification. Binding accepted trade-off: unusually shallow landscape frames
may grow to preserve important photographic content; previously accepted taller
crops remain unchanged; complete portrait photographs remain protected; existing
horizontal thumbnail cropping remains a documented limitation. In particular,
the narrow mobile Nantwich crop still excludes the leftmost man. Do not attempt
to resolve horizontal cropping through another layout redesign or individual
photograph exceptions. This acceptance does not claim universal subject
preservation or physical-iPhone/iOS Safari verification.

Pre-append HEAD remains detached at
`92942bd6cfc213c31c7f8f00314a6fbb769a224a`, parent
`fbef7485b629000d859554bdf974e0ff31ed893d`. All six changed files matched the
preserved trial manifest; implementation and test files remain byte-identical
to the accepted trial. The full pre-append documentation was 282319 bytes,
SHA-256 `8dc65dd6d3401740f3f12173658c6a39a0d4451c48c6d8e6791e9b8653bca34b`;
this entire prefix is preserved byte-for-byte. Earlier documentation, including
the production-release HOLD and historical trial HOLD, is retained as history;
this dated acceptance advances local commit consideration only.

Verification reused, not rerun: 32 passed in four focused suites, zero failures,
and the successful production frontend build with `main.83f41cc2.js` /
`main.81ea5e38.css`. All three runtime source-map contents still match the working
files. Historical bytes/assertions in both changed test files remain intact.
Sixteen original Safari captures, eight actual-pixel comparison sheets and eight
measurement files matched their preserved SHA-256 manifest: 32 evidence files,
zero mismatches. Existing screenshot, build and regression records are unchanged.
No new independent review, tests, build or browser inspection is claimed here.

The bounded six-file commit-consideration scope is:
`docs/PROJECT_STATE.md`,
`frontend/src/components/ArticleCardImage.jsx`,
`frontend/src/components/ArticleCardImage.test.jsx`,
`frontend/src/components/CompactArticleCard.jsx`,
`frontend/src/components/homepage/TopStoriesGrid.jsx`, and
`frontend/src/components/homepage/TopStoriesGrid.reflow.test.jsx`.
Only this documentation acceptance append changes during readiness preparation.
Final hashes and evidence references are recorded separately in the existing
durable visual-review folder as
`owner-approved-natural-minimum-commit-manifest-20261130.json`; the original trial
manifest remains untouched. Whitespace/scope checks must remain clean and staging
empty. No implementation, design, dependency or image-management change occurs.

**Local commit-consideration readiness: PASS**, limited to the exact accepted
six-file snapshot and this append-only acceptance record. No commit, push or
deployment is authorised or performed. A subsequent commit requires separate
owner authorisation; any release requires its own operational preflight and
approval. Production remains unchanged by this task at the previously verified
Live `92942bd`. Production scheduling remains operationally **ACTIVE**, despite
the recorded owner pause restriction; no scheduler configuration is changed.
QA-OPS-001 remains **HIGH OPEN**. Preserve the unresolved 22 November batch-3
qualification and unproven historical RSS/OOM causation. Original unfinished
work, suspended scheduler worktrees and closed subscriber cleanup remain outside
scope and were not accessed. Single next action: separately authorise the bounded
six-file local commit; no further implementation or redesign is proposed.

## 30 November 2026 — conditional-minimum release Live; qualified Safari acceptance

Under separate owner authorisations, the exact accepted six-file candidate was
committed as `9b0a99e4af3c21e716e9f3f81299532c4626e1dc`, sole parent
`92942bd6cfc213c31c7f8f00314a6fbb769a224a`, message “Preserve landscape
photographs in shallow editorial thumbnails”. Before release, all six committed
and working hashes matched
`owner-approved-natural-minimum-commit-manifest-20261130.json`; staging and the
release worktree were clean. The twelve original unfinished-file hashes,
original HEAD `b25bc92`, Git metadata and protected environment-file metadata
remained unchanged. No suspended scheduler worktree was accessed.

Fresh GitHub reads confirmed the expected `92942bd` production parent. Render
showed that exact parent Live on `dep-dc6ldv5bedkc73fu8qpg`, branch
`full-scrape-prod`, Auto-Deploy **On Commit**, Standard compute and one configured
instance, with no conflicting deployment. The authenticated existing activity
report at 15:18:41 UTC was known/ok, process-local, with all eight counters zero:
article generation/import/maintenance, Daily Brief, Weekly Roundup, manual
newsletter, Admin AI and provider evidence. The reported single process was
PID 59; the existing start command has no extra worker option. This is a
point-in-time process-local check, not a global lock or a guarantee that work
cannot start later. The next scheduled article operation was 18:00 UTC.

One normal fast-forward push advanced `full-scrape-prod` from `92942bd` to the
exact approved `9b0a99e`. GitHub readback confirmed the full SHA. Render's existing
Auto-Deploy created `dep-dc6p82e0tbcc73fkq03g`, triggered at 15:19:37 UTC. Its
detail view subsequently confirmed **Deploy succeeded / Live**, exact source
`9b0a99e4af3c21e716e9f3f81299532c4626e1dc`, duration **2m21s**. A final deployment
list check showed this revision Live with no other queued/building deployment.
No force push, duplicate manual deployment, restart or configuration change
occurred. The accepted 32 tests and successful production build were not rerun.

Actual live Mac Safari visual evidence is saved in the existing durable
`CheshireToday-Visual-Reviews/desktop-hybrid-20261129` folder as fourteen JPEGs
with prefix `live-9b0a99e-`; `live-9b0a99e-release-evidence.json` records their
hashes and the acceptance scope. These are live-site captures, not the earlier
local fixtures. Responsive Design Mode used nominal 1440x900 desktop and
390x900 mobile views; Safari reported 389px inner width in the nominal mobile
view. The additional compact desktop check measured 1025px inner width.

Observed desktop acceptance: the preferred paired secondary layout, energy-bills
alignment, full Delamere portrait, homepage More Stories, article More Stories
and existing advertising CTA/house-guide positions remain visually intact.
Nantwich shows both men's complete heads in the currently paired wide view and
in the compact narrow desktop row. The latter measured a 160x87.6875 frame,
source 2560x1390, with the conditional natural-ratio reserve present; no root
overflow was reported at that 1025px check. Norse remains correctly composed in
the live article More Stories paired card. Content has advanced since the local
fixture capture, so current article positions are not asserted to match the
older frozen ordering. No content or ordering was changed for verification.

Observed mobile-width Safari acceptance: Top Stories, Latest and homepage More
Stories remain readable and aligned. Post Office, Sandbach and Poundland Latest
frames still measure 88x100.5. Delamere shows all four people head-to-foot in its
compact card and article hero. Energy-bills alignment is retained. Article
expansion and the visible article More Stories cards render without a new
thumbnail-specific layout failure. Homepage measured innerWidth/scrollWidth
389/389. **Qualification:** the expanded article measured 389/390, a one-pixel
root-width overshoot in this responsive view. No visible thumbnail overflow or
causal attribution to this correction was established; do not claim universal
zero overflow or silently treat this measurement as a physical-iPhone result.
No additional investigation or correction was undertaken.

The accepted horizontal-cropping limitation remains visible in narrow mobile
Nantwich/Norse thumbnails, including exclusion of Nantwich's leftmost man.
This is not claimed fixed. No redesign, focal-point exception, image/content
change, extra dependency or follow-up implementation was attempted. Actual
photograph preservation in shallow frames and unchanged taller-frame cropping
remain the bounded accepted trade-off.

**Physical-iPhone acceptance: UNKNOWN / HOLD.** Mirroring was locked at both
availability checks. The owner was asked to unlock locally; no credentials were
requested and no physical-phone result was inferred from Safari. Observed Safari
visual checks are a qualified PASS within the above scope; complete device
acceptance remains outstanding. No advertising/enquiry/payment action, advert
click, newsletter send, database mutation or cursor operation was performed.

At 15:32:28 UTC, `/health` returned HTTP 200/healthy. The public scheduler report
returned HTTP 200, `scheduler_running=true`, eight jobs, next article generation
18:00 UTC and next Daily Brief 1 December 07:30 UTC. Scheduling is operationally
**ACTIVE** despite the recorded owner pause restriction; no scheduler setting
was changed. QA-OPS-001 remains **HIGH OPEN**. Preserve the unresolved
22 November batch-3 qualification and unproven historical RSS/OOM causation.
Original unfinished work and both suspended scheduler worktrees remain preserved.
This release record is an append-only, uncommitted and unpushed documentation
update; its entire preceding 286147-byte prefix, SHA-256
`0b6ebaecf5a78494c835574480530be2491ace022d0bd13e305579f68d385834`, is retained.
Single remaining acceptance action: owner/physical-iPhone visual verification
when Mirroring is available, retaining the accepted cropping trade-offs. No
further layout development or operational change is authorised by this record.

## 30 November 2026 — owner accepts qualified Live verification; image-layout work closed

The owner accepts the qualified live Safari verification of production commit
`9b0a99e4af3c21e716e9f3f81299532c4626e1dc` on deployment
`dep-dc6p82e0tbcc73fkq03g`. Further image-layout development is **CLOSED**.
Preserve the accepted paired layout, conditional natural-height minimum,
complete-portrait protection, previously accepted taller crops and documented
horizontal-cropping limitation. Do not pursue another redesign, individual
photograph exception or image-management system to remove the accepted trade-off.

Physical-iPhone acceptance remains **OUTSTANDING / UNKNOWN**. Responsive Mac
Safari is not physical-device or iOS Safari acceptance. Preserve the complete
preceding release checkpoint, all qualifications, saved visual evidence and
integrity manifests. The one-pixel responsive article root-width overshoot is
recorded, but must not be investigated unless an actual visible defect is
established. No further image-related work may begin without first reviewing the
complete relevant implementation history and demonstrating a genuine new defect;
any implementation still requires separate owner authorisation.

This task appends only this decision. The full previous 292313-byte documentation
prefix, SHA-256 `0971b0aa9dab8e40fa397bb3b2460c3ff400c1001379a24ae5b98dd4ce061684`,
remains byte-identical. No code, test, build, production access, commit, push,
deployment or operational change is authorised or performed. Existing accepted
implementation, regression/build evidence and screenshots remain unchanged.
The documentation acceptance/closure record remains local and uncommitted.

Return project priority to the established commercial growth strategy using
existing functionality: affordable local advertising at the approved final
customer prices of GBP 15 / 29 / 59 per 30-day campaign, affiliate-first
monetisation, useful authority guides, measured organic Facebook/editorial
distribution, newsletter audience growth, and SEO/organic discovery within
already authorised activity. Preserve the 40% Cheshire local, 40% business/finance
and 20% AI/technology editorial mix, factual local relevance, British English,
editorial independence and the clean reader experience. This is prioritisation,
not authorisation for new outreach, publication, newsletter sends, settings
changes or another technical investigation.

Scheduler remains operationally **ACTIVE**. QA-OPS-001 remains **HIGH OPEN**.
Preserve the unresolved 22 November batch-3 qualification and unproven historical
RSS/OOM causation. Suspended scheduler architecture and subscriber-cleanup work
remain closed and untouched. Next work must be a separately authorised bounded
commercial growth action, not further image-layout development.

## 30 November 2026 — bounded inline newsletter input sizing, local correction

Owner authorised the confirmed narrow-screen SubscribeInlineBanner overflow,
not a newsletter redesign or acquisition-tracking change. Release HEAD remains
detached at `9b0a99e4af3c21e716e9f3f81299532c4626e1dc`; a fresh read of remote
`full-scrape-prod` matched that exact SHA. Initial staging was empty and the only
pre-existing change was this documentation. Its entire 295133-byte prefix,
SHA-256 `eb3503e0aa9975c09d04c691aa00222722f481434e2b6f2fb8a5a0ee71e34d07`,
is preserved in place and in the durable review folder's PROJECT_STATE.before.md.
No new Render verification, production mutation or scheduler operation occurred.

Actual historical JobsWidget diffs were checked: `06f6404f89fdb38b70c1cff2d3d715bc29523451`
introduced the inline form; `609d9d5b43d58de50dae07c9f630121e2f9a6b6c`
adjusted compact mobile spacing/icon presentation. Neither supplied an input
minimum-width correction; no rejected equivalent was identified. The only
runtime change adds `min-w-0` to the existing `flex-1` email input in
frontend/src/components/JobsWidget.jsx. Removing that one class reproduces the
HEAD source byte-for-byte. Form positions, desktop minimum width, button size,
consent, email validation, submission/placement, backend-owned acquisition,
preferences and success/error logic are unchanged. No forms were moved or added.
Cards, advertising, metadata, colours and all other runtime sources are untouched.

New directly related JobsWidget.test.jsx covers article/default-style and compact
homepage-style inputs, required/email/accessible-name attributes, consent/button
classes, mocked placement/normalisation, loading and rejected submission. Before
the runtime change: two sizing failures and two behaviour passes. Final command:

```text
env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/components/JobsWidget.test.jsx src/components/NewsletterSignupSimplification.test.jsx src/services/newsletterSignupContract.test.js
```

Result: **14 passed, three suites, zero failures**, 1.399 seconds. No real
subscription was submitted. Production frontend build compiled successfully with
`REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk` and
`BUILD_PATH=/private/tmp/ct-newsletter-sizing-20261130/build`; bundles are
`main.136f2841.js` / `main.a6415f43.css`. Existing fs.F_OK and stale Browserslist
notices remain; dependencies were not changed. Source-map comparison against
the accepted baseline found only JobsWidget changed. Existing CSS rules remain
semantically identical; Tailwind additionally emits an unused shrink utility
from the new test wording. No existing desktop rule was changed.

Actual Mac Safari compared the same preserved published Delamere article in the
full baseline/candidate builds at 320, 375 and 390 CSS pixels. Existing isolated
preview fixtures were reused; external API operations/analytics were blocked.
The 390px baseline reproduced a 272px form with 305.296875px of controls/gap.
Candidate form/input widths are respectively 202/95.703125, 257/150.703125 and
272/165.703125px at those three viewport widths. The button remains
98.296875x38px; its right edge now equals the form's at every inspected width.
The input and full Subscribe button are contained and consent remains readable.
At 320px the placeholder shortens visually to "Enter your" inside the input;
the Email address accessible name remains. No increase to the existing 38px
touch-target height is claimed, and keyboard/typing/native-validation behaviour
has not been freshly certified on an actual phone.

Six final actual Safari article PNGs and their metrics are preserved under
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/newsletter-sizing-20261130/`.
Independent read-only reviewer **Hegel** returned bounded source/test and saved
narrow-width visual **PASS**, finding no blocking regression. The reviewer made
no edits and ran no tests/builds or browser actions. No other agent was used.

**Remaining visual gate: HOLD.** Final homepage-variant and desktop Safari
controls were not completed after unrelated clipboard text unexpectedly
appeared in browser navigation. Browser control was paused and the owner asked
to confirm exclusive access. A preliminary homepage measurement selected a
hidden duplicate form and returned zero dimensions; it is invalid evidence,
preserved separately and excluded from acceptance. Earlier preview setup failed
to redirect Axios until the test-only XHR handoff was added; it was not a source
or production defect. Native screenshot-command saving was unavailable; the six
final PNGs are actual CUA Safari captures saved directly, not mock-ups.
Mirroring was directly observed locked: physical-iPhone acceptance remains
**UNKNOWN / not run**. Responsive Mac Safari is not physical-device acceptance.
Desktop source/CSS preservation and both variants' class/behaviour tests are not
represented as completed desktop/homepage browser acceptance.

Final local scope is JobsWidget.jsx, new JobsWidget.test.jsx and this append-only
documentation (including the preserved pre-existing release/closure records).
Staging remains empty. No commit, push, deployment, subscriber mutation, new
tracking, dependency, infrastructure or operational activation occurred. Original
unfinished work and both suspended scheduler worktrees were not accessed or
modified. Image-layout development, subscriber cleanup and scheduler development
remain closed. Production scheduling remains recorded operationally **ACTIVE**;
QA-OPS-001 remains **HIGH OPEN**. Preserve the unresolved 22 November batch-3
qualification and unproven historical RSS/OOM causation.

Single next action: complete the remaining identical-content homepage/mobile and
desktop Safari control views when safe browser access is confirmed, without
changing implementation or repeating accepted tests/build. Commit and release
still require separate owner approval.

## 30 November 2026 — newsletter sizing release Live; Safari acceptance PASS

The owner separately authorised the three-file local commit, Safari-only visual
acceptance and bounded production release. Exact commit
`003e2efd60e7308caec4bdbddce46e19b773b096` has sole parent
`9b0a99e4af3c21e716e9f3f81299532c4626e1dc`, message "Fix newsletter signup
form overflow on narrow screens". Only JobsWidget.jsx, JobsWidget.test.jsx and
PROJECT_STATE.md were committed. All three accepted working, staged and committed
hashes matched; staging and the release worktree were clean before release.
The existing 14 focused passes, successful frontend build and independent Hegel
review were reused, not rerun. The final desktop light-theme sidebar check had
passed and been saved; the owner explicitly deferred physical-iPhone acceptance.
The earlier visual/authentication HOLD records remain historical, not silently
rewritten as passes.

The first release preflight stopped without pushing when the fresh activity
endpoint returned 401/expired token. After the owner restored Admin authentication,
fresh GitHub checks again matched the expected parent. Render freshly showed
that exact parent Live on `dep-dc6p82e0tbcc73fkq03g`, branch full-scrape-prod,
Auto-Deploy On Commit, one configured instance and no conflicting deployment.
Build/start settings remained ./render_build.sh and the existing single Uvicorn
command; no setting was changed.

At 17:54:05.156900 UTC, the authenticated active-operation report returned HTTP
200, known/ok, coverage active_operations_v1, process 64 and the expected service
instance. All eight counters were zero: article generation, import, maintenance,
Daily Brief, Weekly Roundup, manual newsletter, Admin AI and provider evidence.
Scope remained process_local/all_instances_covered=false. This is point-in-time
evidence for the reported process, not a distributed lock, pending-work guarantee
or proof that later work cannot start. Public scheduler evidence showed eight
jobs, scheduler_running=true and the next article job at 18:00 UTC. No operation
was stopped, resumed, replayed or manually invoked.

An immediate final remote-parent check passed. Exactly one normal fast-forward
push advanced full-scrape-prod from 9b0a99e to the approved full 003e2ef SHA;
independent GitHub readback matched. Existing Auto-Deploy created
`dep-dc6rh2gae00c73bkbsmg`, triggered 30 November at 17:55:22 GMT. Render detail
subsequently confirmed Deploy succeeded / Live for the exact approved commit,
duration 2m32s. A final deployment-list check retained that revision Live with no
other building/queued deployment observed. No force-push, duplicate manual deploy,
restart, rollback or production configuration change occurred.

Actual live Mac Safari acceptance passed for the homepage and expanded Delamere
article newsletter forms. Responsive Design Mode displayed nominal 375x900 and
1440x900 settings; DOM measurements reported actual mobile inner width 380px and
desktop 1439px. Do not relabel these as exact 375px geometry or physical-iPhone
evidence. Mobile homepage form/input widths were 288/181.703125px; article widths
were 262/155.703125px. Both Subscribe buttons remained 98.296875x38px and their
right edges equalled the containing form's. Inputs had computed min-width 0px.
Consent matched the existing complete wording. Homepage signup remained after
Latest/Show more, and article signup remained after the body/source and before
More stories. No subscription, input entry or preferences submission occurred.

The live desktop inline homepage form retained its 420px minimum/actual width,
313.703125px input and unchanged button geometry. The default article sidebar
form was contained and readable at 316px with a 209.703125px input, unchanged
existing SubscribeSection presentation. No paid sponsor was fabricated to force
the alternate conditional desktop inline path. Light homepage/sidebar and dark
mobile article views were captured. The inspected editorial cards, Top Stories,
house guides and advertising CTA/sidebar positions remained visually intact;
source for those consumers is unchanged. Current published content had advanced,
so identical-article pixel equivalence to the earlier frozen local fixture is
not claimed. Paid-campaign delivery, checkout and enquiry flows were not exercised.

Measured homepage mobile inner/scroll widths were 380/380; article mobile
inner/client/scroll widths were 380/380/380; both desktop controls were
1439/1439/1439. No visible horizontal overflow or new layout defect was observed
in these selected views. This is bounded Safari acceptance, not a whole-site or
universal-device guarantee. Accepted card/image trade-offs remain closed and
unchanged. Physical-iPhone acceptance remains OUTSTANDING / UNKNOWN by owner
decision; responsive Mac Safari is not physical-device acceptance.

Six actual live PNG captures and four short measurement/status records are saved
in the existing durable newsletter-sizing-20261130 visual-review folder with
prefix live-003e2ef-. The release evidence manifest records their hashes. Existing
screenshots, acceptance records and rejected/qualified historical evidence remain
untouched. Final public health returned HTTP 200/healthy. The post-release public
scheduler endpoint returned HTTP 200, scheduler_running=true, eight jobs and next
article generation 1 December 06:00 UTC. That schedule does not establish the
outcome or completion of the 18:00 job; no such investigation was undertaken.

Production is now the verified Live 003e2ef revision. Scheduling remains
operationally ACTIVE, not operationally paused. QA-OPS-001 remains HIGH OPEN;
preserve the unresolved 22 November batch-3 qualification and unproven historical
RSS/OOM causation. Original unfinished work and both suspended scheduler worktrees
were not accessed or modified. No subscriber, article, cursor, payment or other
production data change was performed. No local tests/builds or new implementation
were added after approval.

This is a local, uncommitted and unpushed append-only release record. Its entire
preceding 301133-byte prefix, SHA-256
`1dce2abd740f81647c77f925629d47e65cd47ddd86aff33a176edad4553f3a82`, remains
byte-identical. Runtime and test hashes remain accepted. No further operational
action is authorised. Physical-iPhone visual acceptance may be completed later
under the owner's separate direction; it is not a reason to repeat accepted
Safari checks or reopen implementation.

## 30 November 2026 — contextual internal-linking pilot: two saved, Need Golf HOLD

The owner authorised only the approved article-body additions to Wilmslow Tavern,
David Lloyd Nantwich and Need Golf through existing Admin editing, with private
before-images and per-article saved/live verification. No AI rewriting, code
change, test, build, commit, push or deployment was authorised or performed.
Crewe cattery and Britain's Favourite Market were not edited.

Private pre-edit snapshots of the three public article-detail records are saved
in the owner-only internal-linking-pilot-20261130-private folder under the existing
Codex visualizations workspace. Directory mode is 0700; JSON files are 0600.
before-images.json SHA-256 is
`ed40317f17176bed43e459b4d4d8e3484fb70c59ab7ee3585a3571a86ee1856d`.
These are public-API before-images, not claimed full production database backups.
After-images and execution-audit.json preserve exact readbacks and qualifications.

Wilmslow Tavern (`6afbedb820178d48585626c7`) was saved at 18:59:50 UTC with
exactly the approved Wilmslow-hub sentence appended once. David Lloyd
(`6afd3f4120178d485856300d`) was saved at 19:01:45 UTC with exactly the approved
dated Need Golf reference appended once. Fresh public readbacks matched each
entire original body plus two newlines and its approved sentence. Titles,
summaries, authors, sources/source URLs, image URLs, reporting dates, categories,
featured/force-live and existing archive fields were unchanged. Actual Safari
displayed both new anchors; clicking each opened the correct destination and
heading before proceeding. Reporting dates remain 17 and 18 November respectively.

Do not claim every metadata byte was unchanged: normal Admin saving refreshed
edit timestamps and captured image dimensions for both records. For Wilmslow it
also changed null location/priority_location to wilmslow and added the Wilmslow
tag. Its hub then listed the article. These incidental existing-workflow effects
are recorded rather than misrepresented as content-only database writes.

Need Golf (`6ae9cd9ca1c3522d784a1000`) already had archived=true and
archive_reason=auto_cap in the before-image despite remaining publicly readable.
The existing Articles search excludes archived records. The Archive search
located the exact 3 November expansion story, but its row offers AI draft/risk
review and Restore, not ordinary manual Edit. Source confirms archive editing is
only exposed for needs_manual_review records. No AI, restoration, status change
or alternative API write was used. Need Golf's approved addition remains NOT DONE.
This is a genuine existing-UI limitation; the pilot is PARTIAL/HOLD, not three
successful edits. Separate owner direction is required for an alternative route
that preserves archive/publication status. Do not restore merely to gain editing.

The requested additional historical courier-keyword review was not started:
the owner specified it after the three edits, and the third is blocked. Preserve
the earlier confirmed delivery-area/courier-link observation without claiming a
new historical review or implementing a correction. No independent agent was
used in this partial execution. Preserve 40/40/20, editorial accuracy and source
attribution. QA-OPS-001 remains HIGH OPEN. The previously verified scheduler is
operationally ACTIVE; no fresh scheduler check/change occurred. Suspended worktrees
and original unfinished implementation were not accessed or changed.

The complete preceding 307620-byte documentation prefix, SHA-256
`49b75f97d40fca0f2d59b4d3666af380a0d07084d1743c08104571080aeebdb3`, is
preserved. Production code remains at the owner-accepted 003e2efd release; no new
Render verification or deployment is claimed. Await bounded owner direction for
the archived Need Golf edit; do not broaden publication or implementation scope.

## 30 November 2026 — bounded automatic affiliate-guide relevance correction, local verification

The owner permanently cancelled the Need Golf edit and accepted the internal-link
pilot as COMPLETE with two successful updates. This supersedes the preceding
partial/HOLD next action: no Admin endpoint use or further Need Golf edit is
authorised. No article was edited during this implementation task.

Pre-change release HEAD remained detached at
`003e2efd60e7308caec4bdbddce46e19b773b096`; fresh remote full-scrape-prod matched.
Public health returned HTTP 200/healthy. This was not a fresh Render Live or
scheduler-state inspection. Staging was empty; the only existing worktree change
was this documentation. Its complete 311481-byte prefix, SHA-256
`fbf476fff6f90f95c41d23a5d17d4a2c03a0b3dc523ccc91ef0fa0954bd7e6b4`, is preserved.

Only four runtime lines changed in frontend/src/pages/ArticlePageV2.jsx: the
duplicated general-registry and Business-priority courier/hosting expressions.
Standalone delivery, parcel and hosting no longer trigger automatic guide links.
Explicit parcel service/services and parcel delivery remain supported, including
hyphenated forms. Web hosting and hosting provider/providers retain space and
hyphen variants. Courier, shipping, fulfilment/fulfillment and multi-carrier remain
unchanged. Both existing guide destinations are unchanged. No new classifier,
category gate, relevance engine, dependency, component or infrastructure was added.

frontend/src/pages/ArticlePageV2ContentLinks.test.jsx received 51 directly related
cases covering both general and Business-priority paths, the five approved false
positives, specific commercial phrases, dated published Speedy Freight excerpts,
destination deduplication, existing three/four-link caps and authored links with
commercial flags on/off. Its complete original 12336-byte prefix is byte-identical,
SHA-256 `634732adebb54c3a3055f9e3349da9a45352dd8117120bfba8d867f06704e8ea`.
No existing assertion or fixture was weakened. New test SHA-256 remained
`d359f6a83fad62086964a9df4eca2852f7f05b1767565c2bb82120ebd79b447d` from RED to GREEN.

Before the runtime correction, the focused new selection returned 13 failures,
38 passes and 116 intentionally skipped existing cases, exit 1: ten false-positive
cases, two Speedy Freight anchor-label cases and one authored-link-plus-unwanted-
hosting case. This was defect reproduction, not setup failure. Command:
`env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/pages/ArticlePageV2ContentLinks.test.jsx --testNamePattern='automatic guide relevance|automatic guide caps|authored guide links survive'`.

After the four-line correction, the consolidated relevant command was:
`env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/pages/ArticlePageV2ContentLinks.test.jsx src/pages/ArticlePageV2MonetisationRestraint.test.jsx src/config/contextualRecommendations.test.js`.
Result: 224 passed, three suites, zero failures/skips, 1.643 seconds. These are
exactly the selected link-rendering, article/monetisation and contextual-card
controls, not a whole-project acceptance claim. No production callback or
subscription was invoked.

Production build command:
`env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk BUILD_PATH=/private/tmp/ct-affiliate-guide-relevance-20261130/build npm --prefix frontend run build`.
It exited 0 and compiled successfully. Existing fs.F_OK deprecation and stale
Browserslist notices remain; no dependency update was run. Outputs include
main.72c9f8ed.js and main.a6415f43.css outside the repository; no generated source
was committed or copied into production. Runtime source SHA-256 is
`f2d2e19ed6fae48ed29b8cd680dc676ef5737e65538856497730b8fcc82c5650`.

Authored editorial links, escaping, paragraph rendering, limits/deduplication,
commercial recommendation cards, affiliate tracking, archive/API behaviour,
layout, advertising and SEO code remain outside the runtime diff. No stored
article rewriting or production data change occurred. This remains a narrow
keyword correction, not universal semantic relevance or fresh live-browser
acceptance; other existing keyword alternatives are not newly certified.
Preserve 40/40/20 and QA-OPS-001 HIGH OPEN. The last verified scheduler state is
operationally ACTIVE; no scheduler operation occurred. Original unfinished work
and suspended scheduler worktrees were not accessed or modified. No commit,
push, deployment or operational activation is authorised by this checkpoint.

Independent read-only reviewer **Pasteur** returned bounded source/test **PASS**,
with no blocking findings: exactly four runtime substitutions, consistent duplicate
patterns, original accepted test prefix preserved, 51 appended cases and unchanged
unrelated safeguards. The reviewer verified the supplied source/test identities;
the 224-pass and successful build results are primary execution evidence, not an
independent rerun. The reviewer did not inspect the subsequent documentation
append. Primary verification confirms the complete pre-task documentation prefix
remains byte-identical. Local implementation verdict: PASS within this bounded
scope; fresh live acceptance is not claimed. The three-file candidate remains
uncommitted and unpushed, awaiting separate owner approval for any release step.

## 30 November 2026 — automatic affiliate-guide relevance correction released and live Safari accepted

Separate owner approval authorised release of the exact three-file commit
`f02ea35b0968dccb5f9c02aad060eaa03599784b`, parent
`003e2efd60e7308caec4bdbddce46e19b773b096`, to full-scrape-prod. Pre-release
checks confirmed the expected remote parent, clean release worktree, empty staging
and all three approved hashes. One normal fast-forward push succeeded; subsequent
independent remote readback matched the exact approved commit. No force-push,
additional commit, manual deployment or restart occurred.

Authenticated Render inspection confirmed the previous parent Live, Auto-Deploy
On Commit, one configured Standard instance and the existing single Uvicorn start
command. The authenticated read-only active-operations report at
2026-11-30T22:11:46.386962+00:00 returned HTTP 200, known/ok and zero for all eight
reported activity categories, including Daily Brief, Weekly Roundup, manual
newsletter and article generation/import/maintenance. This was point-in-time,
process-local evidence (all_instances_covered=false), not a distributed exclusion
lock or guarantee that later activity could not start. No business action was
invoked to obtain the report.

Render Auto-Deploy `dep-dc6v9rlg1s2s73dqmu40`, triggered at
2026-11-30 22:13:02 GMT+0, completed successfully in 2m 32s. Its deployment detail
explicitly showed Deploy succeeded|Live and the full approved f02ea35 commit.
The refreshed deployment list after live acceptance retained this deployment as
Live, with no conflicting build or queued deployment observed. Public /health
returned HTTP 200/healthy. Fresh public scheduler-status evidence reported
scheduler_running=true and eight jobs: production scheduling is operationally
ACTIVE. The next Daily Brief was 1 December 07:30 UTC; the existing article and
Sunday batch schedules remained registered. No scheduler configuration changed.

Actual desktop Safari acceptance inspected the existing published article bodies:

- Crewe cattery planning: "delivery area" remained ordinary text, without an
  automatic guide anchor.
- Chester SEND campus: "course delivery model" remained ordinary text, without an
  automatic guide anchor.
- Knutsford Foodbank: "emergency food parcel" remained ordinary text, without an
  automatic guide anchor.
- Her-Place charity: "hosting quiz nights" remained ordinary text, without an
  automatic guide anchor.
- Tesco technology migration: the existing "delivery of the migration" context
  remained ordinary text, without an automatic guide anchor.
- Speedy Freight: one clickable "courier" body anchor retained the existing
  /guides/best-parcel-courier-services-small-business-uk destination. Its visible
  underlined link and surrounding article presentation were inspected without
  following any merchant affiliate destination.

The authored Wilmslow news/community anchor still targeted /wilmslow, and the
David Lloyd article retained its authored Need Golf related-report anchor. Their
original reporting dates remained visible. No article edit or Need Golf update
was performed. Sampled article body/related-sidebar presentation remained intact.
The live homepage retained its existing house-guide placements, disclosure and
local advertising CTA from GBP 15 per 30 days in the inspected layout. No advert,
merchant affiliate link, enquiry or payment action was clicked/submitted.

Qualification: this is bounded desktop Safari acceptance, not whole-site or
physical-iPhone certification. An eligible positive live commercial recommendation
card state was not independently exercised. Its logic is unchanged and the
existing accepted contextual-card regression evidence remains applicable; no
unobserved live state is claimed as verified. The existing 224 passing tests and
successful production build were reused, not rerun. No independent agent was used
for this release; Pasteur's earlier review remains limited to its recorded scope.

Application/test hashes remained unchanged after release:
ArticlePageV2.jsx `f2d2e19ed6fae48ed29b8cd680dc676ef5737e65538856497730b8fcc82c5650`;
ArticlePageV2ContentLinks.test.jsx
`d359f6a83fad62086964a9df4eca2852f7f05b1767565c2bb82120ebd79b447d`.
This append preserves the entire preceding 316855-byte documentation prefix,
SHA-256 `4b1c3f70cf0f5d79204d1a727babadc55d3526b137365b9033e1ef2599b1f5f3`.
The release record remains a local documentation-only change, not an extra
production commit or deployment. No original unfinished implementation or
suspended scheduler worktree was accessed or changed.

Release verdict: PASS for the approved bounded correction, with the live-card
and physical-device limitations above. Preserve the 40/40/20 editorial strategy,
QA-OPS-001 HIGH OPEN, the unresolved 22 November batch-3 qualification and the
unproven historical RSS/OOM causation. Stop after reporting; no further
implementation or operational action follows from this checkpoint.

## 1 December 2026 — bounded Top Stories publication freshness correction, local only

The owner accepted the f02ea35 live affiliate-link correction and closed that
development. A separately approved read-only diagnosis then reproduced a
61-day-old North West house-price report in Top Stories despite suitable recent
candidates. Its persistent 300-point topical score exceeded recent candidates;
the existing freshness bonus stops at zero after 48 hours, without expiry. The
March scoring path, June supply qualifications, bb925f1 presentation change,
73cdf416 dedupe counters, b69fc844 bounded retrieval correction and rejected pool
expansions were reconciled before this distinct, owner-approved correction.

Pre-change release worktree remained detached at
`f02ea35b0968dccb5f9c02aad060eaa03599784b`; a fresh read-only remote reference
check matched full-scrape-prod. Staging was empty. The only pre-existing change
was the preceding 79-line release documentation append. This task preserves its
entire 321839-byte prefix, SHA-256
`639840f6563facc42c98a47d217733126de33e1f31d943c328a85c83ae4be58f`.
Public health returned HTTP 200/healthy. No new Render inspection or deployment
is claimed; production remains at the owner-accepted f02ea35 release.

Only two runtime lines were added in frontend/src/pages/HomePageV1.jsx, at the
start of pushTop before capacity and mark/deduplication. The existing safeDateMs
helper reads publishedDate only. A missing/unparseable timestamp or a publication
older than seven elapsed days returns false before reserving any identity/title
or consuming a category counter. The exact seven-day boundary is inclusive.
Every category pass and safety fill shares this gate; recent creation/ObjectId,
featured, priority or force-live signals cannot rescue stale publication dates.
Fewer than four visible cards is intentional when eligible inventory is short.

Existing score weights, category passes/priorities, Hero, strict newest-first
Latest, Hero exclusion, dedupe, public/archive eligibility, four-card component,
five-selected/four-displayed qualification, images, desktop/mobile layouts,
advertising, backend queries and candidate limits remain unchanged. This is not
a site-wide article-expiry or archive rule; rejected Top Stories may remain
eligible in other existing sections. No new refresh timer or future-date policy
was added. Existing Date.parse format/timezone semantics are retained; freshness
is evaluated when the existing memoised selector recalculates, not continuously
in an indefinitely open browser tab.

Nineteen controlled-clock cases were appended to HomePageV1.test.jsx: 61-day
high-score displacement; fresh/inclusive/one-millisecond boundary cases; all five
category passes plus safety fill; missing/invalid dates with recent import and
promotion signals; rejection before ID/title reservation; and sparse inventory
with unchanged older Hero/Latest eligibility. An initial new helper incorrectly
counted both responsive Top Stories mounts; this test-harness issue was corrected
before recording the canonical RED result. Against unchanged runtime, that RED
selection produced 16 expected failures, three passing controls and 52 skips.
Command: `env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/pages/HomePageV1.test.jsx --testNamePattern='Top Stories publication freshness'`.

The first integrated run passed 73 cases and exposed one directly affected legacy
pagination fixture: its July articles were stale under its October clock, so Top
Stories correctly reserved none instead of five. Only that fixture's publication
dates were aligned to its existing controlled clock, preserving minute spacing
and every original assertion/expected count. No stale fallback or runtime bypass
was added to obtain a pass. Final command:
`env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/pages/HomePageV1.test.jsx src/components/homepage/TopStoriesGrid.reflow.test.jsx`.
Result: 74 passed, two suites, zero failures/skips, 1.587 seconds. These are focused
homepage/Top Stories controls, not a whole-project certification.

Production build command:
`env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk BUILD_PATH=/private/tmp/ct-top-stories-freshness-20261201/build npm --prefix frontend run build`.
It exited 0 and compiled successfully. Existing fs.F_OK deprecation and stale
Browserslist notices remain; no dependency update occurred. main.b56ab53c.js.map
contains byte-identical current HomePageV1 source. CSS remains
main.a6415f43.css. Build output stays outside the repository.

One normal bounded public homepage response was captured at
2026-12-01T09:24:29.103Z: HTTP 200, 78 articles. The exact HEAD and candidate
selector/helper code was evaluated against identical captured data and a fixed
capture-time clock, without modifying articles or manufacturing results. Both
retain Chester playwright and Sandbach ramps; the candidate moves Crewe leaders
into third and selects the 30 November UK house-price forecast fourth, replacing
the 1 October report. The fifth undisplayed Nvidia selection is unchanged. Hero
and all 36 complete Latest card objects are deep-identical; Top Stories remains
unique and excludes Hero. This is an offline same-data comparison, not live
candidate deployment or new Safari/device acceptance.

Supporting public snapshot: /private/tmp/ct-top-stories-freshness-20261201/homepage-snapshot.json,
SHA-256 `ff44bb38824d333fd5f2e21e54ba62090ea8e5402ea2c62c11c4d3817c23e6d9`.
Comparison: /private/tmp/ct-top-stories-freshness-20261201/selection-comparison.json,
SHA-256 `b321414fcc0bc51cd7df19ab88b4e943802cc0f6a7208fcf83053e473ca88c78`.
Runtime SHA-256 `bd1553b8a3503bdaf09bb90126383e976cbe6842c5d0f9c8618eeb2319c078c8`;
test SHA-256 `99dc7205128cdffeadfccedb23d8e11941e556c1094a7c57c828730c42a5886d`.

Independent read-only reviewer Galileo returned bounded PASS for these exact
implementation/test and comparison identities, with no blocker or weakened
assertion found. The reviewer did not rerun tests/builds or inspect this later
documentation append. Primary verification owns the recorded executions and
append-only prefix check. Local implementation verdict: PASS within this scope,
pending separate owner authorisation for any commit/release.

No commit, push, deployment, article edit, production data/configuration change,
real business callback or suspended scheduler-worktree access occurred. Preserve
the original unfinished work, 40/40/20 editorial strategy, QA-OPS-001 HIGH OPEN,
the unresolved 22 November batch-3 qualification and unproven historical RSS/OOM
causation. Production scheduling remains operationally ACTIVE, not paused; this
offline frontend correction does not alter it. Stop after reporting.

## 1 December 2026 — Top Stories freshness released and live Safari accepted

The owner separately authorised local commit
`21562d3e5b30f6c0f8579487e9b14939781043b5`, sole parent
`f02ea35b0968dccb5f9c02aad060eaa03599784b`, containing exactly HomePageV1.jsx,
HomePageV1.test.jsx and this documentation. Approved hashes matched before release;
the release worktree and staging were clean, with the candidate exactly one commit
ahead. The initial release attempt stopped without pushing because Safari was
inaccessible. After the owner unlocked the Mac, all release gates were refreshed.

Fresh authenticated Render evidence showed the exact f02ea35 parent Live,
Auto-Deploy On Commit, no conflicting deployment, one configured Standard
instance and the existing single-Uvicorn start command. The authenticated
read-only active-operations report at 2026-12-01T10:30:50.335283+00:00 returned
HTTP 200, known/ok, active_operations_v1 and zero for all eight activity categories,
including article generation/import/maintenance, Daily Brief, Weekly Roundup and
manual newsletters. This is qualified point-in-time, process-local evidence
(all_instances_covered=false), not a distributed lock or guarantee that subsequent
activity cannot begin. No business action, subscription or subscriber change was
invoked during verification; no credential value was exposed.

The final Git safety gate passed at 2026-12-01T10:32:27.199Z. One normal
fast-forward push advanced full-scrape-prod from f02ea35 to the exact approved
21562d3 commit. Independent remote readback matched. Render Auto-Deploy
`dep-dc7a4fnb9u1s73880bcg`, triggered at 1 December 10:32:30 GMT+0, completed
in 2m 33s. Its authenticated detail explicitly showed Deploy succeeded|Live and
full SHA `21562d3e5b30f6c0f8579487e9b14939781043b5`. The final refreshed queue
retained this deployment as Live with no conflicting deployment observed. No
force-push, duplicate/manual deployment, restart or configuration change occurred.

Actual live desktop Safari displayed the following four Top Stories:

| Position | Headline | Publication timestamp | Displayed allocation |
|---|---|---|---|
| 1 | Chester playwright seeks performers for brand new 1980s musical comedy | 30 November 2026 13:12 UTC | Local News |
| 2 | New cycle ramps at Sandbach station give boost to e-bike owners but rail chair says lift is needed | 30 November 2026 15:33 UTC | Local News |
| 3 | Crewe leaders take major regeneration and investment plans to No 10 North | 30 November 2026 06:00 UTC | Business |
| 4 | UK house prices forecast to hit 25-year low relative to incomes | 30 November 2026 06:00:30 UTC | Business |

At the 10:40:02.508Z verification snapshot, their ages were approximately 21.47,
19.12, 28.67 and 28.66 hours, respectively. All were within seven days; the
1 October report was absent from Top Stories. The two-Local/two-Business visible
selection priorities remained intact, including the existing Local/Finance raw
categories displayed through Business allocation. All selected IDs belonged to
the unchanged normal public homepage feed. The endpoint's existing unarchived/
Manual Review eligibility predicates remain unchanged; no archived collection
or stale fallback was used to obtain four cards. The projection does not expose
per-record archived flags, so this is public-feed/source-boundary evidence, not a
separate production database archive audit.

Before/after bounded public feed captures at 10:33:53.789Z (previous release still
Live during build) and 10:40:02.508Z each contained the same 78 records, with no
added, removed or changed article records. Source-selector reconciliation at the
captured clocks therefore attributes the observed Top Stories replacement to
the approved rule, not new publication or content editing. Hero remained the
Congleton dairy-firm festive-delivery story. The candidate and previous selector
produce identical Hero and all 36 Latest card objects on the same current data.
Expanded actual Safari Latest showed 36 unique headlines in the same sequence;
all matched the reconciled feed, with no publication-date inversions. Top Stories
has four unique IDs, and Hero is excluded from both Top Stories and Latest.
This does not claim removal of intentional pre-existing cross-section reuse.

Safari screenshots showed the existing Hero, thumbnail images, card styling,
paired Latest rows, house-guide strips and local-advertising CTA in their existing
positions. A temporary reduced browser zoom allowed all four Top Stories to be
viewed together, then actual-size zoom was restored. No CSS, images, placements,
prices or presentation component changed. Changed Top Stories reservations can
redistribute candidates within existing shared-dedupe sections; that is a
selection consequence, not new article publication or a layout modification.
No physical-iPhone acceptance is claimed by this desktop Safari check.

Post-release /health returned HTTP 200/healthy. Fresh /api/scheduler-status at
10:40:02.508Z reported scheduler_running=true and eight registered jobs. The next
article run was 12:00 UTC on 1 December; the next Daily Brief was 07:30 UTC on
2 December, with all four Sunday batches registered for 6 December. Production
scheduling is operationally ACTIVE, not paused; no scheduler setting changed.

Recorded public evidence under /private/tmp/ct-top-stories-freshness-20261201:
release-before.json SHA-256
`3f1850c5117eeab3c80e5c1b5344c3601bf3e34c5e3921daf3b7ac1c8f6d1992`;
release-after.json SHA-256
`d832410fb782850f32d0c773f4c67230423bed4e2e1064b2952899af0aec1cb5`;
live-acceptance.json SHA-256
`9a2d1cbde68e8a1f9b8d0101267df991ad2ec24c1fbb17bdc4e9660f00c7b9b9`.
The accepted 74 tests, production build and independent Galileo source/test review
were reused, not rerun. No agent performed a new independent live review; the
primary agent owns the release observations and reconciliation.

Runtime/test hashes remain the approved bd1553b8/99dc7205 identities above. This
local append preserves every byte of the preceding 328636-byte documentation,
SHA-256 `b9a498166e27f671d8139e15ababb8e6aca5a76e4709160d2240c27ddc3593a9`.
It is not an additional commit or production deployment. Original repository
b25bc92 HEAD, status fingerprint, index and config remained unchanged; suspended
scheduler worktrees were not accessed. No article edit, scoring adjustment,
newsletter send/replay, affiliate/ad click, enquiry or payment action occurred.

Bounded release/live acceptance verdict: PASS. Preserve the seven-day policy,
existing parser/memoisation and five-selected/four-displayed qualifications,
40/40/20, QA-OPS-001 HIGH OPEN, the unresolved 22 November batch-3 qualification
and unproven historical RSS/OOM causation. Stop after reporting; no further
implementation or operational action is authorised by this release record.

## 1 December 2026 — owner acceptance, task closure and permanent card-visual preservation

The owner accepts the live Top Stories freshness correction at
`21562d3e5b30f6c0f8579487e9b14939781043b5` and closes this implementation task.
The preceding release documentation and all existing acceptance evidence remain
preserved. No further implementation or investigation follows from this closure.

**Permanent visual preservation requirement:** All future homepage and
article-card changes must preserve the previously accepted image-to-text alignment
on desktop and mobile. Compact photographs should align with the top of the
adjacent text and bottom of the date/read-time metadata wherever practical.

Preserve the accepted controlled landscape cropping, natural-height minimum,
complete portrait protection, paired desktop arrangement and mobile layout.
Do not sacrifice important photographic subjects merely to achieve exact edge
alignment. Existing documented image-handling limitations and accepted practical
trade-offs remain in force; this requirement does not authorise another redesign.

Future changes affecting cards must review the complete relevant image-layout
history and verify these established visual requirements before acceptance.
Preserve the Top Stories maximum publication age of seven days, existing Hero
selection, strict newest-first Latest ordering, 40/40/20 editorial strategy and
existing advertising positions.

Production scheduling remains operationally ACTIVE. QA-OPS-001 remains HIGH OPEN.
The unresolved 22 November batch-3 qualification and unproven historical RSS/OOM
causation remain unchanged. This is a documentation-only owner checkpoint, not
a fresh production probe. No code changes, repeated tests/builds, commit, push,
documentation-only deployment or suspended-worktree access occurred.

This append preserves the entire preceding 335470-byte documentation prefix,
SHA-256 `68fba658170075c53ab6c9ea79161c8b2aaed3fb16b3f1452adf2e0cdd084a03`.
The release record and this closure remain local and uncommitted pending separate
authorisation. Record complete; implementation task CLOSED.

## 1 December 2026 — Stage 1 bounded Admin presentation candidate (offline; owner visual approval pending)

Owner authority: implement only routine overview navigation, collapsed existing
operational tools, navigation before statistics on mobile, and direct access to
the existing Manual Review workspace. This is not the deferred grouped-navigation
redesign and does not authorise article-row menus or repairs to unrelated limits.

Verified release worktree:
`/Users/iuliandumitrascu/Downloads/CheshireToday-Release-Worktrees/advertising-7e9f7ca`.
Detached HEAD remains `21562d3e5b30f6c0f8579487e9b14939781043b5`, parent
`f02ea35b0968dccb5f9c02aad060eaa03599784b`. The existing 137 appended documentation
lines were the only pre-task modification; staging was empty. The last verified
production release remains 21562d3; no new production/deployment probe or change
was required or performed during this offline presentation task.

Exactly three candidate files:

* `frontend/src/components/AdminDashboard.jsx`: move the existing eleven-tab
  navigation before statistics; add four restrained Daily management shortcuts
  (Articles, Manual Review, Newsletter management, Analytics); place all eight
  original Quick Actions in a native, initially collapsed Advanced Tools disclosure.
  Reuse existing styling and breakpoints: one shortcut column below sm, two at sm,
  four at lg. The narrow layout was corrected after actual 320px Safari showed
  clipping in the initially proposed two-column shortcut grid.
* `frontend/src/components/AdminDashboardPresentation.test.jsx`: eleven focused
  presentation/navigation controls, using existing React/Jest infrastructure.
* `docs/PROJECT_STATE.md`: this append only, in addition to preserved earlier
  release/closure records. No backend, endpoint, dependency, public page, image,
  advertising, subscriber or production configuration file changed.

Manual Review opens the single existing Archive/review workspace. The shared entry
helper starts the same three existing reads immediately and in their original
order: archived list (20), review list (100), article statistics. Only the new
shortcut waits for those reads to settle before focusing/scrolling the existing
review region. Every Archive entry has a visual-handoff identity, so an older
pending shortcut cannot later focus a newly entered ordinary Archive workspace.
This guard fixes a genuine issue found by independent review; it changes no
request, loader, publication or storage behaviour. Exact pixel scroll offset may
vary with Safari responsive rendering; direct queue access and focus were observed.

Preservation evidence: all eight original action-button JSX bodies remain
byte-identical; 75 pre-existing named non-component function values (including
useCallback bodies and nested helpers) remain byte-identical in AST/source
comparison. Existing confirmations, disabled/loading states, authentication,
Admin noindex ownership, archive distinctions, OpenAI Admin-only draft/review
authority and operational handlers are unchanged. Articles/Newsletter shortcuts
add no reads; Analytics invokes only its existing loader; expanding Advanced Tools
adds no reads. Build-source-map comparison changes only AdminDashboard.jsx and
Webpack's generated chunk-filename runtime; all other mapped source is unchanged.

Focused verification (no live operations): the initial nine-file Admin selection
passed all 61 existing tests, with two failures confined to the new test harness
(Radix requestAnimationFrame assumptions and a portal queried in the wrong DOM
root). Those harness checks were corrected without weakening existing assertions.
The subsequent new-file run passed 9/9. After Safari handoff and narrow-grid fixes,
bounded selections passed 33/33 and 18/18. Following the independently identified
stale-focus correction, the final invocation was:

`env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/components/AdminDashboardPresentation.test.jsx src/components/AdminDashboardManualReviewPagination.test.jsx src/components/AdminDashboardManualReviewIntent.test.jsx`

Final result: 34 passed, three suites, zero failures, 5.292 seconds. This comprises
the eleven new presentation tests and 23 directly related established controls;
it is not a claim that every prior selection was rerun on the final source.
Other selected existing controls covered Admin polish, mobile Safari, analytics,
Facebook containment, AI-review refresh and subscriber lifecycle. No operational
button or backend mutation was invoked by the visual checks.

Final frontend production build:
`env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk BUILD_PATH=/private/tmp/ct-admin-stage1-20261201/reviewed-build npm --prefix frontend run build`.
Exit 0, compiled successfully; `main.ef35e3cf.js`, Admin lazy chunk
`744.a942eb2a.chunk.js`, CSS `main.be4049c6.css`. The Admin source map matches the
final source byte-for-byte. Existing fs.F_OK deprecation and stale Browserslist
notices were not repaired or used to introduce dependency updates.

Actual Mac Safari before/after captures use identical inert read-only fixtures,
not production subscriber/campaign data: three recorded public articles, zero
subscribers and one clearly labelled synthetic review item. The existing HEAD
build was reused as baseline and verified against the pre-task Admin source.
Desktop 1440x900 and responsive 390x844 dark, plus 320x844 light, show navigation
first, readable shortcuts, retained statistics and closed Advanced Tools. The
expanded desktop capture shows all eight original actions. Direct Manual Review
entry focuses the existing queue. The final reviewed build was captured again
after the nonvisual handoff guard. The local preview forbids non-GET operations
and forwards no API requests to production; its final audit records GET only,
zero attempted/blocked mutations, fixtureOnly=true and externalForwarding=false.
This is responsive Mac Safari evidence, NOT physical-iPhone or production mutation
acceptance. No real subscription, publication, import, send or data edit occurred.

Durable screenshots, original bytes, labelled comparisons and manifest:
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-stage1-20261201`.
Open `index.html`; selected originals are in `originals/`. Superseded/mislabelled
captures are preserved separately in `preliminary-not-final/`, never used as final
acceptance evidence. Comparison images only crop browser chrome consistently and
add labels; they are not generated mock-ups. Manifest SHA-256:
`56f58f4369988b57cfaeda3063084b5e51ae27cec79cd35678c6827267fe3d12`.

Independent read-only agents actually used: Nash reviewed functional preservation,
identified the superseded-focus race and returned PASS after its minimal guard
and regression were inspected. Helmholtz inspected eight actual Safari captures
and returned observed visual PASS, noting the mobile vertical-length trade-off
and pre-existing narrow statistic spacing. His screenshot review preceded the
nonvisual handoff token guard; the primary agent verified the rebuilt candidate.
Neither agent ran tests, changed files or exercised production. No outstanding
review disagreement remains; owner visual approval is still pending.

Final implementation SHA-256:
AdminDashboard.jsx `2a9223d7a077a0fe40e5a65c6d981a32430f638ab2b48f199113c8adcbcb8f04`;
AdminDashboardPresentation.test.jsx
`c41b557a1c0ef60be7244dabcdbeeb22fe990a2c989a180d82fe3a583db26089`.
This append preserves the entire 337604-byte pre-task documentation prefix,
SHA-256 `141075b5c17ada417153cc3d5fdfcb113ca34d25bc70f5fc0f0a4b2e57e18098`.
The original b25bc92 repository's HEAD, status fingerprint, index and config hashes
remain unchanged; suspended scheduler worktrees were not accessed.

Local implementation verdict: PASS within the stated presentation/test scope,
awaiting owner visual approval, NOT release authorisation. Staging remains empty;
no commit, push or deployment. Production scheduler remains operationally ACTIVE
as last verified; no setting or operational action changed. Preserve QA-OPS-001
HIGH OPEN, the unresolved 22 November batch-3 qualification, 40/40/20 and every
accepted public-card alignment/image/advertising safeguard. Physical-iPhone
acceptance remains outstanding. Smallest next action: owner review of the saved
desktop/mobile comparisons; no further redesign or release action is implied.

## 1 December 2026 — Admin Stage 1 owner acceptance, local commit and production release

The owner visually approved the exact Stage 1 candidate, superseding the pending
visual-approval status in the preceding historical record. Separately authorised
local commit `6d59d1de96aa11c8f72255b3c609e9cbb9af0e1b`, sole parent
`21562d3e5b30f6c0f8579487e9b14939781043b5`, contains exactly AdminDashboard.jsx,
AdminDashboardPresentation.test.jsx and this documentation. Its subject is
"Simplify Admin overview and organise advanced operational controls". All approved
blob/working-file hashes matched the owner-approved manifest; the worktree and
staging were clean after that local commit. Existing test/build/review/visual
evidence was reused, not rerun. The owner then separately authorised this release.

Fresh pre-release GitHub full-scrape-prod matched 21562d3; the approved candidate
was exactly one commit ahead. All three approved hashes remained unchanged and
staging/worktree were clean. Authenticated Render inspection confirmed the exact
parent Live on dep-dc7a4fnb9u1s73880bcg, Auto-Deploy On Commit, one configured
Standard instance, the existing single-Uvicorn command, and no conflicting deploy.

The existing authenticated read-only active-operations report at
2026-12-01T12:57:30.092281+00:00 returned HTTP 200, known/ok, active_operations_v1,
and zero for all eight tracked activity kinds: article generation, article import,
article maintenance, Daily Brief, Weekly Roundup, manual newsletters, Admin AI and
provider evidence. This is point-in-time process-local evidence with
all_instances_covered=false, NOT a distributed exclusion lock or assurance that
later work cannot start. Scheduler evidence then showed running=true and eight
jobs, with no imminent newsletter/article job in the deployment window.

Final Git safety gate passed at 2026-12-01T12:58:43.735Z. One normal fast-forward
push advanced full-scrape-prod from 21562d3 to the exact approved 6d59d1d commit.
Independent GitHub readback matched immediately after push and after acceptance.
Render Auto-Deploy `dep-dc7c91tg1s2s73beqiog`, triggered at
2026-12-01 12:58:47 GMT+0, completed successfully in 2m 36s. Authenticated detail
explicitly displayed Deploy succeeded|Live and full commit
`6d59d1de96aa11c8f72255b3c609e9cbb9af0e1b`. The final refreshed queue retained
that revision Live with no conflicting build/deployment observed. No force-push,
manual/duplicate deployment, restart, rollback or configuration change occurred.

Qualified actual live Safari acceptance:

* Authenticated production /admin displayed navigation before statistics, all
  four routine shortcuts and Advanced Tools closed by default.
* Expanding only the disclosure exposed all eight original operational actions;
  none was activated. Existing Articles workspace opened from the new shortcut.
* Newsletter shortcut selected the existing Newsletter workspace. Verification
  was restricted to its non-sensitive navigation element (selected=true) and the
  hidden routine shortcut. No subscriber row was emitted or saved. A proposed
  full screenshot persistence and whole-page text check were blocked by safety
  review, then replaced by the narrow navigation-only check. The in-memory image
  was not emitted or written; the whole-page command did not execute. No attempt
  was made to bypass the safety restriction.
* Analytics shortcut loaded the existing first-party summary. Direct Manual
  Review opened and focused the existing queue after loading, retaining the
  existing bounded first page and Load 100 more control. No article/review action
  was activated and no duplicate workspace was introduced.
* Actual Mac Safari responsive views at 1440x900, 390x900 and 320x900 retained
  readable routine shortcuts, existing horizontal tab navigation and collapsed
  Advanced Tools. Pre-existing cramped narrow statistic/icon spacing remains a
  qualification, not a new Stage 1 repair. Physical-iPhone acceptance remains
  DEFERRED: Mirroring was checked and required local Touch ID/Mac authentication.
* The public homepage and the University of Chester sensory-classroom-seating
  article were inspected after release. Header, hierarchy, images, related
  stories, signup and commercial presentation showed no observed regression.
  These are representative observations, not an exhaustive new public-site audit.
  The release changes no public-page component, backend route or editorial policy.

Post-release /health at 13:12:25.483Z returned HTTP 200/healthy. The unauthenticated
active-operations request returned HTTP 401 at 13:12:25.924Z, while the authenticated
Safari session remained valid. No authentication or Admin noindex ownership was
changed. Public /api/scheduler-status at 13:12:25.696Z returned HTTP 200,
scheduler_running=true and eight registered jobs: production scheduling remains
operationally ACTIVE, not paused. Next article run: 1 December 18:00 UTC; next
Daily Brief: 2 December 07:30 UTC; four Sunday batches: 6 December 09:00–12:00 UTC.
No scheduler setting or business callback was invoked by this acceptance.

Fourteen actual non-private screenshots were preserved byte-identically under
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-stage1-20261201/live-release-20261201`.
Open index.html for the saved gallery. release-evidence.json SHA-256:
`38ad859217c3d31372e551aedd10afcec638b0a06f11902b1cdec6d8232fbd3e`.
No subscriber/customer details or credential values are in the saved evidence.
The 34 passing tests, successful production build, owner visual approval and Nash/
Helmholtz independent reviews remain accepted; no new test/build or independent
live-agent review is claimed. The primary agent performed this release.

Release and bounded Safari acceptance verdict: PASS with physical-iPhone deferred
and the qualifications above. No Stage 2, unrelated implementation, content edit,
subscriber operation, send, import or maintenance action was performed. Preserve
40/40/20, all accepted public card/image/advertising standards, QA-OPS-001 HIGH OPEN,
the unresolved 22 November batch-3 qualification and unproven historical RSS/OOM
causation. Original b25bc92 unfinished work and protected metadata were preserved;
suspended scheduler worktrees were not accessed.

This local append preserves the entire preceding 346044-byte documentation,
SHA-256 `51f68635ab61e66953f5014064318d5d01fbdc1245dab9227968bc2985ed2514`.
It is uncommitted release documentation only, not a further push or deployment.
Stop after the release report; no Stage 2 or additional operational action follows.

## 1 December 2026 — Admin Stage 2 grouped navigation, bounded offline candidate

The owner separately authorised Stage 2 after accepting Stage 1 Live. This record
supersedes only the preceding instruction not to begin Stage 2; it does not grant
commit, push, deployment or Stage 3 authority. Release worktree remains detached
at `6d59d1de96aa11c8f72255b3c609e9cbb9af0e1b`, parent
`21562d3e5b30f6c0f8579487e9b14939781043b5`. Last verified production is the same
Stage 1 commit. No fresh production operation or deployment was performed here.
Before editing, staging was empty and the sole existing change was the complete
96-line Stage 1 release append in this file. Its entire 352657-byte documentation,
SHA-256 `700b6a762adbd4c72e581dd29a739d1fbcb3548c2985007e78b37fbb54f1bf8f`,
is retained byte-identically as the prefix of this append.

Targeted history reused the completed Admin inventory, rather than repeating the
audit. Actual `8cda9b478748c9865e7e72f524f6490b0d980bd1` changes retained flat
navigation while improving wording/wrapping. The August Safari/editor changes
`2d7ed9f`, `6328cf3`, `a6bfb78` and physical-device checkpoint `cf0ae79` did not
implement these six groups. `50ede47`, `761a7c2` and `f43c4ef` concern publication
intent/responsive review controls, not a failed grouped-navigation prototype.
Engineering history/roadmap in `a6e0f98fc88e2ace7d62729b098602851f62a93e` and
the recovered 26 November consolidated master classify broader navigation as
DEFERRED, not rejected. No equivalent six-area implementation/reversion was found
in the available evidence; absent external/unrecorded history is not invented.

Runtime scope is only `frontend/src/components/AdminDashboard.jsx`:

* Six management areas use the existing activeTab authority: Overview, Editorial,
  Newsletter, Commercial, Analytics and Advanced Tools. Responsive navigation
  wraps into two columns on narrow screens, three from sm and six from xl, with
  clear current-area and current-workspace indicators. No second navigation-state
  authority, dependency or route infrastructure was introduced.
* Overview retains all four Stage 1 routine shortcuts, statistics and category
  counts. Statistics no longer precede the other management workspaces.
* Editorial contains Published articles, the original Add Article control,
  Manual Review and Archive. Manual Review/Archive reuse the existing loader,
  handoff/focus safeguards and shared workspace with explicit presentation keys;
  they are not duplicated or conflated. Add Article remains available throughout
  Editorial. The redundant Facebook signpost/tab is consolidated into Editorial
  guidance. The existing mongo_id-gated article Social Publishing launcher and
  shared preparation dialog remain intact; no automatic social publication.
* Newsletter contains existing Subscribers, Email analytics, and Campaigns and
  tests. Existing test-send, manual campaign and Breaking Alert controls remain
  unchanged. Email analytics retains its existing explicit Refresh request.
  Three existing legacy broadcast cards move intact to Advanced legacy tools.
* Commercial provides access to existing advertising enquiries/placements,
  affiliate products and jobs. Its landing is presentation-only. Advertising
  retains its two existing reads, affiliates its conditional existing read, jobs
  the existing preloaded data. Payment/approval logic and customer records do not
  change. Analytics retains Today, This week and This month with its existing
  summary effect/requests.
* Advanced Tools contains the original collapsed operational disclosure, News
  Import/RSS and legacy email operations. Seven operational Quick Actions remain
  in that disclosure; the original eighth, Add Article, is under Editorial.
  Every original handler, confirmation, disabled/loading guard and operational
  endpoint is preserved. Existing Bulk Archive controls remain in their shared
  review/archive workspace; this is not a claim to hide every mutation globally.

Context navigation wrappers remain mounted but use native hidden with no
display-overriding flex/grid class on the hidden element; layout classes are on
their children. Legacy component tests can programmatically click those hidden
controls, so those tests alone are not browser reachability evidence. The added
group-navigation controls traverse the actual parent areas and assert visibility,
selection, loader behaviour and GET-only navigation. No eager loader was added.
The pre-existing article search/page effect may still make its legitimate read;
"navigation creates no additional requests" does not mean every workspace reads
zero data. Existing acquisition data is present in the analytics backend payload,
but no dedicated acquisition-report UI exists in this Admin baseline. This task
does not invent such a report or add a request to obtain it.

Exact six-file local scope, including the pre-existing documentation append:

* frontend/src/components/AdminDashboard.jsx
* frontend/src/components/AdminDashboardPresentation.test.jsx
* frontend/src/components/AdminDashboardFacebookContainment.test.jsx
* frontend/src/services/adminDashboardPolish.test.js
* frontend/src/services/adminSubscriberLifecycle.test.js
* docs/PROJECT_STATE.md

Existing substantive assertions were retained. Obsolete flat-tab/source-copy
expectations were updated, the subscriber source-slice terminator now uses the
stable Digest section marker with explicit valid-bound checks, and focused
navigation assertions were added. The article-row, backend, public-page, SEO,
advertising, image and subscriber implementations were not changed.

Direct verification, two bounded invocations from the release worktree:

1. `env CI=true npm --prefix frontend test -- --watchAll=false --runInBand
   --runTestsByPath src/components/AdminDashboardPresentation.test.jsx
   src/components/AdminDashboardFacebookContainment.test.jsx
   src/services/adminDashboardPolish.test.js
   src/services/adminSubscriberLifecycle.test.js` — 34 passed, four suites,
   zero failures (2.651s). This selection is not the earlier Stage 1 selection.
2. The same command with these nine paths — 55 passed, nine suites, zero failures
   (5.643s): AdminDashboardManualReviewPagination.test.jsx,
   AdminDashboardManualReviewIntent.test.jsx, AdminDashboardManualReviewDate.test.jsx,
   AdminDashboardManualReviewResponsive.test.jsx, AdminDashboardAIReviewRefresh.test.jsx,
   AdminDashboardSubscriberRefresh.red.test.jsx, AdminDashboardAnalytics.test.jsx,
   AdminDashboardMobileSafari.test.jsx, AdminDashboardArticlesResponsive.test.jsx
   (all under frontend/src/components; test arguments relative to frontend).
   The analytics 503 negative-control console message is expected fixture output,
   not an observed production failure. No operational callback was invoked.

Total: 89 unique tests, 13 suites, zero failures. Production frontend build:
`env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk
BUILD_PATH=/private/tmp/ct-admin-stage2-20261201/build npm --prefix frontend run build`
compiled successfully, exit 0. Existing Node fs.F_OK deprecation and stale
Browserslist notice remain; nothing was installed to silence them. Output includes
main.10c1abc0.js, Admin 744.3a2f630b.chunk.js and main.326076a6.css. Source-map
content exactly matches the reviewed Admin source. Against the saved Stage 1
build, the only changed mapped sources are AdminDashboard.jsx and Webpack's
generated JavaScript chunk-filename runtime; public application sources are intact.

Selective independent agents actually used:

* Helmholtz: read-only historical reconciliation and, separately, direct inspection
  of ten actual saved Safari PNGs. Historical review found deferral, not an earlier
  equivalent failure. Visual verdict PASS: clear six-area selection, readable
  320px wrapping, retained controls and contained review/commercial presentation.
  Blank images/zero counts are fixture limitations. Static PNGs do not prove focus,
  measured touch/accessibility certification, backend or physical-device behaviour.
* Nash: read-only functional-preservation PASS against 6d59d1d. All 60 existing
  fetch expressions, three effects and 163 existing non-render statements are
  preserved except the approved Archive/Manual Review presentation-key assignment.
  Eight original shortcuts remain unique, all eight email cards survive across
  their new workspaces, and existing operational guards/dialogs remain unchanged.
  Primary AST comparison also found all 15 inspected operational control bindings
  unchanged. Review comments about hidden-layout classes, Add Article reachability
  and the obsolete test slice were resolved before verification; no unresolved
  reviewer disagreement remains. Neither reviewer edited or reran tests/builds.

Actual Mac Safari before/after inspection used identical inert fixtures at
1440x900, 390x900 and 320x900 CSS viewports. Six primary labels fit without observed
clipping; workspace labels wrap and selected areas are clear. Overview, Editorial,
Newsletter, Email analytics, Campaigns, Commercial/advertising, Analytics, Import,
Legacy, Advanced collapsed/expanded and direct Manual Review were inspected.
Light and dark candidate controls retain the established appearance. No mutation,
send, import, maintenance, publication, subscription or customer action was used.
The loopback fixture server permits only GET/HEAD and never forwards to production;
its final saved audit has 33 API GETs and zero mutation attempts. Subscriber and
customer populations are empty fixtures; one explicitly synthetic Manual Review
item and three previously recorded public articles are not real private data.

Durable review folder:
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-stage2-20261201`
contains 31 byte-identical original PNGs, seven mechanically cropped/resized
before/after or disclosure-state comparison sheets, index.html and a SHA-256
evidence-manifest.json. These are actual Safari pixels, not generated mock-ups.
The complete original screenshots and identical crop coordinates are retained.
Responsive Safari is not physical-iPhone acceptance; physical-device and owner
visual acceptance remain outstanding. These fixtures do not establish real-data
capacity, backend integration acceptance or a new production checkpoint.

Local implementation verdict: PASS, pending owner visual approval. No commit,
push, deployment, Stage 3 work, production access or unrelated repair occurred.
Original b25bc92 status/index/config identities are preserved; suspended scheduler
worktrees were not accessed. Maintain 40/40/20, all accepted public image-to-text
alignment, controlled crops/natural-height minimum/complete portraits, commercial
placements and prices, authentication/noindex and OpenAI Admin-only draft/review.
Production scheduler remains operationally ACTIVE as last verified, not freshly
rechecked or changed here. QA-OPS-001 remains HIGH OPEN; preserve the unresolved
22 November batch-3 qualification and unproven historical RSS/OOM causation.
Single next action: owner visual review of the saved Stage 2 comparisons. No
commit or release authority follows from this checkpoint.

## 1 December 2026 — Admin Stage 2 owner acceptance, local commit and production release

Owner visual approval supersedes the pending-approval status above. The exact
six-file candidate was separately authorised for local commit and then release.
Commit `21c9a93bc11143c554ec573215f243001681da30`, sole parent
`6d59d1de96aa11c8f72255b3c609e9cbb9af0e1b`, is "Organise Admin navigation into
six management areas". It contains only AdminDashboard.jsx, its Presentation and
FacebookContainment tests, adminDashboardPolish.test.js,
adminSubscriberLifecycle.test.js and this documentation. All six approved working
and committed-blob SHA-256 values matched evidence-manifest.json, whose SHA-256 is
`8cdbf965daa3a853438274c86dc13c416bcb7ecb0ba2e2addd28b38e36cc5184`.
The local worktree/staging were clean after commit and before push. The accepted
89 tests/13 suites, successful production build, owner visual acceptance and Nash/
Helmholtz independent reviews were reused, not repeated. The primary agent alone
performed this release; no new independent live review is claimed.

Fresh GitHub full-scrape-prod matched the expected 6d59d1d parent. Authenticated
Render showed that exact parent Live on dep-dc7c91tg1s2s73beqiog, Auto-Deploy
On Commit and no conflicting deployment. The existing authenticated read-only
activity report at 2026-12-01T21:39:32.521716+00:00 returned HTTP 200, known/ok,
active_operations_v1 and zero for all eight tracked operation kinds. Coverage is
process-local, all_instances_covered=false: this is point-in-time evidence, not a
distributed exclusion lock or a promise that later work cannot start. Scheduler
status returned running=true and eight jobs; the next scheduled operation was
2 December 06:00 UTC, with Daily Brief at 07:30 UTC. No imminent scheduled job or
active newsletter/article-generation operation was observed in the release window.

The final Git gate passed at 2026-12-01T21:40:55.057Z. One normal fast-forward push
advanced full-scrape-prod to exact commit 21c9a93. GitHub readback matched after
push and after acceptance. Render Auto-Deploy `dep-dc7jtqoae00c739laau0`, triggered
1 December 2026 at 21:40:59 GMT+0, completed in 2m 36s. Authenticated deployment
detail explicitly showed Deploy succeeded|Live with full approved commit
`21c9a93bc11143c554ec573215f243001681da30`. Final refreshed Render queue evidence
at 22:11 UTC retained this exact revision Live, with no conflicting deployment
state observed. No force-push, manual/duplicate deployment, restart, rollback,
configuration change or additional implementation occurred.

Qualified live Safari acceptance:

* All six areas selected correctly: Overview, Editorial, Newsletter, Commercial,
  Analytics and Advanced Tools. Existing contextual workspaces remained reachable.
  Stage 1 Articles, Manual Review, Newsletter management and Analytics shortcuts
  remain on Overview. Add Article is prominent under Editorial; its mutation/
  publication flow was not activated. Manual Review opened and focused the actual
  existing #admin-manual-review region. Earlier diagnostic checks targeted the
  wrong heading/aria-label; source-backed ID verification resolved that inspection
  error without an implementation change.
* Fifty article-based Social Publishing buttons were present in the existing
  bounded published-article list. No graphic-generation/publication action was
  activated. Subscribers, Email analytics, Campaigns and tests, advertising,
  affiliates and jobs were reached without emitting private rows. Analytics
  retained Today, This week and This month controls. Reports' business correctness
  was not re-audited and no test send or Refresh-heavy exercise was performed.
* Advanced Tools was closed by default. Expanding only its disclosure exposed
  Run Hybrid Import, Send Daily Brief, Post to Twitter, Remove Duplicates,
  Archive Legacy Content, Remove Product Articles and Run RSS Sync. None was
  activated. News Import/RSS and legacy email workspaces remained reachable.
* Native Safari navigation and bounded page-console reads/navigation were used
  when Safari's accessibility subtree was incomplete. A proposed broad console
  read was blocked, then replaced with narrowly whitelisted aggregate output; no
  console-history, credential, subscriber or customer disclosure is claimed or
  permitted. A transient paste conflict was checked against the exact pending
  read-only command before execution. Inspector input/selector issues were not
  website defects. Temporary fetch observation recorded 15 intended Admin GETs,
  all HTTP 200, zero non-GETs and zero failed requests. Repeated Manual Review
  selections intentionally invoke its same existing three reads. This bounded
  observation is not a claim to monitor every background request or prove all
  backend behaviour. No operational/mutation control was used. The observer and
  navigation helpers were removed and original window.fetch restored afterwards.
* Actual desktop Safari at the 1440px responsive setting and narrow 390px/320px
  settings retained readable areas, active indicators and Stage 1 shortcuts.
  Add Article/Manual Review wrapped within the narrow Editorial view. The 320px
  setting reported inner/root width 319/319 and all six navigation buttons fully
  contained; no visible horizontal overflow was observed. Live captures are light
  appearance; previously accepted staged light/dark evidence remains preserved.
  These are Mac Safari responsive views, NOT physical-iPhone acceptance.
* Representative public homepage and University of Chester sensory-classroom-
  seating article views retained header/typography, hero/related presentation,
  signup, existing commercial positions and public hierarchy. All four observed
  Top Stories were dated 1 December or 30 November. Hero/strict newest-first Latest
  and seven-day Top Stories code are untouched by this Admin-only runtime delta.
  Article More Stories remained present; a saved lower-article screenshot shows
  article body/Further reading rather than a new exhaustive More Stories visual
  acceptance. No image-layout development, advert click, merchant click, enquiry,
  payment or subscription submission occurred. Public controls are representative
  observations, not an exhaustive fresh audit of the unchanged public application.

Post-release health at 2026-12-01T21:59:31.286Z was HTTP 200/healthy. Public scheduler
status was HTTP 200, running=true, eight jobs, next operation 2 December 06:00 UTC.
Production scheduling remains operationally ACTIVE, not paused. Its configuration
and callbacks were not changed. Physical-iPhone acceptance remains DEFERRED, not
substituted with responsive Mac evidence.

Nine actual non-private Safari screenshots and sanitised acceptance/Render records are
preserved byte-identically with SHA-256 verification in
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-stage2-20261201/live-release-20261201`.
Open index.html for the live gallery and release-evidence.json for the manifest.
The original 31 staged screenshots, seven comparisons, approved manifest and saved
build remain intact. No subscriber/customer screenshot or credential was saved.

Release and bounded Safari acceptance: PASS with the qualifications above and
physical-iPhone acceptance deferred. No Stage 3 or further development is implied.
Preserve 40/40/20, authentication/noindex, OpenAI Admin-only draft/review, all public
image alignment/cropping/portrait safeguards, Top Stories freshness, Latest order
and existing advertising positions/prices. QA-OPS-001 remains HIGH OPEN; preserve
the unresolved 22 November batch-3 qualification and unproven historical RSS/OOM
causation. Original b25bc92 work/status/index/config are unchanged; suspended
scheduler worktrees were not accessed.

This local append preserves the entire preceding 363863-byte documentation,
SHA-256 `29abddba7e5486e14445c8394be0f74b221722a86c87bc95cc23e21b5c68d8af`.
It is uncommitted release documentation only, not another commit/push/deployment.
Stop after reporting; no Stage 3 or additional operational action is authorised.

## 1 December 2026 — Admin Stage 3 published-row presentation candidate

The owner separately authorised bounded Stage 3, superseding only the preceding
restriction on starting that stage. No commit, push or deployment is authorised.
The release worktree remains detached at
`21c9a93bc11143c554ec573215f243001681da30`. Fresh GitHub full-scrape-prod and
authenticated Render Live both matched this exact Stage 2 revision before editing;
Render retained dep-dc7jtqoae00c739laau0. Only the existing 114-line Stage 2 release
documentation append was uncommitted; staging was empty. The complete pre-task
371985-byte documentation, SHA-256
`01561c6cb317ef495e71c7d576f0fa5aefafd0da938d44d75e761e00390b39ad`,
was privately backed up and remains byte-identical as this append's prefix.

History reused the accepted Admin inventory and targeted actual changes, not a
new full audit. f43c4efcc95f3d408767080b915375729a2f35d0 established the published
row's bounded mobile image/metadata, wrapping, three-column action region, 44px
mobile controls and sm desktop restoration; those safeguards remain. 8cda9b4 was
wording/wrapping, not a failed row-menu implementation. 761a7c2/50ede47 concern
separate Manual Review responsiveness/publication intent. 3bc2a1f introduced the
shared Social Publishing launcher; cc57727 preserved canonical Mongo identity.
35dbcc9's saved-risk-review/search/pagination/no-subscriber-refresh correction is
completed and retained. No equivalent rejected/reverted published-row menu was
found in this targeted evidence. Stages 1/2 deferred row menus by scope; they did
not establish an earlier failed implementation. Missing external history is not
invented.

Runtime change is confined to AdminDashboard.jsx:

* Published rows now show prominent labelled Edit, existing labelled Social and
  labelled More. Social remains gated solely by the existing article.mongo_id
  condition and receives the same full article object/canonical test ID. Legacy
  rows without that identity retain Edit and More, not a fabricated Social path.
* More reuses the already installed shared Radix dropdown/portal. It is non-modal,
  end-aligned, collision-protected and viewport-width bounded, with scrollable
  available height and explicit 44px minimum menu items. Existing row overflow
  containment remains, while the existing portal prevents menu clipping. Labels
  and separators distinguish Editorial check, Changes public visibility and
  Archive; distinction does not rely on colour alone.
* Check with ChatGPT retains handleAIReviewArticle(article._id || article.id),
  Force retains handleForceLiveArticle(article.id), Manual Review retains
  article.mongo_id || article._id || article.id after its warning confirmation,
  and Archive retains handleDeleteArticle(article.id) after its destructive
  confirmation. All existing loading keys/spinners, disabled expressions,
  confirmation copy, endpoints and refresh behaviour remain. Exactly one
  onSelect path invokes each existing action; opening/dismissing More performs
  no request. Edit still opens the shared editor with origin 'articles'.
* A new focused test exposed cancelled confirmation focus returning to body.
  Simply focusing More before opening the trigger-less existing Dialog did not
  resolve its Radix close-autofocus path. The final minimal UI handoff captures
  the originating More element only for these two published-row confirmations.
  The existing confirmation Dialog consumes/clears that ref on close, restoring
  it only while connected. Other confirmation origins retain Radix defaults.
  The existing business callbacks and confirmation requirements are unchanged.
  No shared dialog wrapper, Manual Review row or Archive row was redesigned.
* All existing fetch expressions, effects and existing non-render business
  statements remain unchanged. Search, filters, selection, pagination, article
  editor, publication safeguards, Stage 1/2 navigation and backend/public source
  remain intact. No dependency, framework, endpoint or schema was added.

Exact local scope:

* frontend/src/components/AdminDashboard.jsx
* frontend/src/components/AdminDashboardArticlesResponsive.test.jsx
* frontend/src/components/AdminDashboardAIReviewRefresh.test.jsx
* frontend/src/components/AdminDashboardSubscriberRefresh.red.test.jsx
* docs/PROJECT_STATE.md

Existing request/result/search/pagination/subscriber assertions were retained.
The two saved-review test entry helpers now open the correct row's More and query
the portalled item, rather than assuming a direct button. The responsive module
retains metadata/containment controls and adds keyboard opening/arrows/Home/End,
Escape/focus return, outside/workspace dismissal, Edit/Social identity, missing-
Mongo Social gating, single existing action invocation, confirmation cancel/
approval and all four pending disabled/spinner controls. All unit data and request
responses are inert mocks; no real mutation or external service is involved.

Recorded verification:

* Initial expanded focused selection: 27 passed, two failed (both confirmation
  cancellation return-focus assertions). A focused follow-up with the insufficient
  pre-dialog focus attempt retained those same two failures. After the scoped
  close-autofocus handoff, all 13 then-current responsive tests passed. Assertions
  were not weakened. Three further parameterised pending-action controls were
  included in the final selection. An earlier short launch's completion output
  was not retained and is not used as acceptance evidence.
* Final `env CI=true npm --prefix frontend test -- --watchAll=false --runInBand
  --runTestsByPath` selection: 91 passed, 11 suites, zero failures, 10.611s.
  Component modules: AdminDashboardArticlesResponsive,
  AdminDashboardAIReviewRefresh, AdminDashboardSubscriberRefresh.red,
  AdminDashboardFacebookContainment, AdminDashboardMobileSafari,
  AdminDashboardManualReviewIntent, AdminDashboardManualReviewDate,
  AdminDashboardManualReviewResponsive, AdminDashboardManualReviewPagination and
  AdminDashboardPresentation (all .test.jsx under src/components), plus
  src/services/adminDashboardPolish.test.js. This is the authoritative Stage 3
  result, not a rerun of unrelated public-site or backend suites.
* `env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk
  BUILD_PATH=/private/tmp/ct-admin-stage3-20261201/build npm --prefix frontend run build`
  compiled successfully, exit 0. main.72be8ec4.js, Admin
  342.760791d9.chunk.js and main.bee56700.css. Existing fs.F_OK deprecation and
  stale Browserslist notices remain; nothing was installed to silence them.
  Source-map content matches the reviewed source. Existing mapped source changes
  are only AdminDashboard and generated chunk-filename runtime; newly mapped
  sources are the unchanged existing dropdown wrapper/installed Radix menu
  dependencies and their existing icon. No existing public source was changed.

Independent agents actually used:

* Nash: read-only targeted history and functional-preservation PASS. Original
  handlers/identity/confirmations and 164 existing non-render statements, fetch
  expressions and effects are preserved outside the declared UI handoff. Manual
  Review/Archive row controls remain byte-identical. Reviewed Admin SHA-256:
  `3a796d8cc04292827e056e0a56e4d6a63c8485a723401638b7bed0be09db8b4e`.
* Helmholtz: read-only accessibility infrastructure review and direct inspection
  of eleven actual saved Safari JPGs; visual PASS, no new blocker. Labels fit,
  originating Edit/Social/More remain visible, menus stay within the shown
  viewports, light/dark grouping/contrast is readable, and confirmation copy/
  Cancel controls are unobscured. Popup overlap of later rows is normal, not a
  clipping defect. Keyboard interaction results are primary-agent observations,
  not separately executed by this reviewer. Neither reviewer edited or ran tests,
  builds, production/browser operations or scheduler work. No unresolved reviewer
  disagreement remains. Optional preventScroll was not added absent a defect.

Actual Mac Safari comparison used identical three previously recorded public
article fixtures with explicitly synthetic Mongo identities to expose the same
Social launcher before/after. Subscriber/customer fixtures are empty; blank
photographs are a fixture limitation, not a new image defect. Seventeen original
screenshots cover before/after at 320px, 390px and 1440px responsive settings in
light/dark, plus open menus and both confirmations. Native Safari Return opened
More, ArrowDown changed focus, Escape closed it and restored More. At 390px dark,
both existing confirmation dialogs were opened and CANCELLED; each returned
focus to the originating More. No confirmation, saved review, Force, import,
publication, email-send or maintenance operation was approved during visual work.
The reused loopback preview forbids non-GET requests and never forwards to
production. Screenshots are actual browser pixels, not mock-ups.

Durable review folder:
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-stage3-20261201`.
It contains byte-identical originals, six matching before/after comparison sheets,
index.html and the source/test/screenshot SHA-256 manifest. Owner visual approval
remains PENDING. These are Safari responsive views, not physical-iPhone, measured
contrast/touch certification or screen-reader acceptance. Radix's existing menu
uses arrows/typeahead/Escape and prevents Tab within the menu; this was not
replaced with a custom keyboard system.

Baseline qualification retained: ChatGPT/Manual Review loading comparisons use
article.id while their handlers may receive _id/mongo_id. That pre-existing
cross-identity loading-key mismatch is not silently repaired by this presentation
change. Valid equal-identity pending controls are covered; a general identity/
accounting policy change is not authorised.

Local implementation verdict: PASS pending owner visual approval. The complete
pre-task documentation prefix, original b25bc92 unfinished-work/status/index/config
and accepted Stage 2 evidence/build are preserved; staging remains empty. No
commit, push, deployment, backend/data/configuration change or suspended scheduler
worktree access occurred. Public image alignment, controlled crops/natural-height
minimum/complete portraits, paired/mobile cards, Top Stories seven-day maximum,
strict newest-first Latest, advertising positions, authentication/noindex and
OpenAI Admin-only draft/review remain unchanged. Maintain 40/40/20.
Scheduler remains operationally ACTIVE as last verified; QA-OPS-001 HIGH OPEN,
22 November batch-3 qualification and unproven historical RSS/OOM causation remain.
Single next action: owner visual approval of the saved Stage 3 comparisons.

## 1 December 2026 — Admin Stage 3 owner acceptance and bounded production release

The owner confirmed visual approval, then separately authorised the exact five-file
local commit and production release. Those approvals supersede the historical
pending-approval statements above without rewriting them. Commit
`1637f8f68861e066874f967a11163f197ceb04cf`, sole parent
`21c9a93bc11143c554ec573215f243001681da30`, is "Simplify Admin article actions with
Edit Social and More controls". Only AdminDashboard.jsx, ArticlesResponsive,
AIReviewRefresh and SubscriberRefresh.red tests, and this documentation were
committed. All five working and committed-blob SHA-256 values matched the accepted
manifest, SHA-256 `65b9182626071bcf8a56a6c45ffb258fd27bf007d73edd782fdef21ada6985f4`.
The accepted 91-pass/11-suite result, successful production build, owner visual
approval and Nash/Helmholtz reviews were reused, not repeated. No new independent
live review is claimed.

Fresh GitHub full-scrape-prod matched the expected 21c9a93 parent. Authenticated
Render confirmed that parent Live on dep-dc7jtqoae00c739laau0, Auto-Deploy On Commit,
and no conflicting deployment. The final authenticated read-only activity gate at
2026-12-01T23:17:27.468332+00:00 returned HTTP 200, known/ok,
active_operations_v1, with all eight operation counts zero. Scope is process_local
and all_instances_covered=false: this is point-in-time observed evidence, not a
distributed exclusion lock. Scheduler status was running=true with eight jobs;
the next scheduled operation was 2 December 06:00 UTC. An initial diagnostic used
an incorrect local-storage token key and returned 401; using the existing Admin
TOKEN_KEY returned 200. No credential, permission or authentication setting changed.

The final local Git gate passed at 2026-12-01T23:17:54.457Z: exact approved HEAD,
one commit ahead, five approved files, clean worktree and empty staging. A final
remote-parent check immediately preceded one normal fast-forward push. GitHub
readback matched 1637f8f after push and after live acceptance. Render Auto-Deploy
`dep-dc7lbcrtqb8s73f6ok60`, triggered 1 December 2026 at 23:18:11 GMT+0, explicitly
confirmed Deploy succeeded|Live with full commit
`1637f8f68861e066874f967a11163f197ceb04cf`; duration 2m 34s. The refreshed service
deployment list retained this revision Live with no conflicting deployment state.
No force-push, manual/duplicate deployment, restart, rollback or configuration
change occurred.

Qualified live Safari acceptance:

* Published article rows show labelled Edit / Social / More. The expanded menu at
  1440px, 390px and 320px is contained and readable, with all four existing actions
  and their Editorial check / Changes public visibility / Archive grouping.
* Return opened the focused More control; ArrowDown moved focus to the next item;
  Escape closed the menu and restored the visible focus ring to More. No menu
  item was activated. Live Edit/Social/More accessible labels all identified the
  same originating Hooton article. Business mutations were not tested live.
* Overview routine shortcuts and all six Stage 2 area labels remain present.
  Articles navigation works; Manual Review and the existing Archive content
  remain reachable with their original row controls. None of their mutation,
  draft-generation, publication, archive or maintenance controls was activated.
* The refreshed public homepage and University of Chester article retained their
  existing branding, editorial presentation, related stories and advertising
  presentation. These are bounded spot checks, not an exhaustive fresh public-site
  audit. No public source, ordering, image or advertising implementation changed.
* Safari's live responsive accessibility tree omitted page descendants, so native
  screenshot-guided input was used for the visible controls. Inspector read-only
  DOM labels corroborated originating article identity. No source or styling was
  altered for acceptance. Responsive Mac views are not physical-iPhone acceptance;
  physical-iPhone, screen-reader and touch acceptance remain deferred/unclaimed.

At 2026-12-01T23:26:29.585413+00:00 the post-release activity report was HTTP 200,
known/ok, process-local with all eight counts zero. Scheduler readback was HTTP
200, running=true, eight jobs and next run 2 December 06:00 UTC. Production
scheduling remains operationally ACTIVE, not paused; no scheduler setting changed.

Final committed hashes, all 17 original screenshots and six comparison sheets
remain unchanged. Original b25bc92 HEAD, unfinished-work status, index and config
are preserved. Suspended scheduler worktrees were not accessed. No additional
implementation, tests, builds, subscriber/customer inspection or Stage 4 work was
performed. Preserve the existing identity/loading-key qualification, public image
alignment and photographic safeguards, Top Stories seven-day maximum, strict
newest-first Latest, advertising positions/prices, Admin authentication/noindex,
OpenAI Admin-only draft/review and 40/40/20. QA-OPS-001 remains HIGH OPEN; preserve
the unresolved 22 November batch-3 qualification and unproven historical RSS/OOM
causation.

Release verdict: PASS with the bounded Safari/physical-device qualifications above.
This local release-documentation append preserves the entire preceding
382768-byte file, SHA-256
`56bf1faabf96536f99fa6fd3a98e4e3fd8b6d7a5ca2d673ffe083458f68b7f1e`.
It is uncommitted and does not authorise another commit, push or deployment.
Stop after reporting; await owner direction. No Stage 4 work is authorised.

## 1 December 2026 — Owner accepts Admin Stages 1–3 and closes development

The owner accepts the Admin Stage 3 production release at exact commit
`1637f8f68861e066874f967a11163f197ceb04cf`. Admin Stages 1–3 are CLOSED and accepted;
preserve their existing functionality, six-area grouped navigation, routine
shortcuts, collapsed Advanced Tools and published-row Edit / Social / More controls.
Retain the existing release checkpoint, acceptance records and saved visual evidence.

Physical-iPhone acceptance remains OUTSTANDING. Responsive Mac Safari evidence
must not be represented as physical-device acceptance. The recorded acceptance
qualifications remain in force.

Admin Stages 4–6 are DEFERRED until normal usage demonstrates a genuine management
requirement and the owner separately authorises further work. No further
implementation, tests, builds or investigations follow from this checkpoint.
Return to commercial performance observation using existing functionality.
Direct advertiser outreach remains deferred while readership grows; Facebook
content remains managed in the separate project. Next business review:
4 December 2026, including the existing Google indexing trial's stored status and
Safestore affiliate performance. Do not repeat the indexing request.

Binding preservation: 40% Cheshire local / 40% business and finance / 20% AI and
technology; seven-day Top Stories maximum publication age; existing Hero selection;
strict newest-first Latest ordering and deduplication; accepted desktop/mobile
image-to-text alignment, controlled landscape cropping, conditional natural-height
minimum, complete portrait protection and documented horizontal-cropping limitation;
existing advertising placements and final £15 / £29 / £59 per-30-day prices;
editorial independence, authentication/noindex, OpenAI Admin-only draft/review,
publication, consent, accounting, payment and operational safeguards.

Scheduler remains operationally ACTIVE, as last verified; this is not a new
operational inspection or authorisation to change its configuration. QA-OPS-001
remains HIGH OPEN. Preserve the unresolved 22 November batch-3 qualification and
unproven historical RSS/OOM causation. Suspended scheduler worktrees remain untouched.

This is an append-only local documentation checkpoint, preserving all preceding
bytes. No commit, push, documentation-only deployment or further operational action
is authorised. Stop development and await the 4 December business review or a
separately authorised evidenced requirement.

## 2 December 2026 — bounded Admin article-category selector correction (local candidate)

Owner-authorised scope: correct the shared article editor only, reusing the accepted
taxonomy review. No repeat taxonomy investigation, migration or public-label change.
Release worktree: `/Users/iuliandumitrascu/Downloads/CheshireToday-Release-Worktrees/advertising-7e9f7ca`.
Detached HEAD and freshly verified remote production branch remain
`1637f8f68861e066874f967a11163f197ceb04cf`. Authenticated Safari showed Render
deployment `dep-dc7lbcrtqb8s73f6ok60` succeeded/Live on that exact commit.
Staging was empty. Existing uncommitted documentation was preserved, not replaced:
pre-change prefix 390,893 bytes, SHA-256
`8dab14ad7d78b8e1436c1d8125209e30e409ed1e0eebcdf2052f2c28dc807132`.

Implementation is confined to `frontend/src/components/AdminDashboard.jsx`:

* Article choices are separate from the unchanged affiliate-product choices.
* Preferred display/stored mappings: Local / `Local News`, UK / `UK News`,
  Business / `Business`, Finance / `Finance`, AI & Tech / `Tech`.
* Sports, Health and Education remain selectable under clearly labelled legacy
  editorial categories; their stored values are unchanged.
* Ordinary editing preserves the exact existing category without a Local News
  fallback. Aliases and unexpected non-empty historical strings have a visible
  current-stored-value option; quoted value text also exposes whitespace/empty
  strings. React text rendering is retained, not raw HTML insertion.
* An unrelated field edit does not normalise or recategorise the article.
  Empty string remains empty. Null/missing categories are visibly distinguished
  without silently replacing them: null remains null and undefined is omitted in
  JSON. The existing required-string backend contract is not changed. Rejection
  of these malformed cases is modelled in inert tests, not claimed as a live save.
* Add Article, ordinary Edit, Manual Review and supported Archive editing continue
  to share this editor. Existing handlers, selected IDs, endpoints, payload logic,
  confirmation, loading and publication safeguards remain unchanged.
* OpenAI draft prefilling retains exactly
  `draft.category || article.category || 'Local News'`; preparing a draft does not
  save or publish it. Admin-only draft/review authority remains binding.
* Article-local wrapping keeps historical category text usable on narrow screens;
  the shared Select component and affiliate selector are untouched.

Added `frontend/src/components/AdminDashboardArticleCategories.test.jsx`:
39 inert-fixture cases cover all five create mappings, Finance editing, exact
historical values, legacy options, malformed missing values, Manual Review intent
confirmation, supported Archive editing, existing OpenAI draft priority and the
exact original affiliate option list. A pre-correction focused run reproduced the
real Finance defect (expected Finance, received blank); after correction it passed.

Consolidated directly relevant verification (exit 0):

```text
env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath
  src/components/AdminDashboardArticleCategories.test.jsx
  src/components/AdminDashboardManualReviewIntent.test.jsx
  src/components/AdminDashboardMobileSafari.test.jsx
  src/components/AdminDashboardAIReviewRefresh.test.jsx
  src/components/AdminDashboardArticlesResponsive.test.jsx
  src/components/AdminDashboardPresentation.test.jsx
Result: 6 suites passed; 105 tests passed; zero failures; 12.426 seconds.
```

The initial new-module pass emitted act warnings from test focus outside act;
moving that fixture focus into act resolved them. The consolidated test log has no
console warnings/errors. No existing tests or assertions were weakened or changed.

Production build (exit 0, compiled successfully):

```text
env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk
  BUILD_PATH=/private/tmp/ct-admin-article-categories-20261202/build
  npm --prefix frontend run build
```

Existing build notices: Node DEP0176 fs.F_OK deprecation and outdated Browserslist
data. No dependency changes or browser-data updates were performed.

Actual Mac Safari inspection used the saved Stage 3 baseline and candidate build
through the existing inert loopback preview harness. Desktop 1195px before/after
Finance/options, 1440px Add Article/AI & Tech and Finance, 390px Finance/options in
light appearance, and 320px historical Tax/options in dark appearance were inspected.
The corrected choices and helper text remained readable and contained. No real
article, subscriber, customer or OpenAI operation was invoked. Preview audit:
fixture-only, no production forwarding, GET-only reads and zero attempted mutations.
These are Mac Safari responsive observations, not physical-iPhone acceptance.
Actual screenshots and evidence are preserved in
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-article-categories-20261202`.
Owner visual approval and any physical-device acceptance remain outstanding.

Independent read-only reviewer Plato inspected the implementation and new test
assertions and returned PASS with no blocking concern. It did not rerun tests or
builds, operate the browser, change files or independently validate live backend
mutation behaviour. Source review confirmed the existing required-string category
model. The primary agent remains responsible for executed verification and evidence.

Reviewed implementation SHA-256:
`98af7a05f4149fddfe510019a3d478f0c84f44ae7df9b81008b18ec91f210b23`.
New regression SHA-256:
`c98759184176df38850740cb47698a46a4a89ac23ae94d1328a24001b85b7b5b`.

Deferred separate concern, not corrected here: source-level category escaping gap
in alternate `/api/seo/article/{id}` renderer metadata/body. Main public renderer
already escapes categories. No exploit or live security mutation was tested; a
separate bounded security assessment requires owner authorisation.

All three accepted Admin stages, filters, backend validation/import behaviour,
stored records, public taxonomy/routes/canonicals/sitemap, newsletter/analytics
semantics, Hero selection, seven-day Top Stories, strict newest-first Latest,
image alignment, advertising placements and 40/40/20 remain outside this delta.
No production data writes, commits, pushes or deployments. Scheduler remains
operationally ACTIVE as last verified, not newly inspected or reconfigured here.
QA-OPS-001 remains HIGH OPEN. Preserve the unresolved 22 November batch-3 qualification,
unproven historical RSS/OOM causation, original unfinished work and protected metadata.
Suspended scheduler worktrees remain untouched. Local implementation acceptance is
PASS, bounded by the stated inert-fixture and device limitations. Await owner review;
no release or further taxonomy work is authorised by this checkpoint.

### 2 December 2026 — Admin article-category correction released and verified

This append supersedes the preceding pending owner-approval/release status only;
all historical documentation and qualifications remain preserved. The owner gave
visual approval, authorised the three-file local commit, and separately authorised
this bounded release. No header implementation has begun.

Approved and now Live commit: `4c875d9983230894d531839f768937d4209c50fa`.
Parent: `1637f8f68861e066874f967a11163f197ceb04cf`.
Only committed files: `frontend/src/components/AdminDashboard.jsx`,
`frontend/src/components/AdminDashboardArticleCategories.test.jsx`, and this file.
Before release the detached worktree was clean, staging empty, and all three
approved hashes matched, including documentation SHA-256
`8a83653f52646ff0bc44457d290fba36ca8ab5626161ea6542e7890009a3a8b5`
(397,749 bytes). The implementation and regression hashes remain those recorded
above. Existing 105 passing tests, successful production build, inert-fixture
coverage, owner visual approval and independent source review were reused;
no tests or local build were repeated.

Pre-release verification found `full-scrape-prod` at the exact expected parent,
Render Live at that parent, Auto-Deploy set to On Commit, one configured service
instance and no competing deployment. The final existing read-only activity
snapshot at `2026-12-02T18:52:59.835862+00:00` was known/ok:
article generation, import, maintenance, Daily Brief, Weekly Roundup, manual
newsletter, Admin AI and provider-evidence counters were each zero. Scheduler
status was running with eight jobs and the next scheduled article job was
3 December at 06:00 UTC. This is point-in-time process-local evidence, not a
distributed exclusion lock: `all_instances_covered` was false. No broader
operational quiescence guarantee is claimed.

Executed one normal fast-forward push of the approved commit to
`full-scrape-prod`; independent remote readback matched the full approved SHA.
Render used its existing automatic deployment, not a manual trigger:
`dep-dc86ig2jnfac73eqjcs0`, triggered 2 December 2026 at 18:53:53 GMT+0,
duration 2 minutes 31 seconds. Render explicitly displayed Deploy succeeded / Live
on the full approved commit; the refreshed deployment list showed no competing
queued or in-progress deployment.

Authenticated production Safari acceptance:

* Add Article exposes Local, UK, Business, Finance and AI & Tech, followed by the
  clearly labelled Sports, Health and Education legacy choices.
* Unsaved selection showed exact stored values `Finance` and `Tech` for Finance
  and AI & Tech respectively. The empty form was closed without publication.
* Existing published Finance article, “UK house prices forecast to hit 25-year low
  relative to incomes” (30 November 2026), opened in Edit with Finance selected
  and exact `Finance` value visible. It was closed without saving or changing it.
* Affiliate-product options remain Default (All Articles), Local News, UK News,
  Business, Tech, Sports, Health and Education. Its inspection dialog was closed
  without saving.
* Manual Review and Archive workspaces loaded, retaining their separate controls;
  no review, restore, archive or OpenAI action was activated. Their mutation and
  supported-edit safeguards remain covered by the accepted inert-fixture tests,
  not by a real production save in this acceptance.
* Stage 1 daily shortcuts, all six Stage 2 management areas, Stage 3 Edit / Social /
  More controls and collapsed Advanced Tools remained present and accessible.
* Actual desktop Safari and responsive Safari at 390px and 320px showed readable,
  contained category controls and helper text. These are Mac responsive checks,
  not physical-iPhone acceptance; physical-device acceptance remains outstanding.

Actual screenshots, Render evidence and aggregate activity records are preserved in
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-article-categories-20261202/release-20261202`.
No private subscriber/customer information or credentials were included. No real
article, affiliate product or operational record was saved or changed. Independent
read-only reviewer Plato was used for bounded release-record accuracy and evidence
qualification; no tests, build, browser or database actions were delegated.

Post-release GET activity at `2026-12-02T19:08:15.945802+00:00` again returned
known/ok, the same eight counters zero, process-local scope and
`all_instances_covered: false`. Scheduler verification at
`2026-12-02T19:08:16.333Z` returned running true with eight jobs. Production
scheduling remains operationally ACTIVE; no scheduler setting was changed.

This release does not alter backend validation, importers, stored records, Admin
filters, public taxonomy/routes/canonicals/sitemaps, newsletter/analytics semantics,
Hero selection, seven-day Top Stories freshness, strict newest-first Latest,
accepted desktop/mobile image alignment, advertising positions/prices or 40/40/20.
Original unfinished work and protected metadata remain unchanged; suspended
scheduler worktrees were not accessed. The separate SEO-renderer escaping concern
remains deferred. QA-OPS-001 remains HIGH OPEN; preserve the unresolved 22 November
batch-3 qualification and unproven historical RSS/OOM causation.

Release acceptance PASS within these read-only Safari and existing test-evidence
limits. This release record remains an uncommitted append with empty staging;
no documentation-only deployment, additional implementation or header work is
authorised or performed by this checkpoint.

### 2 December 2026 — Bounded public header/navigation candidate, pending owner visual approval

The owner separately authorised this implementation after accepting the Admin
category release. Production remains `4c875d9983230894d531839f768937d4209c50fa`,
Render deployment `dep-dc86ig2jnfac73eqjcs0`. At task start the detached release
worktree HEAD and fresh remote `full-scrape-prod` readback matched that commit;
authenticated Safari showed the same successful Live deployment. Staging was
empty and the only existing change was the preceding release-documentation append.
The complete 403,365-byte documentation before-image (SHA-256
`7aa9403aff3083c2eef2a44852ad4dde047beb26cc87db9303f81e8caea89fe8`) is preserved
byte-for-byte as this checkpoint's prefix. The completed historical review,
29 saved Safari screenshots and independent findings were reused, not repeated.

Runtime boundary is exactly four files:

* `frontend/src/components/NewsHeader.jsx`: visible 44px mobile search/menu
  controls; focus the existing search field; named menu with expanded state;
  two-column mobile category navigation; existing Finance, AI & Tech and
  Newsletter destinations; route-derived active states without false Home
  highlighting on articles, guides or towns. Facebook follow remains in the
  existing mobile menu and desktop header. Desktop links wrap naturally.
* `frontend/src/pages/ArticlePageV2.jsx`: correct the existing category callback
  in loading, unavailable and loaded states using the existing hub routes.
* `frontend/src/pages/AuthorityPage.jsx` and
  `frontend/src/components/LocationPage.jsx`: correct category callbacks without
  changing guide or town-result behaviour.

Existing Home/Local/UK/Business callbacks remain intact on Home and CategoryPage;
Finance/AI & Tech use native links to their existing hubs rather than unsupported
new query-filter IDs. Actual Safari confirmed Home Local still navigates to
`/?category=Local`; article Local, guide Business and town UK reach their
respective category hubs. No Guides index or sharing control was introduced.
Search debounce, minimum query length, five-result limit, stale-request handling,
canonical result URLs and existing tracking implementation are unchanged.

Responsive refinements are confined to the header: preserve the original town
selector width, use the existing smaller brand size and narrower search at
768–1023px, restore the existing large brand/search from 1024px, and reduce mobile
control gaps. Normal 375/390px headers fit one row; 320px naturally uses two rows
with complete readable branding and controls. No new fixed-height header frame.

Direct regression selection, run on the final runtime snapshot:

```text
env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/components/NewsHeaderAccessibility.test.jsx src/components/CategoryPage.test.jsx src/components/PublicHeaderNavigation.test.jsx src/components/PublicHubPages.test.jsx
```

Result: **81 passed, four suites passed, zero failures/skips**, exit 0 (2.107s).
Changes to the two existing test modules adapt their router/visual assumptions
and extend controls; the new PublicHeaderNavigation module exercises real page
callbacks, all three article states, active indicators, existing Home filters and
bounded destinations with inert unrelated dependencies. PublicHubPages is
unchanged. Counts from earlier runs are not additive.

```text
env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk BUILD_PATH=/private/tmp/ct-public-header-candidate-20261202/accepted-build npm --prefix frontend run build
```

Final production build compiled successfully, exit 0. Main assets are
`main.30bf10a0.js` and `main.d81d0417.css`; build source maps match all four final
runtime files exactly. Comparison against the preserved baseline maps identifies
only those four changed application sources. Existing DEP0176 and stale
Browserslist notices did not require dependency changes. `git diff --check` passes.
An earlier optional PublicMetadataUniqueness run was not GREEN: eight failures
from the previously recorded QA-MAINT-002 missing `selectHomepageGuides` mock and
cascading metadata-fixture errors. That unrelated module remains unmodified,
excluded from the explicit final 81-test gate; no whole-project test claim is made.

Actual Mac Safari used the existing GET-only offline preview and saved published
article fixtures, not conceptual mock-ups: matching Home comparisons at
320, 375, 390, 768, 1024 and 1440px; light/dark representatives; all five category
hub headers; article, Wilmslow and published authority-guide headers. The native
Safari View > Make Text Bigger command was checked at 390px, including expanded
navigation, then restored. Branding, category labels and controls remained readable;
no new visible header clipping or horizontal overflow was observed. Actual search
opened with the existing input focused, displayed the Delamere canonical result
and navigated to that article; its complete portrait remained visible. Escape
from the input dismisses results first, then closes navigation and restores focus
to the menu trigger. No form, social-sharing or merchant action was submitted.

Evidence is preserved under
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/public-header-navigation-sharing-20261202/implementation-20261202`:
actual screenshots, comparison gallery, hashes, source/build identities and preview
audit. Superseded preliminary captures and the unsuccessful absent self-storage
guide fixture (API 404) are retained separately and excluded from accepted-gallery
comparisons. The saved virtual-office fixture subsequently loaded and its category
navigation worked. Fixture guide evidence covers header/title/navigation, not the
full guide body; sparse/empty category fixture results are not live inventory data.
The adapter rejects mutations and does not forward requests to production;
unchanged article/analytics code may attempt requests which are blocked locally.

Independent agents actually used, both read-only and without tests/build/browser
or production access: Peirce reviewed routing, search and compatibility; Gauss
inspected the final actual Safari captures. Gauss returned bounded visual PASS
with no blocking defect. Peirce returned routing/search-preservation PASS with
one explicit keyboard qualification: Escape from a focused result link closes
the mobile menu and restores its trigger, but retains hidden search state rather
than performing the input's results-first dismissal. This is not claimed as an
unconditional keyboard PASS and is presented for owner acceptance. No broader
search rewrite was bundled. Screenshot review does not independently certify
exact hit-area dimensions or every width/theme/text-size combination.

iPhone Mirroring was attempted and displayed its local Touch ID/login lock.
Physical-iPhone acceptance therefore remains outstanding; responsive Mac Safari
is not physical-device acceptance. Owner visual approval is pending. No commit,
push or deployment is authorised or performed by this checkpoint.

All Admin category/Stages 1–3 sources, backend/importers, stored categories, public
routes and SEO metadata, Hero, seven-day Top Stories, strict newest-first Latest,
image alignment/cropping/portrait protection, advertising positions/prices,
newsletter functionality and 40/40/20 remain unchanged. No new dependency,
database field, backend endpoint, search engine, social SDK or permanent review
infrastructure. The source/test manifest and empty staging are preserved for
owner review; original unfinished work and protected metadata remain intact.
Suspended scheduler worktrees were not accessed. Production scheduler remains
operationally ACTIVE as last verified in the preceding release checkpoint, not
newly reconfigured or independently re-probed here. QA-OPS-001 remains HIGH OPEN;
retain the unresolved 22 November batch-3 qualification and unproven RSS/OOM
causation. Local candidate verification is qualified PASS, awaiting owner visual
approval and the separately required commit/release gates.

### 2 December 2026 — Header result-link Escape qualification resolved locally

The owner accepted the preceding qualified report and authorised only its remaining
keyboard correction before final visual approval. The eight-file candidate matched
its recorded manifest, detached HEAD remained
`4c875d9983230894d531839f768937d4209c50fa`, and staging was empty. All 411,475
existing documentation bytes (SHA-256
`26876880318b71463a923c5311d1e19f9423b2b38ab4a0df79d16f5f27fa98d7`) are preserved
as an exact prefix. The earlier keyboard qualification is superseded by this
bounded correction, not erased from the historical record.

After reviewing both existing Escape handlers, added exactly one runtime line in
`NewsHeader.jsx`: the mobile menu's existing Escape handler calls
`handleSearchKeyDown(event)` before its existing menu closure and trigger-focus
restoration. It reuses accepted result/status/loading clearance and pending-request
invalidation. No new search state, duplicate dismissal handler, layout/style change
or broader restructuring. Input Escape retains its existing results-first behaviour
through the existing default-prevented guard. Query text remains retained, as in
the accepted input dismissal; hidden results and asynchronous status do not remain.

Added two focused tests to `NewsHeaderAccessibility.test.jsx`: focused result-link
Escape and reopening without stale results; and Escape from an existing result
while a newer request is pending, followed by its late resolution and reopening.
Both tests failed as expected against the preceding candidate (stale result and
`Searching…` status), with no setup error:

```text
env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/components/NewsHeaderAccessibility.test.jsx -t 'result-link Escape'
```

Result before correction: two failures, ten intentionally filtered/skipped controls,
exit 1, 0.990s. After the one-line correction:

```text
env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/components/NewsHeaderAccessibility.test.jsx src/components/PublicHeaderNavigation.test.jsx
```

Result: **42 passed, two suites passed, zero failures/skips**, exit 0, 1.253s.
This is the affected follow-up selection, not a rerun or replacement claim for
every suite in the previous 81-test record. The unrelated metadata fixture failure
was not investigated, changed or rerun.

```text
env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk BUILD_PATH=/private/tmp/ct-public-header-escape-20261202/build npm --prefix frontend run build
```

Production build compiled successfully, exit 0: `main.bc9bb299.js`; CSS remains
`main.d81d0417.css`, byte-identical to the accepted header candidate. Source-map
comparison identifies only NewsHeader as changed from that candidate and matches
the final source exactly. Existing deprecation/Browserslist notices remain; no
dependency change. `git diff --check` passes.

Actual Mac Safari at 390px, using the same GET-only isolated fixture preview:
opened the existing search, entered Delamere, used native Option-Tab to focus the
canonical result link, then pressed Escape. Navigation/results disappeared and AX
focus returned to the collapsed, named Open navigation menu button. Space reopened
the menu: Delamere query retained, no stale result or result/loading status.
Three actual screenshots and focused accessibility evidence are saved in the
existing durable review directory under `implementation-20261202/keyboard-escape-20261202`.
No article link, real form, mutation or social action was submitted. Physical-iPhone
acceptance remains outstanding; responsive Mac Safari is not physical-device proof.

Independent reviewer Peirce returned read-only PASS for the one-line reuse and both
regressions, with no blocking concern; the reviewer did not repeat tests, builds,
browser or production checks. The primary agent executed verification. Previously
accepted screenshots, build, review and manifest are preserved; the updated manifest
records this follow-up and the preceding manifest is archived byte-identically.

Only NewsHeader, its accessibility test and this append changed from the accepted
eight-file candidate. New runtime SHA-256:
`08621838cf772afdff4168ffaa4bbe49c75543e9f2d168fc50b81354be765708`.
Accessibility regression SHA-256:
`8d6af7ad82061cc03de5e22d377377c405427f5094d3efd25644416b496e13ef`.
All other accepted implementation/test files and visual evidence remain unchanged.
No commit, push or deployment. Owner final visual approval remains pending;
local keyboard-correction acceptance PASS. Production and its existing release
remain unchanged; scheduler remains operationally ACTIVE as last verified, not
newly probed or configured here. QA-OPS-001 remains HIGH OPEN. Preserve 40/40/20,
all prior safeguards, the 22 November batch-3 qualification, original unfinished
work, protected metadata and the untouched suspended scheduler worktrees.

### 2 December 2026 — Public header release pre-flight HOLD; no push or deployment

The owner confirmed final visual approval, authorised the bounded eight-file local
commit and separately approved its production release. Local commit
`edb73b25c82b7b7763358cfc4773918ef0fdd90a`, parent
`4c875d9983230894d531839f768937d4209c50fa`, contains exactly the eight reviewed
files. Before this attempt all committed/working-file hashes matched the approved
manifest; detached worktree was clean and staging empty. Documentation SHA-256
before this append was
`b5c3aeac844c7b5c732eb098ff270257ab3cbfd3d81291e0d897dffb006fbf2e`.
All existing bytes are preserved as this checkpoint's prefix.

Fresh GitHub `full-scrape-prod` readback matched the expected production parent.
Actual authenticated Safari Render inspection showed that exact full parent SHA
Live / Deploy succeeded on `dep-dc86ig2jnfac73eqjcs0`, Auto-Deploy set to On Commit,
and no competing queued/in-progress deployment in the refreshed deployment list.
No Manual Deploy control was activated.

The mandatory current-workload gate failed: an authenticated GET to the existing
`/api/admin/active-operations`, using the Admin's existing authentication mechanism,
returned HTTP 401. No valid current activity snapshot or counters were available.
The previously displayed Admin workspace was not treated as proof of fresh
authentication; refreshing it showed Login. The precise authentication failure
cause was not investigated or bypassed. Whether a newsletter, article-generation
or other covered operation is currently active remains UNKNOWN, not zero.
The separate public `/api/scheduler-status` GET returned HTTP 200, running true,
eight jobs: production scheduling remains operationally ACTIVE.

Release was stopped before any push. A subsequent remote readback still matched
`4c875d9983230894d531839f768937d4209c50fa`; there is no new deployment ID or Live
acceptance claim for the approved header commit. This checkpoint was recorded
at approximately 20:49 UTC on 2 December 2026. Sanitised aggregate activity/auth
evidence and Render screenshots are preserved under the existing review directory
in `release-20261202-preflight-hold`.

The smallest next step is owner-local Admin sign-in, followed by refreshing all
mandatory release gates before any push. No credential, permission or configuration
change, operational control, content save, subscription or social action was
performed. No tests or builds were repeated; the original 81-test and latest
42-test records, builds, 52 screenshots and independent reviews remain intact.
No article-sharing implementation began. The only uncommitted change after this
HOLD is this authorised append, with empty staging; no documentation-only deployment.
QA-OPS-001 remains HIGH OPEN. Preserve 40/40/20, all existing safeguards, the
22 November batch-3 qualification, original unfinished work/protected metadata
and untouched suspended scheduler worktrees. Verdict: HOLD, authentication/current
workload evidence required; production remains unchanged.

### 2 December 2026 — Public header/navigation released; qualified live Safari acceptance PASS

The owner restored Admin authentication and explicitly resumed the approved release.
This supersedes only the preceding authentication HOLD, which remains preserved.
All prior documentation bytes, including the uncommitted HOLD append (SHA-256
`e01bff89a8bbc8a66958e58359e37f37b52fa993ec928ed15efb56a94ed1b09f`), remain an
exact prefix. The approved candidate was neither amended nor combined with a
documentation-only commit.

Live commit: `edb73b25c82b7b7763358cfc4773918ef0fdd90a`.
Parent: `4c875d9983230894d531839f768937d4209c50fa`.
Before release, all eight committed hashes and seven working runtime/test hashes
matched the approved manifest; only the expected HOLD documentation append was
uncommitted and staging was empty. Fresh remote `full-scrape-prod` matched the
expected parent. Actual Safari Render verification showed that parent Live,
Auto-Deploy On Commit, one configured service instance and no competing build.

Restored authenticated activity GET returned HTTP 200, known/ok. The final
pre-push snapshot at `2026-12-02T21:18:12.810855+00:00` showed zero for article
generation, import, maintenance, Daily Brief, Weekly Roundup, manual newsletter,
Admin AI and provider-evidence operations. Scope remains process-local and
`all_instances_covered: false`: this is point-in-time evidence, not a distributed
exclusion lock. Scheduler GET showed running true, eight jobs, next scheduled
article generation 3 December at 06:00 UTC; no setting was changed.

Executed exactly one normal fast-forward push of the full approved SHA to
`full-scrape-prod`. Independent remote readbacks after push and after live
verification matched the exact approved SHA. Render automatically started
`dep-dc88mcuk1f9s73a0il6g`, triggered 2 December 2026 at 21:18:43 GMT+0, and
explicitly displayed Deploy succeeded / Live for the full approved commit.
The refreshed deployment list showed that deployment Live and no competing
queued/in-progress deployment. No Manual Deploy control or duplicate deployment
was triggered.

Actual live Mac Safari acceptance:

* Homepage header inspected at 320, 375, 390, 768, 1024 and 1440px; branding and
  natural wrapping preserved. The accepted 320px two-row and 375/390px single-row
  arrangements remain readable. Light and dark representatives were inspected;
  no new visible clipping or horizontal overflow was established.
* Finance and AI & Tech links reach their existing category hubs; Local, UK and
  Business category navigation also works. Visible hub active indicators are
  correct, without falsely highlighting Home on article, town or guide headers.
  Newsletter reaches the existing newsletter page; no form was submitted.
* Visible mobile search opens and focuses the existing field. Delamere search
  returned its canonical article URL. Native Option-Tab focused that result;
  Escape closed navigation, cleared results/status and restored the menu trigger.
  Space reopened navigation without stale results; retained query text matches
  the accepted dismissal contract. A subsequent search and Return activation
  navigated successfully to the canonical published Delamere article.
* Mobile menu naming/expanded state and touch-sized controls remain present.
  Facebook follow remains accessible, theme switching works, and the existing
  Cheshire towns selector opened Wilmslow. From that town Business reaches its
  hub; from the published self-storage guide UK reaches its hub; from the
  Delamere article Local reaches its hub. No affiliate destination was clicked.
* Home's Local control still uses `/?category=Local`, not a substituted hub route;
  Home restores the normal feed. Offline comparison of the actual before/after
  public accessibility captures found the same Hero, four Top Stories labels
  and first 12 rendered Latest titles in the same order. This is a point-in-time
  comparison, not a freeze on future editorial changes. Selection/scoring,
  seven-day freshness, newest-first ordering and deduplication code are unchanged.
* Actual paired Latest/Business cards, portrait protection (including all four
  Delamere subjects), article hero and existing house-guide/sidebar advertising
  positions remained intact. No image-layout work or advertising change occurred.
* Authenticated Admin reloaded successfully with all six management areas and
  routine Articles, Manual Review, Newsletter management and Analytics shortcuts.
  No article save, operational action or customer/subscriber mutation was executed.

Independent read-only reviewer Gauss inspected eight actual release screenshots
covering the six widths, dark mobile menu and article header, returning bounded
visual PASS with no new branding, clipping, overflow or readability defect.
No reviewer browser access, production request, test, build or edit was delegated;
the primary agent performed interactions and deployment verification. Screenshot
review does not independently certify exact hit areas or interaction behaviour.
Prior functional/keyboard reviews and the original 81-test / latest 42-test
evidence and successful local builds remain preserved; none were rerun.

iPhone Mirroring was attempted and remained locally authentication-locked.
Physical-iPhone acceptance is still outstanding; responsive Safari is not a
physical-device acceptance claim. No exhaustive route/width/theme/text-size
Cartesian product or production mutation test is claimed. The unrelated metadata
fixture issue and other deferred concerns were not investigated.

Actual screenshots, aggregate activity records, exact release identity, hashes and
the before/after homepage-selection comparison are preserved at
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/public-header-navigation-sharing-20261202/release-20261202`.
Post-release activity at `2026-12-02T21:32:12.397120+00:00` again returned HTTP 200,
known/ok, all eight covered counters zero, process-local scope and
`all_instances_covered: false`. Scheduler readback at `2026-12-02T21:32:12.726Z`
confirmed running true with eight jobs. Production scheduling remains
operationally ACTIVE, not paused.

Release acceptance PASS within the stated Safari/device/observability limits.
No additional implementation, article-sharing work, tests, local builds, content
editing, newsletter submission, social publication or configuration changes.
Only this append (including preserved HOLD history) remains uncommitted, with
empty staging. No documentation-only deployment. Preserve Admin improvements,
all image-alignment standards, advertising placements and £15/£29/£59 prices,
public metadata, 40/40/20 and all editorial/operational safeguards. Original
unfinished work/protected metadata remain unchanged and suspended scheduler
worktrees were not accessed. QA-OPS-001 remains HIGH OPEN; retain the unresolved
22 November batch-3 qualification and unproven historical RSS/OOM causation.

### 2 December 2026 — bounded article-sharing candidate, awaiting owner visual approval

Owner authorised an offline article-sharing improvement after accepting the public
header release. Production remains `edb73b25c82b7b7763358cfc4773918ef0fdd90a`,
Render deployment `dep-dc88mcuk1f9s73a0il6g`; a read-only Render refresh confirmed
that release Live and remote `full-scrape-prod` matched it. No deployment or
production configuration change was made. Detached release worktree remains
`/Users/iuliandumitrascu/Downloads/CheshireToday-Release-Worktrees/advertising-7e9f7ca`
at the same commit, parent `4c875d9983230894d531839f768937d4209c50fa`.
The existing uncommitted HOLD/release documentation is preserved byte-for-byte.
Pre-task documentation: 426,481 bytes, SHA-256
`b826faa1f29d9bcdda3deed3abcd6b5fc48f5ff20f7ab27e3ae9a79577090a28`.

Reused the completed header/navigation/sharing review and its 29 Safari captures.
Inspected the actual historical copy-handler change at `58c29d8`, canonical-share
correction at `000fb94`, and accepted Share placement at `a529791`. The dormant
`SocialShare.jsx` from `789e9c8` remains unmounted and untouched: its permanent icon
row, ID-only destination and `/api/share` path were not revived. No historical
review was restarted and no new sharing backend, SDK or dependency was added.

Bounded four-file candidate:

* New `frontend/src/components/ArticleShareMenu.jsx` reuses the already installed
  Radix dropdown primitives, lucide icons and existing toast convention. One
  existing-position Share trigger opens explicit Facebook, WhatsApp, Email and
  Copy article link options. Share via device appears only when `navigator.share`
  is available and an available `canShare` check accepts the exact payload.
* `frontend/src/pages/ArticlePageV2.jsx` passes its existing `safeTitle` and
  `canonicalUrl` to that leaf component, replacing only the old unawaited copy
  handler/button. The trigger keeps the exact accepted classes and parent grid.
  No article identity, metadata, header, content, image or layout logic changed.
* New `frontend/src/pages/ArticlePageV2Sharing.test.jsx` adds 16 focused cases using
  actual Radix behaviour and the real article-to-menu canonical handoff, with
  scoped inert browser APIs and unrelated business dependencies mocked.
* This append to `docs/PROJECT_STATE.md` preserves every previous byte.

Native share is invoked directly during selection before awaiting; cancellation
(`AbortError`) is silent, genuine failures offer an accurate fallback message,
and OS handoff is not described as successful publication. Clipboard success
feedback waits for the write promise; unavailable/rejected writes produce an
error, never a false copied confirmation. External destinations use fixed HTTPS
Facebook/WhatsApp hosts with encoded data and `noopener noreferrer`; email uses
encoded title/URL. Existing canonical identity excludes stale route slugs, UTM
queries and fragments. Radix supplies keyboard selection, Escape/outside dismissal
and focus restoration, without a duplicate search/sharing state machine. Menu
items are touch-sized and the portal has viewport collision/width constraints.

Verification performed once on the unchanged implementation:

```text
env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/pages/ArticlePageV2Sharing.test.jsx src/pages/ArticlePageV2MonetisationRestraint.test.jsx src/components/PublicHeaderNavigation.test.jsx
90 passed; 3 suites; no failures or skips; exit 0.

env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk BUILD_PATH=/private/tmp/ct-article-sharing-20261202/build npm --prefix frontend run build
Production build succeeded; exit 0.
```

The selected tests cover canonical/title handoff, capability rejection/absence,
native cancellation/error, Facebook/WhatsApp/email encoding, awaited clipboard
success/failure, real menu keyboard navigation/dismissal/focus, and existing
article monetisation/layout and header navigation controls. This is a bounded
selection, not whole-project acceptance. Existing DEP0176/Browserslist notices
did not require or cause dependency changes. `git diff --check` passed.

Source-map reconciliation of the preserved baseline and candidate build found
108 baseline / 109 candidate application sources: only ArticlePageV2 changed and
ArticleShareMenu was added; none removed. Every other application source content,
including header/Admin, is identical. Generated webpack chunk routing and vendor
source movement are not application changes. Reusing Radix on the public article
path increases measured gzip main JavaScript from 177,675 to 195,836 bytes
(18,161 bytes); no speculative optimisation or dependency change is bundled.

Actual Mac Safari comparison used identical saved published Delamere content at
320, 375, 390 and 1440px, light/dark, before/after and menu open/closed. All menu
labels remain readable/contained, with one unchanged-position closed trigger and
no permanent social-button clutter or visible article/header layout shift.
Actual Safari Down/End/Return selection, Escape restoration and outside dismissal
were checked. Inert intercepted Facebook/WhatsApp/email actions recorded encoded
canonical payloads without external navigation. Intercepted copy success/failure
displayed the correct feedback. Intercepted native cancellation recorded exact
article title/URL, dismissed the menu, restored the trigger and showed no false
success/error. Local canonical host is the preview origin; the real article
integration regression separately verifies the production canonical host.

The existing read-only fixture preview was reused outside the repository; mutation
requests return 405 and external application fetch/XHR is blocked. Existing view
and weather requests are attempted then blocked, not claimed absent. No Facebook
post, WhatsApp message, email, real clipboard write, newsletter submission,
affiliate click or production mutation was performed. The native OS share sheet
and external-app handoff were not exercised. iPhone Mirroring was attempted and
locally authentication-locked; physical-iPhone acceptance remains outstanding.
Responsive Mac Safari is not physical-device acceptance.

Independent read-only functional reviewer Peirce returned PASS: actual Radix and
canonical handoff coverage, activation/cancellation, awaited feedback, destinations,
focus and scope have no blocking issue. Independent visual reviewer Gauss inspected
12 representative actual captures, including 320px, both themes, five native-mode
options and copy failure, returning qualified PASS. The existing toast temporarily
covers the header when shown; no change to the shared toast system is proposed.
Reviewers did not edit, run tests/builds, control browsers or access production.
Screenshots do not independently establish interactions or native OS behaviour.

Twenty-eight actual Safari captures, comparison gallery, source/build hashes,
intercept audit and final four-file manifest are preserved at
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/article-sharing-20261202`.
Runtime/test SHA-256:

```text
0456ce7475897d3e056dbe46a85af7a25c937720bd340d8689e4a625742266b7  frontend/src/components/ArticleShareMenu.jsx
b12c14d967ef7add73cd1f0acdf30067f30337e213794d8d3b216f8e0332d5a9  frontend/src/pages/ArticlePageV2.jsx
4a07c62eba33d947f3fd9f8141a9da087d747fec238e86c56cc54a10edc34446  frontend/src/pages/ArticlePageV2Sharing.test.jsx
```

Local implementation PASS within these limits; owner visual approval is pending.
No commit, push or deployment is authorised or performed. Staging remains empty.
Original repository HEAD `b25bc92` and unfinished-work/status plus protected
index/config hashes remain unchanged; suspended scheduler worktrees were not
accessed. Preserve public metadata/previews, Admin Social Publishing, categories,
Hero, seven-day Top Stories, newest-first Latest, image alignment/portrait
protection, advertising positions/prices, newsletter and 40/40/20.
Production scheduling remains operationally ACTIVE as last verified by the
accepted release readback; this task did not alter or re-query its configuration.
QA-OPS-001 remains HIGH OPEN. Preserve the unresolved 22 November batch-3
qualification. Next step is owner inspection/approval of this exact local candidate,
not automatic commit or release.

### 2 December 2026 — article-sharing release Live, bounded Safari acceptance

Owner visually approved the exact four-file candidate and separately authorised
its bounded local commit and production release. Commit
`5afa16f53c8b6aa9ae3979f98d95f251e3ec85e2` has the exact parent
`edb73b25c82b7b7763358cfc4773918ef0fdd90a` and subject
`Improve article sharing with native and social sharing options`.
Exactly ArticleShareMenu.jsx, ArticlePageV2.jsx, ArticlePageV2Sharing.test.jsx and
PROJECT_STATE.md were committed. All four approved SHA-256 values matched the
accepted evidence manifest; the release worktree and staging were clean before
push. The prior candidate/release documentation remains historical evidence,
including its then-pending approval wording; no previous byte was changed.
Pre-release PROJECT_STATE.md: 434,847 bytes, SHA-256
`85977821d3db68cd26f73f925721758379a0ce7d4bcc17ae649cc70e7de723b6`.

Release gates refreshed through actual authenticated Mac Safari:

* GitHub `full-scrape-prod` matched the expected parent. Render showed that parent
  Live at `dep-dc88mcuk1f9s73a0il6g`, Auto-Deploy `On Commit`, one configured
  instance and no conflicting build/queued deployment.
* Admin authentication verification returned HTTP 200 and existing dashboard
  data loaded. The final authenticated `/api/admin/active-operations` snapshot
  at `2026-12-02T22:11:51.646985+00:00` returned HTTP 200, known/ok and zero for
  all eight covered operation counters, including generation/import/maintenance
  and Daily Brief/Weekly Roundup/manual newsletter. Scheduler readback was
  running true with eight jobs; next scheduled generation was 3 December 06:00 UTC.
* Diagnostics are process-local, `all_instances_covered: false`, not a lock or
  distributed clearance guarantee. The one-instance Render check and absence of
  conflicting deployments are recorded alongside that limitation. No zero count
  is represented as proof that future work cannot begin after observation.

One normal fast-forward push was performed:

```text
git push origin 5afa16f53c8b6aa9ae3979f98d95f251e3ec85e2:refs/heads/full-scrape-prod
edb73b2..5afa16f  -> full-scrape-prod
```

GitHub readback matched the exact approved SHA. Render automatically created
`dep-dc89fg2jnfac73f013vg`, source SHA
`5afa16f53c8b6aa9ae3979f98d95f251e3ec85e2`, trigger `Auto-Deploy`, displayed
start 2 December 2026 22:12:16 GMT. Deployment completed `Deploy succeeded | Live`
in 2m 20s; service-live log timestamp was 22:14:37 GMT. Final Deploys readback
shows the exact approved commit Live and no competing build/queued deployment.
No force push, manual deployment, duplicate deployment or source change occurred.

Actual Live Safari acceptance used the published Delamere Manor article:
`https://cheshiretoday.co.uk/article/6b070b75f10cd6fc7f2d488b/delamere-manor-lunch-raises-2-500-for-cheshire-specialist-education-charity`.

* Existing Share position and appearance are preserved. Its compact menu fits
  at 320, 375, 390 and 1440px in both light/dark appearance; closed/open captures
  were saved at all eight combinations. No new visible clipping, overflow or
  article-layout shift was established. The 1440px DOM width control read
  innerWidth/root scrollWidth 1439/1439, without horizontal overflow.
* Before interception, real Safari exposed `navigator.share` as a function and
  `canShare` returned true for the exact canonical title/URL; Share via device
  appeared alongside all four explicit fallback choices. Canonical and og:url
  matched, with exactly one of each. Article title was the correct Delamere title.
* Native Down/End/Return navigation, Escape dismissal and focus restoration to
  Share passed. Intercepted native cancellation dismissed silently without a
  false success or failure notification. It used the exact canonical URL/title.
* Intercepted Facebook destination was HTTPS `www.facebook.com/sharer/sharer.php`
  with canonical `u`; WhatsApp was HTTPS `wa.me/` with the exact encoded title,
  newline and canonical URL; email was `mailto:` with the exact subject/body.
  All identity comparisons passed. No external sharing window was opened.
* Intercepted clipboard resolution displayed Link Copied; subsequent rejection
  displayed Unable to copy link, never false success. Audit recorded two write
  requests and only one completion. The actual OS clipboard was not written.
* Interceptions existed only in this inspection tab and were removed by reload.
  No social post, message or email was sent. Native OS share-sheet behaviour,
  target-app handoff and actual OS clipboard permission outcomes were not tested.
* Header Finance/AI & Tech/Newsletter links and branding remained intact. A live
  Delamere header search returned the canonical article link and Escape dismissed
  its results. Existing article metadata implementation was untouched. Homepage
  feature/paired cards, natural image presentation and existing house-guide/
  advertising positions remained visually intact; no advert/affiliate was clicked.
* Authenticated Admin reloaded after deployment. Actual Editorial screenshot
  retains six grouped areas, Add Article/Manual Review/Archive access and existing
  Edit / Social / More controls and Social Publishing preparation signpost.
  No article save, publishing, archive, maintenance or newsletter control ran.
  No end-to-end social publication is claimed; that workflow's code is unchanged.

iPhone Mirroring was attempted and remained authentication-locked. Physical-iPhone
acceptance remains outstanding; responsive Mac Safari is not physical-device
acceptance. Accepted local tests/reviews cover capability-unavailable branches;
the real live Safari capability in this session was available. No broader route
matrix, real social handoff, new performance benchmark or exhaustive regression
run is claimed. The accepted local 90 tests and successful production build were
not repeated. Preserve Peirce/Gauss candidate reviews and the 28 prior captures.
Retain measured main-JavaScript gzip increase of 18,161 bytes (177,675 to 195,836)
for future performance monitoring; no additional optimisation was performed.

Post-release authenticated activity snapshot at
`2026-12-02T22:20:47.776443+00:00` returned HTTP 200, known/ok and all eight counters
zero, with the same process-local limitation. Scheduler readback at
`2026-12-02T22:20:47.744Z` confirmed running true, eight jobs; deployment logs also
record scheduler startup. Production scheduling remains operationally ACTIVE.
No scheduler setting or operational state was changed by this task beyond the
normal separately authorised deployment restart.

Actual screenshots, aggregate gates, identity/destination audits, Render state
and release manifest are preserved in
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/article-sharing-20261202/release-20261202`.
Release PASS within the stated Safari/device/observability limitations. Only this
append remains uncommitted; staging is empty. No documentation-only commit or
deployment. Original unfinished work/protected metadata remain preserved; no
suspended scheduler worktree access. No category-filter implementation began.
Preserve the accepted header, all metadata, image-alignment/portrait safeguards,
Hero, seven-day Top Stories, strict newest-first Latest, existing advertising
positions and prices, newsletter and Admin functionality, and 40/40/20.
QA-OPS-001 remains HIGH OPEN. Preserve the unresolved 22 November batch-3
qualification and unproven historical RSS/OOM causation.

Independent read-only release screenshot reviewer Gauss inspected six actual Live
captures covering desktop light/dark, 320/375/390px, closed/open sharing states and
homepage cards. Qualified PASS: menus contained/readable, coherent themes, preserved
Share/article/header position and orderly existing cards. Review was screenshot-only;
no browser, production requests, edits, tests or builds, and no independent claim
about actions, native OS behaviour, hit areas or physical-iPhone acceptance.

### 3 December 2026 — Admin category-filter alignment HOLD: existing pagination prerequisite

Owner accepted the article-sharing release and authorised bounded Admin article
filter alignment, with an explicit HOLD if correct filtering requires pagination
changes outside that scope. Release worktree remains detached at
`5afa16f53c8b6aa9ae3979f98d95f251e3ec85e2`, parent
`edb73b25c82b7b7763358cfc4773918ef0fdd90a`; GitHub `full-scrape-prod` freshly
matched the exact HEAD. Last accepted Render Live is `dep-dc89fg2jnfac73f013vg`.
No new production/browser acceptance or operational re-query is claimed here.
Only the existing release documentation append was dirty; staging was empty.
The complete 442,889-byte pre-task documentation, SHA-256
`4e8ddf0380798e6c317c070128d121ed8163ad9385a9305eba4fe90e1eb652ba`,
is preserved byte-for-byte as this append's prefix and in the private review copy.

Reused the completed taxonomy and article-selector review, without restarting the
Admin audit or public-taxonomy investigation. Actual existing `config/publicHubs.js`
from `608ed7b` already provides exactly the requested Local/UK/Business/Finance/
AI & Tech canonical values and aliases. No mapping duplication, stored-value
normalisation or database migration is necessary. The accepted article editor
already separates article/affiliate categories and preserves historical values.

Current published-article filters are All, exact Local News, exact UK News and
exact Sports. They filter the loaded `articles` array and count that array, not
the complete database. Search is the existing authenticated server search and
pagination is skip/limit 50. Backend `/api/admin/articles` owns publication/archive
eligibility and publication ordering; it has no category-filter parameter.
The proposed bounded UI could reuse the hub aliases and label counts as loaded
results, with Legacy / Other covering unrecognised, missing and historical values.
No category-filter implementation was made because the prerequisite below failed.

Confirmed baseline blocker, not a new filter regression:

* `fetchAdminArticlesPage` appends a successful loaded page and sets `articlesPage`
  to that page. `loadMoreArticles` passes the existing search and next page.
* The article-search effect also depends on articles length/page. Its no-refetch
  guard requires `articlesPage === 0`, even when the trimmed search is unchanged.
  After a page is appended it therefore schedules a page-zero replacement in
  300ms, discarding loaded candidates and their category counts.
* The same guard is present in actual Git object `35dbcc95`; this is inherited
  behaviour, not introduced by Admin Stages 1–3, the selector correction or sharing.
  The prior accepted AI-review pagination test asserts immediate accumulated-page
  and review-state preservation but does not advance this timer after appending.
  No accepted test was altered or weakened, and its earlier PASS is not reclassified
  as coverage of this newly demonstrated timer sequence.

One focused inert regression was added and run once:

```text
frontend/src/components/AdminDashboardCategoryFilterPagination.red.test.jsx
SHA-256 97421f0c62b9a824e3e2d72f07697c1dd7dbcd81c31f64fb10d0adfe14ae903c

env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/components/AdminDashboardCategoryFilterPagination.red.test.jsx
1 failed / 1 test; 1 suite; no setup errors; 1.582s; exit 1.
```

The actual unchanged Admin component rendered an inert 101-article population:
first page 50 Local News, next page 50 Finance, final page one Finance. Existing
Load More initially produced 100 rows including 50 Finance. Advancing only the
existing 300ms timer reduced this to 50 rows and zero Finance. Read skip sequence
was 0, 0, 50, 0, each limit 50, search unchanged/empty. The failure is the assertion
that 100 loaded rows remain. No real subscriber/customer data, API or database
access was used; fixture mutations are rejected. This demonstrates lost loaded
candidates, not completed alias/search/status/selection acceptance.

Independent read-only functional reviewer Peirce confirmed the actual control
flow and regression are valid, with no substituted component logic or changed
search/category state. Reviewer returned HOLD: stable loaded-count/multi-page
acceptance needs separate authority or an explicitly accepted limitation; do not
silently repair pagination. No reviewer edits, test runs or browser/production
operations occurred. No visual reviewer was assigned because no candidate UI was
implemented; Safari before/after and the production build were not started after
the explicit scope gate failed. Do not claim visual acceptance or a GREEN candidate.

Runtime `AdminDashboard.jsx` remains byte-identical at SHA-256
`98af7a05f4149fddfe510019a3d478f0c84f44ae7df9b81008b18ec91f210b23`;
`publicHubs.js` remains
`c8e995ed7f1ddbe58ed03ad60391d1cf7a076642b80f2d811532e37d5f97169e`.
All existing implementation/tests remain unchanged. New work is only this
append and the focused RED regression; staging remains empty. Original unfinished
work and protected metadata are preserved; suspended scheduler worktrees were
not accessed. No backend/pagination fix, broader redesign, public label change,
additional API request policy, dependency, build, commit, push or deployment.

Evidence and the before-image documentation/source are preserved at
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-category-filters-20261203`.
Task verdict HOLD. Smallest next action: separately authorise the narrow existing
search-debounce/pagination correction against this RED evidence, then resume the
already bounded alias-filter alignment. Do not implement that correction under
this checkpoint. Preserve 40/40/20, Admin editor/affiliate categories and safeguards,
public header/sharing/metadata, Hero, seven-day Top Stories, newest-first Latest,
image alignment, advertising, newsletter and analytics semantics.
Scheduler remains operationally ACTIVE as last verified; this diagnostic did not
change or refresh its state. QA-OPS-001 remains HIGH OPEN. Preserve the unresolved
22 November batch-3 qualification and existing accepted release evidence.

### 3 December 2026 — bounded Admin search/pagination correction, local PASS

Owner separately authorised the narrow request-lifecycle correction against the
preserved RED evidence, including genuine/cleared searches and stale responses.
This supersedes only the preceding HOLD's prohibition on that correction; it does
not authorise new category filters, commit, push or deployment. Detached release
HEAD remains `5afa16f53c8b6aa9ae3979f98d95f251e3ec85e2`. Fresh GitHub readback
matched it and read-only refreshed Render still showed the accepted sharing
release Live at `dep-dc89fg2jnfac73f013vg`. No production record or configuration
was changed. The complete 449,112-byte pre-task documentation, SHA-256
`c0f4df6f52004b2d078c81c91909666a80709751e89a0fe28bcb1683ddfa8e44`,
including the earlier release/HOLD appends, is preserved as this append's exact
prefix and in the saved before-image. Staging was and remains empty.

Runtime changes are confined to `frontend/src/components/AdminDashboard.jsx`:

* The existing debounced search effect now recognises a completed unchanged query
  regardless of loaded row count/page. Appending a page no longer schedules a
  page-zero replacement. Existing effect dependencies and 300ms debounce remain.
* A small request sequence follows the existing Analytics request-identity pattern.
  Superseded article responses are ignored before status/JSON handling and again
  after JSON decoding; genuine input changes invalidate older requests immediately,
  including during the debounce interval. Whitespace-equivalent trimmed queries
  retain loaded pages without another read.
* Existing Load More cannot append a new query's later page into an old query's
  rows while page zero is pending. Its existing button is disabled for that
  unsettled-query interval. No new loading component, state machine or layout.
* The article leg of existing `fetchAllData` participates in the same sequence,
  uses the current trimmed search through the existing `search` parameter and
  commits that query identity with page zero/results/hasMore. Statistics,
  subscribers, jobs and their existing request policy are unchanged.
* The latest input query is kept in a synchronously updated scalar ref. Existing
  asynchronous actions that finish after the owner changes search therefore use
  the latest query when invoking their captured refresh callback, rather than a
  superseded render closure. No existing action handler or endpoint was rewritten.

Independent read-only reviewer Peirce identified the two related shared-writer
cases during implementation: Refresh could lose query identity despite equal
row count/page, and an older completed action could refresh its captured query.
Both were addressed within this same article-read lifecycle and given focused
regressions. Final review returned PASS, no remaining blocking finding. Reviewer
did not edit, run tests/builds, control Safari or access production. Earlier 57/
59-pass candidates and their builds were intermediate, not final acceptance.

The original RED file remains byte-identical:
`frontend/src/components/AdminDashboardCategoryFilterPagination.red.test.jsx`,
SHA-256 `97421f0c62b9a824e3e2d72f07697c1dd7dbcd81c31f64fb10d0adfe14ae903c`.
It is now GREEN without weakening an assertion: 100 loaded rows, including 50
Finance records, remain 100/50 after the debounce. Its read skip sequence is now
0, 50 rather than 0, 0, 50, 0; the initial shared loader records its completed
query identity, eliminating the redundant initial article read too.

New `frontend/src/components/AdminDashboardSearchPagination.test.jsx` adds 11
inert actual-component controls: accumulated ordered pages/unique IDs/no reset,
genuine search/page-zero reset, search-specific pagination, clearing, equivalent
trimmed input, slow earlier search, JSON-decoding race, clear-during-pending read,
old Load More response against a newer query, unsettled-query append prevention,
unchanged old category filters, both Refresh cases and delayed existing-action
refresh. The last test exercises the real More/Force handler with only a deferred
mock response; no real publication/visibility operation is performed. All other
unexpected mutations are rejected by the fixture. Existing accepted tests were
not edited, including editor/legacy category and saved-review controls.

Final directly affected verification:

```text
env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/components/AdminDashboardCategoryFilterPagination.red.test.jsx src/components/AdminDashboardSearchPagination.test.jsx src/components/AdminDashboardAIReviewRefresh.test.jsx src/components/AdminDashboardArticleCategories.test.jsx
60 passed; 4 suites; no failures/skips; 9.161s; exit 0.

env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk BUILD_PATH=/private/tmp/ct-admin-search-pagination-20261203/build npm --prefix frontend run build
Compiled successfully; exit 0. Final main.c0ef2fb0.js and Admin chunk 342.2ebda977.chunk.js.
```

Existing DEP0176/Browserslist notices did not require dependency changes.
`git diff --check` passes. Final source-map reconciliation with the accepted
sharing build found 109 application sources in each: only AdminDashboard.jsx
changed, no added/removed application module, and its embedded content matches
the current source. All public/header/sharing/image/metadata and other application
sources remain identical. Generated webpack routing/vendor placement are not
treated as application changes. No unrelated suite or backend test was run.

Actual Mac Safari used the established loopback-only static-build fixture preview,
adapted only for deterministic paginated/search responses. It has 101 synthetic
articles, no subscriber/customer identities, blocks mutations and external API
forwarding, and retains the existing limit 50. No real Admin action was activated.
Native Load More produced a stable 100-row array; subsequent exact final-build
verification used existing DOM input events/control clicks through Safari's
Inspector when native accessibility stopped exposing the page controls. It did
not replace React state, inject desired results or alter application algorithms.
Final actual browser outcomes:

* Initial 50 -> retained 100, including 50 Finance, beyond the debounce.
* Finance search -> page zero 50 -> final 51, all Finance.
* Clear -> initial 50 Local fixture rows.
* Slow fixture request deliberately took eight seconds; a newer fast search was
  entered after 700ms. After the old response, fast input and its 50 correct Local
  rows remained. The first manual race attempt did not overtake the old response
  and is not claimed as that acceptance evidence; controlled final sequencing did.
* Refresh retained fast query and its correct 50 rows. Audit reported fixture-only
  true, production forwarding false, zero blocked/attempted mutations, all article
  reads limit 50. Delayed action-closure behaviour is unit evidence, not a real
  operational browser action. Earlier browser captures precede the final query-ref
  addition; final-named screenshots/audit use the exact final build.

Final 390px and 1440px actual Safari screenshots were saved alongside the initial
and intermediate captures; no visual redesign was made. This is responsive Mac
Safari, not physical-iPhone acceptance. No live-data mutation test, broad Admin
workflow acceptance or new category-filter acceptance is claimed.

Evidence, reviewer findings, final test result, build hashes, before-images and
screenshots are preserved at
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-search-pagination-20261203`.
Final runtime SHA-256:
`fe72e71d8cfe274d0563646a522ea9a0bf715700d633788f8f5a62c28350aca2`.
New lifecycle test SHA-256:
`03bec9b4fe319e361a81a6a0346a22d83bbee6ea2cc1b5d9aaa3985eb499fdd0`.

Local correction PASS; the evidenced pagination blocker is removed. New category
filters remain unimplemented and are not resumed automatically. Pending file scope
is AdminDashboard.jsx, the unchanged preserved RED test, the new lifecycle test and
this append-only documentation. No backend/API contract, request limit, stored
record/category, public taxonomy label, editor/affiliate option, Manual Review/
Archive/publication safeguard or existing action changed. Existing API ordering
and append order remain; no broader deduplication system was introduced.
Original unfinished work/protected metadata are preserved and suspended scheduler
worktrees were not accessed. No commit, push or deployment. Scheduler remains
operationally ACTIVE as last verified; no operational change or fresh scheduler
query was needed for this offline correction. Maintain public navigation/sharing,
Hero, seven-day Top Stories, newest-first Latest, image alignment, advertising,
newsletter, 40/40/20 and QA-OPS-001 HIGH OPEN. Preserve the unresolved 22 November
batch-3 qualification. Next step is owner review of this exact local correction;
separate approval is required for commit/release or resuming category filters.

## 3 December 2026 — Admin search-pagination production release

Owner authorised release of exact commit
`c03290178b3e837e3ce8edb547040336a72ac518`, parent
`5afa16f53c8b6aa9ae3979f98d95f251e3ec85e2`. Before release, all four approved
file hashes matched the accepted manifest, the detached release worktree and
staging were clean, and GitHub `full-scrape-prod` and Render Live both matched
the expected parent. Original unfinished work and protected metadata matched
their recorded checkpoints. Suspended scheduler worktrees were not accessed.

Authenticated Admin read returned HTTP 200. Final pre-push activity snapshot at
2026-12-03T00:52:09.492338+00:00 was known/ok, with all eight operation counters
zero. Render had one configured instance, Auto-Deploy On Commit and no observed
conflicting deployment. The activity endpoint explicitly reports process-local
scope and all_instances_covered=false; this is a bounded observation, not a
distributed lock or a guarantee against activity beginning after the snapshot.

One normal fast-forward push advanced `full-scrape-prod` from 5afa16f to c032901;
fresh remote verification returned the full approved SHA. Render created
`dep-dc8bqmivcj2c73bqjpfg` automatically at 3 December 2026 00:52:42 UTC.
The deployment displayed Deploy succeeded|Live, duration 2m 21s, source exactly
`c03290178b3e837e3ce8edb547040336a72ac518`. Final Deploys list showed the same
commit Live and no Building/Queued deployment. No manual or duplicate deployment.

Actual authenticated production Mac Safari acceptance used normal existing
read-only controls and DOM observations. Safari accessibility stopped exposing
the page controls after navigation, so existing input events/button clicks were
invoked through Safari Inspector. No request interception, delay, mocked response,
React-state replacement or production-data write was used. Observed outcomes:

* Initial 50 articles -> Load More -> 100 unique rows after the debounce; the
  original 50 remained in the same order. Article reads were limit=50 then
  skip=50&limit=50, without an unchanged-query page-zero replacement.
* Genuine Finance text search reset to page zero and 50 results through the
  existing search parameter. This is text search, not a new Finance category filter.
* Refresh preserved Finance input and the same 50 ordered results; its article
  request remained limit=50&search=Finance.
* Clearing search restored the initial 50 rows in identical order through
  skip=0&limit=50. All five observed article reads retained limit=50.
* Existing filters remained All / Local News / UK News / Sports. Local News showed
  38 exact matches within the loaded 50, without another article request; All
  restored the loaded list. These are loaded-list counts, not database totals.
* All 50 displayed dates parsed and were non-increasing. Six management-area
  navigation, Published articles/Add Article/Manual Review/Archive access, and
  50 Edit / 50 Social / 50 More controls remained present. No article-changing,
  publication, archive, maintenance or visibility action was activated.
* The deployed AdminDashboard source extracted from its served source map has
  SHA-256 fe72e71d8cfe274d0563646a522ea9a0bf715700d633788f8f5a62c28350aca2,
  exactly matching the approved runtime file. Render bundle names differ from
  the accepted local build; source identity, not bundle naming, was verified.

The final Editorial screenshot shows the actual live interface. Initial/retained
count screenshots are actual Safari Inspector observations, not full-page visual
captures. Programmatic More-menu checks did not establish a persistently expanded
menu; an optional coordinate-click retry was blocked because its production target
was uncertain. It was not bypassed. Existing action evidence is retained; this
release does not claim fresh expanded-menu or mutation-handler acceptance.

Post-release activity snapshot at 2026-12-03T01:02:30.512417+00:00 was HTTP 200,
known/ok, process-local, with all eight counters zero. Scheduler status freshly
reported running=true and eight jobs: operationally ACTIVE, not paused. No scheduler
configuration changed. No physical-iPhone acceptance was performed or claimed.

The existing 60 passing tests, successful production build, byte-identical original
RED regression, final inert Safari race evidence and Peirce review remain preserved.
Tests/builds were not repeated. Stale-response races were not artificially exercised
against production; their acceptance remains the recorded offline regressions.
Release evidence is preserved under
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-search-pagination-20261203/release-20261203`.
Only this append-only release documentation remains uncommitted; no documentation-only
deployment is authorised or triggered. No implementation change or new category-filter
work was performed. Preserve 40/40/20, all existing editorial/public/commercial safeguards,
QA-OPS-001 HIGH OPEN and the unresolved 22 November batch-3 qualification.

## 3 December 2026 — bounded Admin category-filter alignment, local candidate

Owner authorised resuming the loaded-article filters after accepting the pagination
release. Detached release worktree remains at
`c03290178b3e837e3ce8edb547040336a72ac518`, parent
`5afa16f53c8b6aa9ae3979f98d95f251e3ec85e2`. Fresh GitHub branch read matched
c032901; refreshed Render showed the accepted deployment
`dep-dc8bqmivcj2c73bqjpfg` Live. Production was not changed. The existing release
documentation append was the only dirty file before implementation; staging was
empty. All 463,189 previous documentation bytes, SHA-256
`e4334369c0a5336bb94e3995e5eba1da31df73d08b17270480a0989aceab46aa`, are
preserved as the exact prefix and in the saved before-image. Completed taxonomy
and Admin reviews were reused, not repeated.

Runtime scope is only `frontend/src/components/AdminDashboard.jsx`:

* Import the unchanged existing CATEGORY_HUBS from config/publicHubs.js. Derive
  All, Local, UK, Business, Finance, AI & Tech, Legacy / Other from this mapping.
* Use the same exact canonical/alias classifier for both loaded counts and row
  filtering. Local News/Local; UK News/UK; Business/Economy/Economic;
  Finance/Tax/Property/Property & Tax/Money; and AI & Tech/AI/Tech/Technology
  retain their existing group membership. No stored value is changed or normalised.
* Legacy / Other includes Sports, Health, Education, other historical or unknown
  values, null, missing and empty categories. Historical articles remain reachable
  within the existing eligible loaded population; no archive eligibility is bypassed.
* Counts visibly state: "Counts reflect loaded articles, not database totals."
  They partition the currently loaded search results, not the complete database.
  Seven native buttons wrap, expose aria-pressed and have a 44px minimum height.
* Category switching changes only existing local filter state. Search, debounce,
  latest-query/request guards, Refresh, page size 50, Load More, ordering, stored
  records, article identities and action handlers were not modified. Existing
  Select All still operates over all loaded articles, not just filtered visible
  rows; this pre-existing selection scope is preserved, not redesigned here.

New actual-component inert regression file:
`frontend/src/components/AdminDashboardCategoryFilters.test.jsx` (five tests).
It covers every specified alias, historical/missing/unknown values, exclusive
loaded-count partitioning, no extra reads on category changes, 50 -> 100 -> 123
filtered pagination, retained order, search/Refresh/clear composition, selection
identity and honest empty counts. The existing search-pagination suite changes
only one test name and its Local / Legacy / Other button-label expectations; all
request/lifecycle/row assertions remain. The original historical RED file remains
byte-identical, SHA-256
`97421f0c62b9a824e3e2d72f07697c1dd7dbcd81c31f64fb10d0adfe14ae903c`.

Directly affected verification, one consolidated invocation:

```text
env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/components/AdminDashboardCategoryFilters.test.jsx src/components/AdminDashboardCategoryFilterPagination.red.test.jsx src/components/AdminDashboardSearchPagination.test.jsx src/components/AdminDashboardAIReviewRefresh.test.jsx src/components/AdminDashboardArticleCategories.test.jsx
65 passed; 5 suites; no failures/skips; 11.236s; exit 0.

env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk BUILD_PATH=/private/tmp/ct-admin-category-filters-20261203/build npm --prefix frontend run build
Compiled successfully; exit 0. Main main.49664234.js; Admin 342.deb46972.chunk.js.
```

Existing DEP0176/Browserslist notices were retained without dependency updates.
`git diff --check` passes. Build source-map reconciliation of 108 non-vendor,
non-webpack application entries in both builds found no additions/removals and
only AdminDashboard.jsx changed. Its built source exactly matches the candidate.
Public/header/sharing/image/metadata and other application sources remain unchanged.
No unrelated tests, backend changes or production-data query was required.

Actual Safari before/after used the accepted loopback static-build preview with
the same 123 synthetic articles, including every alias and historical/missing
category. Baseline is the accepted pagination build; candidate is the new build.
All mutations and production forwarding are blocked. No subscriber/customer data
or real article edits were used. Twelve matched actual screenshots were saved at
configured 320, 390 and 1440 widths in light/dark, plus three focused captures.
At Safari's 75% responsive scaling, measured inner widths were 319/390/1439 for
configured 320/390/1440 respectively; root width equalled inner width, filters and
search stayed contained, and minimum button height measured 44px. This is Mac
Safari responsive evidence, not physical-iPhone acceptance.

Actual inert Safari controls demonstrated:

* Initial loaded 50: Local 6, UK 4, Business 6, Finance 10, AI & Tech 8,
  Legacy / Other 16; the exclusive categories sum to All 50.
* Finance 10 -> 20 after Load More to 100; the original matching prefix remained.
* Legacy / Other then showed 32 at loaded 100, with no new read or page reset.
* Planning search reset to loaded 50 and 16 Legacy / Other matches. Refresh kept
  the query, selected category and its 16 matches. Clear/All restored loaded 50.
* Preview audit: fixture-only true, external forwarding false, blocked mutations
  zero, and every article read retained limit 50. Existing DOM input events and
  control clicks were used through Safari Inspector when AX controls were absent;
  no React state or desired results were injected.

Independent read-only functional reviewer Peirce returned PASS, no concrete
blocker: shared aliases, historical access, honest counts, latest-query lifecycle
and selection preserved. Gauss reviewed all 12 matched screenshots and three
focus views and returned qualified visual PASS, no new defect. Seven filters fit
one desktop row, three rows at 390 and four at configured 320, without overlap.
Both reviewers made no edits, test/build reruns, browser or production requests;
their findings do not substitute for owner visual approval or physical-device
acceptance. Existing accepted pagination race evidence remains preserved.

Durable evidence:
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-category-filters-20261203/resumed-20261203`.
Final runtime SHA-256:
`3e543fb95e95fed3ab0eb05ce41322f35448aaa469acab8440c33f8e845041fd`.
New test SHA-256:
`d07b6e6955b273e0ff7d7c8395790db87cecb04b1c32e5bb0fbd09b5625a95e1`.
Updated-label-only pagination test SHA-256:
`ea46491b484a492e6d640d34408511cb939c535a6fe055edaacf6fa12b4cf2ce`.
The existing public-hub map remains SHA-256
`c8e995ed7f1ddbe58ed03ad60391d1cf7a076642b80f2d811532e37d5f97169e`.

Local implementation PASS; owner visual approval remains required. Exact pending
scope is this documentation, AdminDashboard.jsx, the new filter test, and the
pagination test's label expectations. No commit, push, deployment, real article
mutation, category migration, increased retrieval limit, dependency or broader
redesign. Remaining public category-label changes are not implemented. Preserve
Admin Stages 1–3, article editor/affiliate categories, Manual Review/Archive/OpenAI
safeguards, newsletter/analytics semantics, public routes/SEO, header/sharing,
Hero, seven-day Top Stories, newest-first Latest, accepted image alignment,
advertising and 40/40/20. Original unfinished work/protected metadata and previous
evidence remain preserved; suspended scheduler worktrees were not accessed.
Scheduler remains operationally ACTIVE as last verified, not freshly re-queried
for this offline change. QA-OPS-001 remains HIGH OPEN. Preserve the unresolved
22 November batch-3 qualification. Next action: owner visual review only.

### 3 December 2026 — selected-article scope clarified, presentation only

Owner accepted the category-filter implementation and its 65-test evidence, then
required clarity before final visual approval. Detached HEAD remains c032901;
production remains at its last accepted release. The exact accepted 471,127-byte
documentation, SHA-256
`38d824f976036a75c9658e9f7e110da2fbeb88c0b103c71271ad134d5836a0ea`,
including the uncommitted release/filter appends, is preserved as this append's
byte-identical prefix and in the new before-image. Previous evidence was not edited.

Review established that the existing selection spans all loaded article IDs,
not only category-visible rows, and survives search replacement and Refresh.
Select All replaces selection with loaded IDs; its existing equal-cardinality
branch clears every selected ID, including unloaded ones. That size-equality
condition is preserved, not changed to membership equality. The archive helper
already snapshots the full selected-ID list, confirms its exact count and does
not start any request until confirmation. No operational correction was necessary.

Additional runtime changes remain presentation-only in AdminDashboard.jsx:

* The selection button explicitly says `Select all loaded (N)` or `Clear selection
  (N)` according to its original condition. Its original callback is unchanged.
* A persistent explanation states that selecting all loaded replaces selection
  with every loaded article, not just visible articles. Total and visible selected
  counts are always shown, including zero. Distinct existing article.id intersections
  separately identify selected loaded IDs hidden by the category filter and selected
  IDs outside the loaded results. The latter is not mislabelled as definitely outside
  the search. No new selection state or identity normalisation.
* Archive Selected explicitly applies to the full selection, including selected
  articles not visible here. Buttons reference this explanation accessibly.
* Only the relevant layout classes changed: search/selected-archive controls stack
  below sm, and the article-list header wraps the longer loaded-selection label.

The mutation handler, archive service, showConfirmation helper and confirmation
dialog render are byte-identical to the accepted filter candidate. The existing
full-count title/description remain accurate: 50 selected with only 10 visible
still confirms `Archive 50 Selected Articles`, not ten. Confirmation, cancellation,
request payloads, endpoints, authentication, loading states, partial-success handling,
selection removal and publication/archive safeguards were not altered.

Four focused actual-component inert controls were added to the existing new
AdminDashboardCategoryFilters.test.jsx. They cover filtered all-loaded selection,
full-count confirmation/cancellation without requests, category-hidden versus
unloaded IDs after search and Refresh, the equal-cardinality/different-ID clearing
branch, entirely unloaded selection, and expanded-page replacement selection.
Existing helper tests preserve authenticated POST identity, cancellation and
partial-success safeguards. No assertion or original RED regression was weakened.

```text
env CI=true npm --prefix frontend test -- --watchAll=false --runInBand --runTestsByPath src/components/AdminDashboardCategoryFilters.test.jsx src/components/AdminDashboardCategoryFilterPagination.red.test.jsx src/services/adminArticleActions.test.js
26 passed; 3 suites; no failures/skips; 3.662s; exit 0.

env REACT_APP_BACKEND_URL=https://cheshiretoday.co.uk BUILD_PATH=/private/tmp/ct-admin-category-selection-20261203/build npm --prefix frontend run build
Compiled successfully; exit 0. Main main.d9422da1.js; Admin 342.4ac29291.chunk.js.
```

The previously accepted 65-test result remains separate preserved evidence, not
a rerun or a total added to these 26. Previous build artifacts and 15 screenshots
retain their recorded hashes. Source-map comparison of 108 application entries
against that build found only AdminDashboard.jsx changed; its embedded content
matches the current runtime. Existing dependency notices remain, no updates.

Actual Safari reused the same inert 123-article preview. Before/after selected-50
captures, candidate light/dark 320/390/1440 views, 50-count confirmation captures,
an unloaded-selection example and clear-state views were saved. Intermediate
wrong-width captures caused by Find targeting Safari's responsive width field
were replaced before acceptance. Final dimensions were set directly and checked;
page position used Inspector scrolling, not injected styles or React state.
Responsive Mac Safari does not establish physical-iPhone acceptance.

Actual browser evidence: Finance view shows 50 total selected, 10 visible and
40 category-hidden. The unchanged confirmation displays all 50; only Cancel was
activated. Town search retains 50 selected: six visible, 19 category-hidden and
25 outside loaded results. Clear selection retains the search/category and shows
zero selected with Select all loaded (50). Preview audit reports fixture-only true,
production forwarding false, zero blocked mutation attempts, and article limits 50.
No real article or subscriber was accessed or changed.

Peirce's focused independent read-only review returned PASS, no operational-scope
expansion. Gauss inspected the 12 initial final screenshots and returned qualified
visual PASS: full-selection totals and confirmations readable, hidden/unloaded
counts distinct, no new clipping, and mobile controls stack without overlap. A
three-image clear-state addendum returned PASS: Select all loaded (50) is readable
at all three widths, resolving the previously unpictured-button qualification.
Reviewers made no edits, tests/builds, browser or production operations.

Updated durable evidence:
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-category-filters-20261203/selection-scope-20261203`.
Runtime SHA-256:
`bc6b6cada5f72610f452c34b11f593cece889f3e1c420c8a481dbd1165590dea`.
Filter/selection test SHA-256:
`37ea1e1fa732bdeb8542d366a59f5ec20646351f8d618efc95a0791120704beb`.
The pagination test's accepted label-only hash remains ea46491b484a492e6d640d34408511cb939c535a6fe055edaacf6fa12b4cf2ce.
The original RED remains 97421f0c62b9a824e3e2d72f07697c1dd7dbcd81c31f64fb10d0adfe14ae903c.

Local PASS; final owner visual approval remains outstanding. File scope remains
four: AdminDashboard.jsx, AdminDashboardCategoryFilters.test.jsx, the previously
accepted label-only AdminDashboardSearchPagination.test.jsx change, and this
append-only documentation. Staging remains empty. No commit, push, deployment,
real bulk operation, backend change, new request, retrieval-limit increase,
dependency or redesign. Preserve all accepted safeguards, original unfinished
work/protected metadata and 40/40/20. Suspended scheduler worktrees were not
accessed. Scheduler remains operationally ACTIVE as last verified. QA-OPS-001
remains HIGH OPEN; preserve the unresolved 22 November batch-3 qualification.

### 3 December 2026 — Admin category filters and selection-scope production release

Owner visually approved and authorised release of exact commit
`e12949a648c980f3d86555b2562fef7759bf2e45`, parent
`c03290178b3e837e3ce8edb547040336a72ac518`. All four approved working and
committed file hashes matched the accepted selection-scope manifest. Release
worktree and staging were clean; GitHub and Render Live matched the expected
parent. Existing 65-test/26-test evidence, both builds, screenshots, independent
reviews, original RED, unfinished work and protected metadata matched their
recorded hashes. No tests or builds were rerun. Suspended worktrees were not accessed.

Authenticated Admin verification returned HTTP 200. The final pre-push activity
snapshot at 2026-12-03T07:14:26.150224+00:00 was known/ok with all eight covered
counters zero. Render showed one configured instance, Auto-Deploy On Commit and
no conflicting deployment. Activity scope remains explicitly process_local with
all_instances_covered=false: this is a bounded snapshot, not a distributed lock
or a guarantee against later work starting. The scheduler was running with eight
jobs; its next Daily Brief was scheduled for 07:30 UTC. No scheduler change.

One normal fast-forward push advanced full-scrape-prod from c032901 to e12949a.
Fresh remote verification returned the full approved SHA. Render automatically
created `dep-dc8hdrcipgvc73c10vsg`, starting 3 December 2026 07:14:53 UTC. It
displayed Deploy succeeded|Live, duration 2m 23s, source exactly
`e12949a648c980f3d86555b2562fef7759bf2e45`. Final Deploys list showed this commit
Live with no Building/Queued conflict. No manual or duplicate deployment.

Actual authenticated live Safari acceptance used only normal read-only navigation,
category/search/Load More/Refresh controls and local selection/clearing. When AX
page controls were unavailable, existing DOM input events and button clicks were
invoked through Safari Inspector. No production request interception, delay,
mocked result, React-state injection, article edit or real bulk operation was used.
Archive Selected, publication and maintenance controls were never activated.

Live results:

* Initial loaded 50: Local 38, UK 2, Business 7, Finance 1, AI & Tech 2,
  Legacy / Other 0. Every one of the seven filters matched its ordered actual
  loaded rows and displayed count, with correct pressed state. Switching all seven
  caused zero additional article requests. Counts explicitly describe loaded
  articles, not full database totals.
* Load More retained 100 unique rows and the initial 50 in identical order beyond
  the debounce. Expanded counts: Local 76, UK 5, Business 10, Finance 6,
  AI & Tech 3, Legacy / Other 0. The three stored Tech articles correctly map to
  AI & Tech. Other recognised aliases and missing/unexpected historical values
  were not observed in this bounded production sample; their exhaustive acceptance
  remains the preserved inert regressions, not a claimed live-data observation.
* Select all loaded (100) while Finance was active showed 100 total selected,
  six visible and 94 hidden by category. Clear selection (100) produced zero.
  Re-selection and Cheshire search produced loaded 50 while preserving selection:
  100 total = zero visible + 45 category-hidden + 55 outside loaded results.
  Those counts were independently reconciled with observed public article IDs.
* Refresh kept Cheshire search, Finance filter and the same selected-count
  decomposition. Its read retained search=Cheshire and limit=50. No category state
  or selection was silently normalised or constrained to visible rows.
* A bounded ordinary Sports search returned 27 eligible articles: 23 Local News
  and four Business, no legacy values. Legacy / Other remained accessible and
  correctly empty; no additional production-wide or archive query was attempted.
* Search was restored to empty, All to loaded 50, and local selection to zero.
  Initial row order was restored. All six observed article reads retained limit=50.
  Overview/routine shortcuts and return to Editorial worked with no additional
  article request; all seven filters, 50 rows and 50 each Edit/Social/More controls
  remained present. No mutation-handler acceptance against real data is claimed.

Actual Safari screenshots were saved at configured 1440, 390 and 320 widths,
including selected/outside-loaded and cleared states. Filters/search/selected
action controls remained readable and contained; narrow controls stack normally.
At configured 320 the measured inner/root widths were both 319 at Safari's 75%
responsive scaling, and all filter buttons were within the viewport. Native
scroll targeting failed once; Inspector scrolling supplied the focused captures,
without modifying styling. This is responsive Mac Safari, not physical-iPhone
acceptance. Physical-device acceptance remains outstanding.

Deployed Admin source extracted from its served source map exactly matched the
approved SHA-256
`bc6b6cada5f72610f452c34b11f593cece889f3e1c420c8a481dbd1165590dea`.
Render bundle names differ from the local build; source identity was verified.
The post-release activity snapshot at 2026-12-03T07:26:09.727436+00:00 was HTTP 200,
known/ok, process_local, all counters zero. Scheduler freshly reported running=true,
eight jobs: operationally ACTIVE, not paused. No operational configuration changed.

All previous 478,188 documentation bytes, SHA-256
`9dce98e62f8504e0d04ad8190dce36da51f8c930d985fcf8b3d7a5c187933a71`,
are preserved as this release append's exact prefix and in the release before-image.
Evidence is preserved under
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/admin-category-filters-20261203/selection-scope-20261203/release-20261203`.
Release verdict qualified PASS: requested live checks passed within bounded loaded
data; unobserved alias/history cases retain fixture acceptance and physical-iPhone
acceptance is not claimed. The existing 65-test and 26-test results remain separate
unchanged evidence, with successful build, original RED and Peirce/Gauss reviews.

Only this append-only release checkpoint remains uncommitted; staging is empty.
No documentation-only deployment. No further category-label implementation,
new dependency, backend change, article/subscriber mutation, send, replay, cursor
repair or suspended scheduler work. Preserve 40/40/20, Admin/editorial/public
safeguards, image alignment, Top Stories freshness, Latest order, advertising and
newsletter behaviour. QA-OPS-001 remains HIGH OPEN. Preserve the unresolved
22 November batch-3 qualification. Stop after this release report.

### 2026-12-03 — Final category display-label alignment: local candidate

Owner authorised this display-only correction after accepting the category-filter
release. Release worktree remains detached at
`e12949a648c980f3d86555b2562fef7759bf2e45`, parent
`c03290178b3e837e3ce8edb547040336a72ac518`. Fresh remote production verification
matched that HEAD; actual Safari Render showed the same full source commit Live
at `dep-dc8hdrcipgvc73c10vsg`. No release or production mutation occurred here.
The complete pre-task documentation, including its uncommitted release append,
is preserved as an exact 484,832-byte prefix, SHA-256
`82844a90649d2a63be6bb1d5a3321eee2febb5b3582bf50325eb1b6b1ed9f5fa`.

The existing public-hub aliases now supply one pure presentation formatter in
`frontend/src/config/publicHubs.js`. Preferred labels are Local, UK, Business,
Finance and AI & Tech. Existing canonical values/aliases and hub destinations are
unchanged. Unknown nonempty strings remain verbatim; missing or nonstring values
use each caller's existing fallback. Existing per-component trimming and the
authority-guide sentinel suppression remain in place.

Confirmed raw-label surfaces corrected: published Admin rows, Manual Review,
Archive, the selected-article Social Publishing badge, desktop/mobile header
search results, public article badge, category/town article cards, authority-guide
category badge and shared CompactArticleCard/HeroStoryCard/TopStoriesGrid/
TextHeadlineStrip presentation (including their existing More Stories uses).
Runtime scope is 12 existing files; seven relevant test files plus this document
make a 20-file candidate. No styling, card arrangement or image code changed.

Preservation was checked against the actual runtime diff and inert tests:
article category state, editor options/raw-value diagnostics and save payloads,
API/query/filter identities, category destinations, callbacks and original article
objects, retrieval/related-story logic, sorting, selection, pagination, 50-item
Admin limit, count scopes and bulk safeguards remain unchanged. Analytics/raw
category groupings, commercial targeting, social caption builders, newsletter
semantics, backend/importers and persistence are untouched. Section/pillar branding
and allocation remain distinct: Business & Finance and AI Pulse were not renamed.
No category was migrated and no stored article was edited.

RelatedArticles renders no category badge, so none was added. Dormant legacy
ArticleCard/HeroArticle/ArticlePageV3/MobileSearch/SidebarMoreStories/AuthorBox paths
were left unchanged after checking active consumers. Historical/unknown strings
remain recognisable instead of being collapsed into a new stored taxonomy. Town
cards retain their separate Local scope badge; it can coexist with category Local.

Verification: the recorded 17-suite focused selection passed 340/340 tests.
After adding one explicit read-only Manual Review/Archive alias assertion, its
Admin category suite passed 46/46. These results overlap and must not be added.
Coverage includes all 16 recognised identities/aliases; legacy, missing and unknown
values; inert unrelated edits preserving raw categories; canonical queries/links;
original-object callback identity; existing pagination/selection, image, homepage,
sharing and Social Publishing safeguards. Original category-filter pagination RED
file remains byte-identical, SHA-256
`97421f0c62b9a824e3e2d72f07697c1dd7dbcd81c31f64fb10d0adfe14ae903c`.
The frontend production build compiled successfully to the isolated review build.
Only intentional display-text expectations/new fixture assertions were adjusted;
initial test-expectation failures and final logs are preserved in the evidence.
No unrelated metadata fixture investigation or extra infrastructure was added.

Actual Mac Safari baseline/candidate screenshots used identical inert Admin
fixtures and existing captured public article/image data. Configured 1440/390
comparisons cover Admin rows, article, category, town, search, homepage and guide
headers, with light/dark coverage. Additional 320 search, legacy/unknown and
review/archive evidence confirms readable preferred and historical labels.
At configured 320 the measured inner/root widths were both 319, and at 390 both
were 390; no new horizontal overflow was observed. These are responsive Mac Safari
checks, not physical-iPhone acceptance. Some inherited fixture images are absent
or blocked by the preview CSP in both builds; the captured guide is a summary
record without its body, so guide visual acceptance is limited to the header.
No claim of fresh live-content or physical-device acceptance is made.

The reused loopback preview denied non-GET operations and did not forward to
production. Admin audit showed GET-only reads and zero blocked mutations. Public
preview intercepted eight automatic non-GET requests; none reached production.
No mutation, publication, subscription, commercial or operational control was
activated. No affiliate merchant link was followed.

Peirce's independent source review: PASS, no blocker; display-only boundaries,
raw identities/queries/callbacks, analytics and branding preserved. Gauss's
independent screenshot review: qualified visual PASS, no new clipping/overlap;
preferred and legacy labels remain readable. Its qualifications match the guide,
fixture-image and responsive-only limitations above. Primary review reconciled
these with the actual diff and saved Safari captures.

Evidence and final hashes are preserved under
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/category-display-labels-20261203`.
Original repository HEAD/status, unfinished work and protected Git index/config
hashes remain unchanged. Suspended scheduler worktrees were not accessed. Staging
remains empty. Await owner visual approval; no commit, push or deployment.

Preserve all completed Admin, header/search/sharing, SEO/canonical/social metadata,
Hero/Top Stories/Latest, image-alignment, advertising and newsletter safeguards.
Maintain seven-day Top Stories freshness, strict newest-first Latest and 40/40/20.
Production scheduler remains operationally ACTIVE as last verified, not freshly
requeried during this offline task. QA-OPS-001 remains HIGH OPEN. Preserve the
unresolved 22 November batch-3 qualification. Stop after the candidate report.

### 2026-12-03 — Category display-label release pushed; live acceptance HOLD

Owner visually approved and authorised release of exact commit
`6b424518810daf147ac18ea7f779af13f0649638`, parent
`e12949a648c980f3d86555b2562fef7759bf2e45`. Pre-flight verified all 20 approved
working/committed file hashes, clean worktree and empty staging, and exact GitHub
production parent. Safari Render showed that parent Live at
`dep-dc8hdrcipgvc73c10vsg`, Auto-Deploy On Commit, one configured instance and no
conflicting deployment. Existing 340-test evidence, overlapping 46/46 follow-up,
successful build, 22 screenshots and Peirce/Gauss reviews were preserved; no tests
or builds were repeated.

Authenticated Admin verification and activity reads returned HTTP 200. Snapshot
at `2026-12-03T09:18:19.235040+00:00` was known/ok with all eight covered active
operation counters zero. Scope remains process_local/all_instances_covered=false:
this is a bounded observation, not a distributed lock or guarantee against later
work starting. Scheduler freshly reported running=true and eight jobs: operationally
ACTIVE before release. No scheduler configuration was changed.

One normal fast-forward push advanced full-scrape-prod from e12949a to 6b42451.
Fresh post-push git ls-remote verified
`6b424518810daf147ac18ea7f779af13f0649638`. No force push or manual/duplicate Render
deployment was triggered. Immediately afterwards Safari became inaccessible with
`cgWindowNotFound`; reacquiring Safari failed with the same error. Owner was asked
to unlock the Mac and restore a normal Safari window.

Release status is HOLD for Render/live acceptance, not a failed or rolled-back
push. The new automatic deployment ID, status and Live source have not yet been
observed. No live category-label, Admin/editor, navigation or responsive acceptance
is claimed for this release. Do not repeat the push; after access is restored,
observe the existing automatic deployment and complete only outstanding acceptance.
Category-programme closure/discretionary-development freeze remains pending that
successful live acceptance. Preserve all outstanding operational/security findings.

All previous 491,177 documentation bytes, SHA-256
`09b73a6f86364cdb23c98f7dd397d11fae8d4db3b938035620dbd140f3d49b56`,
are preserved as an exact prefix and in the private local release before-image.
Only this checkpoint remains uncommitted; staging is empty. No documentation-only
deployment. No production article, subscriber, payment, category or configuration
mutation; no suspended scheduler-worktree access. Preserve 40/40/20, all public/Admin
safeguards, unresolved 22 November batch-3 qualification, physical-iPhone acceptance
limitations and the separately deferred SEO-renderer escaping security concern.
QA-OPS-001 remains HIGH OPEN. Last confirmed scheduler state is operationally ACTIVE
before release; post-deployment state is not yet verified.

### 2026-12-03 — Final category display-label release accepted; programme closed

Resumed the existing HOLD without repeating its push. Actual refreshed Safari
Render Deploys/detail views verified exact source
`6b424518810daf147ac18ea7f779af13f0649638` as Deploy succeeded|Live in
`dep-dc8j814s728c73882l10`. Render displayed Auto-Deploy, 3 December 2026 09:19:00
UTC and duration 2m 30s. The deployment list showed this release Live above its
expected parent, with no observed conflicting build/queue. GitHub was already
verified at the approved SHA by the preserved post-push check. No second push,
manual deployment, duplicate deployment, rollback or additional implementation.

Authenticated production Admin access succeeded after an ordinary refresh; no
new credentials or authentication workaround was used. Bounded actual Mac Safari
acceptance, including configured 1440/390 desktop/responsive widths and light/dark
appearance, confirmed:

* Published rows: initial loaded 50 comprised Local 38, UK 2, Business 7,
  Finance 1 and AI & Tech 2. All seven existing filters/count scopes remained.
* The Huawei article's editor displayed AI & Tech while its explicit stored-value
  diagnostic remained `Tech`. Preferred options and legacy editorial options
  remained accessible. The editor was cancelled without saving or choosing a new
  category. Overview statistics intentionally still show separate raw categories,
  including Local News, UK News, Tech, Tax, Money, Property and historical values.
* Load More retained 100 rows and the initial 50 in identical order beyond the
  debounce. Loaded counts were Local 76, UK 5, Business 10, Finance 6, AI & Tech 3,
  Legacy / Other 0. Finance showed six Finance-labelled rows. Select all loaded
  correctly reported 100 total, six visible and 94 category-hidden, with the full
  selection warning. It was cleared without a bulk operation. Final refreshed
  state had 50 rows and zero selection; existing search/pagination/request logic
  and retrieval limits were not modified or instrumented.
* The existing bounded Manual Review page displayed 100 labels: Local 53,
  AI & Tech 21, UK 13, Business 12, Finance 1. Existing review controls remained.
  The initial Archive page displayed UK, Finance, Business and AI & Tech labels
  with its existing draft/risk-review/restore controls. None was activated.
* Homepage/shared cards, expanded article More Stories and Further reading,
  all five category hubs, Wilmslow town hub, header search and the live AI
  productivity guide displayed their appropriate preferred labels. Existing
  Business & Finance/AI Pulse section branding remains distinct. Town category
  Local and the separate Local source/scope badge remain intentionally separate.
* Search for Huawei returned its correctly labelled canonical article link;
  following it opened the expected article. Article canonical and og:url both
  matched the existing full article URL. Its Share menu retained device,
  Facebook, WhatsApp, email and copy-link options; no sharing option was executed.
  The live guide contained its full comparison content, not the earlier summary
  fixture alone. No merchant affiliate link was followed.
* Header/navigation, related-reader content, newsletter positions, advertising
  placements/from-GBP15 house copy, paired desktop cards and mobile arrangement
  remained intact. The saved Delamere comparison shows all four people complete
  head-to-foot beside the surrounding paired cards. No image/layout code changed;
  retain controlled landscape cropping, natural-height minimum and the accepted
  horizontal-cropping limitation. No new visible clipping/overlap/overflow was
  established. Current Top Stories remained recent; Hero/Latest selection logic
  and 40/40/20 were unchanged. Newly published content is not attributed to this
  presentation-only release.

These are bounded live samples, not a complete production category census or a
new persistence audit. Unobserved aliases, missing/unknown values, mutation/save
semantics and stale-response cases retain the accepted inert regression/source
evidence; no real article was saved to retest them. No live publication, archive,
maintenance, send, subscription or other operational mutation control was used.
Safari Inspector was used only for existing DOM observations/navigation/scrolling
where native accessibility omitted controls; no production request interception,
React-state replacement, temporary styling or response manipulation was used.

Final authenticated activity read at `2026-12-03T10:11:49.467194+00:00` returned
HTTP 200, known/ok, all eight covered counters zero. Scope remains process_local,
not distributed coverage. Scheduler freshly reported running=true with eight
jobs: operationally ACTIVE after release. No configuration change or scheduler
resumption was performed.

27 valid actual Safari captures and observation records are preserved under
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/category-display-labels-20261203/release-20261203/final-live-20261203`.
One invalid responsive-width automation capture is explicitly excluded from
acceptance; the intended width was restored and recaptured. At observed desktop
1439px and mobile 390px/389px, root width equalled viewport width. Mac Safari's
75% responsive rounding is not physical-device evidence. Physical-iPhone acceptance
remains outstanding; it was not replaced by a responsive-preview claim.

All previous 494,091 documentation bytes, including the HOLD, SHA-256
`a3453758dd8667375ab3a8f253056731061391a187e25eb55534418ddee1922e`,
remain this append's exact prefix and are separately backed up. Preserve the
approved 20-file commit/hash manifest, 340-test selection, overlapping 46/46 Admin
follow-up, successful build, original 22 screenshots, original RED regression and
Peirce/Gauss reviews. No tests/builds were repeated. Original unfinished work and
protected metadata remain preserved; suspended scheduler worktrees were not
accessed. Only documentation remains uncommitted; staging is empty. No
documentation-only deployment.

Release verdict: qualified PASS within this recorded live/fixture evidence scope;
the previous access HOLD is resolved. Close the category-consistency improvement
programme and freeze discretionary development. Return to commercial performance
observation ahead of the 4 December 2026 business review (existing indexing trial
stored-status observation and Safestore performance, not a repeated indexing
request or artificial affiliate click). No further investigation or implementation
is initiated by this closure. Maintain 40/40/20; direct advertiser outreach remains
deferred and Facebook content stays in its separate project.

Preserve all outstanding operational/security findings, especially QA-OPS-001
HIGH OPEN, the deferred SEO-renderer escaping concern, the unresolved 22 November
batch-3 qualification and physical-iPhone limitations. Scheduler remains
operationally ACTIVE. No category migrations, stored-value changes, backend/importer
normalisation, related-story retrieval changes or broader taxonomy work.

## 4 December 2026 — commercial performance observation (read-only, qualified)

Owner-authorised commercial review only. Accepted production remains
`6b424518810daf147ac18ea7f779af13f0649638`, accepted Render deployment
`dep-dc8j814s728c73882l10`; this review did not deploy or independently re-audit
Render. Release worktree HEAD is the accepted commit, detached; staging is empty.
Before this append, its sole dirty file was this documentation, including the
preserved release HOLD and final live-acceptance closure. Preserve all 501,218
previous bytes as the exact prefix, SHA-256
`c2da35c7c04376cf7d70364ec72ffdc10a0f47be4e6513fd5e853ab6260881e2`.
An identical before-copy and new dashboard evidence are preserved in
`/Users/iuliandumitrascu/Downloads/CheshireToday-Commercial-Reviews/20261204`.

Existing commercial baselines, newsletter reporting definitions and accepted
27–29 November decisions were reviewed before collection. Peirce independently
reviewed existing report contracts and the arithmetic/interpretation; Gauss
searched the permitted preserved commercial records for the exact Safestore
tracking URL, prior network figures and December targets. No complete equivalent
27–29 November GA metric table, exact self-storage Facebook UTM URL or explicitly
December-dated numerical traffic/revenue/acquisition targets were recovered.
Do not invent these or substitute the generic article social_publishing campaign.
The owner's verified pre-promotion Safestore baseline remains zero clicks,
conversions and commission; current network comparison is access-qualified below.

### GA4 — actual authenticated Safari reports

Property cheshiretoday.co.uk, business-objectives reports. All dates below are
inclusive report-calendar dates, excluding the incomplete current day, 4 December.
Property timezone was not independently verified; do not silently convert these
to another timezone. Reports stated 100% of available data, not 100% of all actual
site traffic. Recent complete calendar days may still be processed by GA4.

| Complete period | Active users | Sessions | Returning users | Engaged sessions | Engagement rate | Avg engagement/session | Avg engagement/active user |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 27 Nov–3 Dec (7 days) | 296 | 326 | 14 | 134 | 41.10% | 23s | 26s |
| 6 Nov–3 Dec (28 days) | 567 | 657 | 26 | 242 | 36.83% | 22s | 25s |
| 5 Sep–3 Dec (90 days) | 1,123 | 1,304 | 37 | 559 | 42.87% | 19s | 22s |
| 1–3 Dec (December MTD complete days) | 159 | 174 | 7 | 76 | 43.68% | 26s | 29s |
| 20–26 Nov (separate previous week) | 39 | 60 | 7 | 28 | 46.67% | 24s | 37s |

The UI labels were Average online session engagement and Average online active
user engagement time respectively: their denominators differ. Returning users
are the existing reported metric, not total minus new users or cohort retention.
For clarity, total users were 297/568/1,126/161 for 7/28/90 days/December MTD;
new users were 291/559/1,122/157. Active and total users are not interchangeable.

The non-overlapping week comparison is sessions 60→326 (+443.33%), active users
39→296 (+658.97%), engaged sessions 28→134 (+378.57%) and returning users 7→14.
Engagement rate declined 5.57 percentage points, session engagement 24→23s.
Do not describe the overlapping 7/28/90-day windows as successive growth periods,
sum their users, infer cohort retention, or project three December days to a month.
Equivalent numerical comparison with the unrecovered November baseline is UNKNOWN.

Session-channel rows as displayed:

| Channel | 7-day sessions | 28-day sessions | 90-day sessions | 1–3 Dec sessions |
| --- | ---: | ---: | ---: | ---: |
| Organic Social | 295 | 544 | 834 | 162 |
| Direct | 17 | 62 | 354 | 6 |
| AI Assistant | 14 | 49 | 103 | 6 |
| Unassigned | 9 | 10 | 13 | 9 |
| Referral | not displayed | not displayed | 4 | not displayed |
| Organic Search | not displayed | not displayed | 3 | not displayed |

These are literal UI rows, not a reconciled accounting partition. In particular,
28-day channel rows total 665 against the displayed report total 657; December
rows total 183 against 174. The 7-day rows total 335 against 326. Preserve these
differences (90-day rows also total 1,311 against 1,304) rather than correcting
the provider figures or claiming a cause.
The UI's Organic Social share was 82.80% for 28 days and 90.49% for seven days.
No new analytics investigation or implementation is authorised by the discrepancy.

The 28-day source/medium table displayed facebook/social 217 sessions,
facebook.com/referral 190, m.facebook.com/referral 76, lm.facebook.com/referral 51,
l.facebook.com/referral 7, en-gb.facebook.com/referral 1 and
mobile.facebook.com/referral 1: 543 displayed Facebook-source sessions, versus
544 on the channel row. chatgpt.com/ai-assistant displayed 49 sessions. These
source rows have differing engagement (facebook/social 45.16%, facebook.com
18.42%, m.facebook.com 1.32%); no causal explanation is established.
The existing social_publishing campaign reported 217 sessions/98 engaged
sessions/45.16% engagement/24s per session. It is not verified as the Safestore
campaign. Known QA/operator use exists in the accepted project history, but the
exact internally generated traffic and internal-exclusion configuration are
UNKNOWN. Direct, desktop and ChatGPT traffic must not simply be declared wholly
internal or wholly independent readership.

28-day devices, active-user denominator: mobile 415 (73.19%), desktop 135
(23.81%), tablet 17 (3.00%). Mobile produced 215 engaged sessions, desktop 24,
tablet 3. Device counts do not establish unique independent human readership.

Top 15 article landing pages by 28-day sessions, excluding homepage, guides and
(not set); these are sessions beginning on the article, not page views:

| Article | Sessions | Active users | Avg engagement/session |
| --- | ---: | ---: | ---: |
| Crewe cattery redevelopment/convenience store | 80 | 78 | 21s |
| Crewe regeneration plans taken to No 10 North | 78 | 74 | 31s |
| Reaseheath illuminated Christmas tractor parade, Nantwich | 70 | 68 | 23s |
| Wilmslow Tavern GBP270k investment/reopening | 56 | 50 | 12s |
| David Lloyd near Nantwich/100 proposed jobs | 50 | 49 | 15s |
| Two Cheshire markets/Britain's Favourite Market 2027 | 42 | 42 | 19s |
| Macclesfield town-centre flats left vacant | 27 | 27 | 14s |
| Vendeze farm shop, former Knutsford bank | 25 | 23 | 12s |
| Knutsford M6 services survey | 18 | 18 | 1s |
| Wilmslow Christmas lights programme | 18 | 17 | 11s |
| Booths Park GBP1.6m revamp | 17 | 17 | 13s |
| Wilmslow primary school/British Sign Language | 12 | 12 | 1s |
| Speedy Freight customer-service award | 12 | 12 | 9s |
| Hickory's Smokehouse Poynton refurbishment | 10 | 10 | 1s |
| Knutsford Santa parade | 9 | 9 | 8s |

Exact canonical landing paths and report dates are in the preserved top-25 report
observation; titles above are concise identifiers, not new headline edits.
December's Crewe regeneration 78 and Reaseheath parade 70 sessions account for
148/174 sessions (85.06%), not 148 unique people. Need Golf had four 28-day
landing sessions (43s average) and the Bank of England rate article eight (1s).
Local business, planning and practical community stories dominate this observed
landing list. Publishing volume, exposure and reliable full-category engagement
denominators are unavailable: do not declare Local/Business/Finance/AI & Tech
effectiveness from these raw totals or change the 40/40/20 strategy.

GA4 recorded no key events or revenue in these reports. Its 28-day generic click
event was 15 events/13 users, form_start 14/one user, social_click one/one and
sponsored_placement_click one/one. Generic clicks are not established affiliate
merchant clicks; form starts are not signups or enquiries. Absence of a signup
key event is not proof of zero acquisition. Backend signup reporting remains
authoritative; no conversion instrumentation was added or changed.

### Google Search Console — stored evidence, no new indexing request

Authenticated domain property. Page-indexing report last updated 30 November,
so these are delayed report counts, not a live URL census:

| Metric | Accepted 27 Nov baseline | Observed 4 Dec report |
| --- | ---: | ---: |
| Indexed | 1 | 1 |
| Crawled, currently not indexed | 1,418 | 1,059 |
| Discovered, currently not indexed | 522 | 518 |

Other report reasons: noindex 125, not found 3, redirect 3, alternative proper
canonical 2, soft404 zero and Google-chose-different-canonical zero. Reasons sum
to 1,710 not-indexed URLs. The reductions of 359 and four are not evidence of
indexing success: indexed remains one; URL churn/reporting changes are not
investigated or assigned a cause here.

Web search performance, report last updated 3.5 hours before observation:
28 days actually 4 November–1 December: zero clicks, 95 impressions, CTR 0%,
average position 90.9. Three months actually 2 September–1 December: zero
clicks, 352 impressions, CTR 0%, position 82.9. These are not GA's end-3-December
windows, nor a precise 90-day GSC comparison. Only the homepage appears in the
28-day pages table (95 impressions, zero clicks). Leading 28-day queries:
cheshire 52 impressions, malware cheshire 23, chechire 4, cheshire news 2,
chesire 2, cheshire newspaper/cheshire today/cheshire online/ch2 4hu/cheshire
times one each, all zero clicks. There were 14 visible query rows overall;
anonymised query coverage need not reconcile to impression totals. Query text
alone is not evidence of a security incident. No crawler diagnosis was repeated.

Sitemap table: sitemap.xml Success, submitted/read 10 November, 526 discovered
pages; news-sitemap.xml Success, submitted 12 July, last read 30 November,
nine discovered pages. No sitemap was submitted or resubmitted.

The scheduled 4 December stored inspection of
`https://cheshiretoday.co.uk/guides/best-virtual-office-services-small-business-uk`
was completed: URL is not on Google; Page is not indexed: URL is unknown to
Google. No referring sitemaps detected, no referring page, last crawl N/A,
crawl/page-fetch/indexing permissions and declared/selected canonicals N/A.
N/A is unavailable stored evidence, not a confirmed technical prohibition.
The 27 November request is not proof of indexing; no request, live test or
rendering investigation was repeated. This trial has not demonstrated indexing
success as of the stored observation.

### Affiliate, newsletter and advertising observations and access limits

Awin's official dashboard opened to its sign-in screen. Owner-local sign-in was
requested without credentials; not restored during the completed evidence
collection. Current joined programmes, Safestore clicks, transactions/qualifying
leads, pending/approved/declined commission and payments are therefore UNKNOWN,
not zero. Historical approval/inventory and the zero pre-promotion baseline do
not establish current status. No programme application or merchant link click.

The self-storage guide had ten sessions/nine active users/nine new users and 3s
average engagement per session in both 6 November–3 December and the isolated
27 November–3 December window. Its path is
`/guides/best-self-storage-services-uk-home-business`. Those are guide landings,
not proven campaign-attributable visits, affiliate outbound clicks, leads or
revenue. The exact previously recorded campaign UTM URL was not recovered in the
permitted records; no replacement or generic social_publishing attribution was
invented. Ten unattributed visits are too sparse to conclude commercial failure
or justify paid promotion, programme changes or guide redevelopment.

Admin authentication had expired to the existing login screen. Owner-local
sign-in was requested; no bypass or credential extraction. Genuine newsletter
acquisition since the prior review and from 1 December, current signup-funnel
outcomes, current external advertising enquiries and current paid placement
counts are UNKNOWN. No subscriber list/census/cleanup or provider suppression
query was run. No test signup or newsletter send occurred.

Existing code/report-contract review establishes the safe future interpretation,
not fresh production counts: signup_funnel.available=false means unavailable;
created is a new public-signup record, existing is a repeat attempt (including
inactive addresses), not a reactivation. Created/(created+existing+failed) is
the funnel conversion denominator; invalid-validation requests are excluded,
best-effort reporting may undercount and there is no historical backfill or
test-exclusion guarantee. Public-route organic_website denotes route, not
verified human identity. Imports/reactivations and a test-excluded December
cohort cannot be inferred from this aggregate. The existing weekly summary
does not provide arbitrary historical newsletter date windows. Do not call the
payment-status GET as a read-only report: it can update records/send confirmation.

Stripe remained authenticated. Fresh Home overview All time (23 January–4
December 2026) showed GBP0.00 gross volume, GBP0.00 net volume, GBP0.00 balance
and Payments No data. The prior rolling-seven-day overview also showed gross
and net GBP0.00, including current-day time, and the Transactions page presented
its empty initial collection state. This establishes no recorded Stripe revenue
in the displayed account, including December to observation, not the absence of
off-platform cash/invoicing or all external commitments. Historical Workbench
output already present in the tab was not treated as a fresh query/result.
Current standard Checkout-session counts were not freshly established and
remain UNKNOWN; no Checkout/payment-status request or charge was created.

Compare the preserved 29 November readiness snapshot only within its scope:
then zero external enquiries were seen, four active house-guide placement rows,
six expired rows and no live paid customer campaign; two historical GBP49
internal-test sessions were expired/unpaid, zero open sessions then. Those are
not four paying advertisers or current session counts. Current enquiry/campaign
changes and external-vs-test classification await authenticated existing reports.
The packages remain GBP15/29/59 per 30 days, no VAT currently charged, upfront,
no automatic renewal, no price change. No house/test activity counted as revenue.

### Commercial interpretation and next seven days (recommendations only)

December MTD has 159 active users, 174 sessions, seven returning users and 76
engaged sessions over three complete days. Stripe revenue is GBP0; affiliate
revenue and genuine newsletter acquisition are UNKNOWN. No explicit agreed
December numerical traffic, acquisition or revenue target was located, so
on/off-target status is UNKNOWN. The earlier aspiration of ten paying local
businesses has no verified December deadline and direct outreach is deferred;
it is neither current customers nor a revenue achievement.

1. Prioritise evidence-led, genuinely new follow-ups on the successful Cheshire
   business/planning/community themes, with useful existing contextual links.
   Normal editorial work only; preserve 40/40/20 and avoid recycled non-updates.
   Distribution preparation remains in the separate Facebook project.
2. Use the existing newsletter destination and consent-preserving signup options
   in appropriate editorial journeys; after owner-local Admin access, inspect
   existing created/existing/failed aggregates before claiming acquisition gains.
   No form redevelopment, tracking project, test subscription or cleanup.
3. Complete owner-local Awin access and recover the original promotion tracking
   record, then compare actual Safestore merchant clicks/leads/commission with
   the zero baseline. Keep it a small organic observation, with no artificial
   clicks, paid promotion or new programme. Continue stored indexing observation
   without another request or broad SEO development.

Highest-value content action: commission one useful, verified follow-up to a
high-performing local business/planning story, not more discretionary development.
Immediate evidence dependency for a complete revenue/acquisition conclusion is
owner-local Awin/Admin sign-in; inaccessible sections are not certified passes.

Peirce's numerical review confirmed weekly growth calculations, denominator and
retention caveats, source/channel non-reconciliation, sparse campaign evidence
and the distinction between Stripe revenue and unknown off-platform receipts.
Gauss confirmed the preserved-record/target limitations. The primary reconciled
their findings against actual saved dashboard observations; no inferred figures
were substituted for unknowns.

No implementation, database mutation, subscriber change, artificial click,
newsletter send, indexing request, test, build, commit, push or deployment.
No scheduler-development worktree accessed. Original unfinished-work status and
protected .git index/config hashes remain identical to the task-start identities.
Only this append changes the release worktree. Discretionary development remains
frozen; preserve accepted website/category/header/sharing/Admin/image functionality,
seven-day Top Stories freshness, strict newest-first Latest, existing advertising
and 40/40/20. Scheduler remains operationally ACTIVE as last verified 3 December;
it was not freshly rechecked through the expired Admin session or reconfigured.
QA-OPS-001 remains HIGH OPEN. Preserve the unresolved 22 November batch-3
qualification, deferred security findings and physical-iPhone acceptance limits.
Commercial review completed with the explicit dashboard-access and attribution
qualifications above; no follow-on investigation or operational action executed.

## 4 December 2026 — Stage 1 manual location assignment pre-flight HOLD

Owner authorised a bounded manual-location accuracy correction, conditional on
article-specific verification and preserving existing town-hub routing without
an unapproved new data model or routing-semantics change. Reused the completed
geographical source/history review; did not repeat the complete investigation.

Release checkout remains detached at accepted production commit
`6b424518810daf147ac18ea7f779af13f0649638`, parent
`e12949a648c980f3d86555b2562fef7759bf2e45`. The pre-existing sole working-tree
change was documentation; staging empty. Accepted Render identity remains
`dep-dc8j814s728c73882l10`; no fresh deployment/operational audit was attempted
as part of this stopped implementation pre-flight.

Two mandatory gates are not satisfied:

1. The four owner-supplied article examples are not identifiable from the
   available messages, attached-item inventory (empty) or targeted preserved
   geographical evidence. Town names alone do not identify article records.
   Requested the four exact URLs/screenshots rather than choosing plausible
   articles. Their complete content, original-source evidence, exact stored
   location/priority_location/tags and current displayed location remain
   UNVERIFIED. No production records were read or modified for guessed examples.
2. The existing contract conflates article place display and hub membership.
   ManualArticleCreate permits only ten location slugs; Nantwich, Alsager,
   Handforth and arbitrary smaller villages are not accepted values. Named
   town hubs query exact equality on location, not priority_location.
   Homepage card adapters and article badges use location as visible geography.
   Storing nantwich instead of crewe would therefore lose existing Crewe-hub
   membership; retaining crewe would not provide an accurate Nantwich badge.
   Expanding the allowlist alone does not resolve this conflict.

Actual current sources: backend/server.py ManualArticleCreate /
SUPPORTED_ARTICLE_LOCATIONS / normalise_manual_article_location (608–649),
_article_matches_public_location_hub (4813), get_articles_by_location (4899),
update_article (10034–10073); frontend/src/pages/HomePageV1.jsx toCard (99–107),
frontend/src/components/CompactArticleCard.jsx (69–70), and
frontend/src/pages/ArticlePageV2.jsx article badge (1254).

priority_location is an existing priority/catchment value, not evidence of the
primary geographical subject. The update endpoint currently writes it equal to
location; it cannot preserve hub membership after a precise location change
because hub queries do not consult it. No separate supported primary/display
place editor/API contract was established. Reusing general tags or a derived
frontend town property as a newly authoritative field would introduce new
semantics, not safely reuse the current contract. Countywide and national
clear/omitted behaviour also need explicit treatment: current omission invokes
detection, while the countywide hub selects null/missing location rather than
the manually accepted cheshire-general slug. No unrelated correction was made.

Existing manual override preservation remains a confirmed separate defect: the
shared editor does not load/send location, and the backend can recalculate or
clear it during unrelated edits. OpenAI drafts and Manual Review reuse this
editor. A preservation-only correction could be bounded separately, but would
not fulfil the authorised precise-place/catchment separation objective. No
partial candidate was created under an inaccurately claimed Stage 1 PASS.

Peirce independently confirmed the contract HOLD from source. Within unchanged
contracts, accurate specific-place prose and the old routing-area value can
coexist, but that does not deliver an accurate structured location badge.
For precise structured display while retaining existing hub behaviour, obtain
owner approval for a separate precise-place contract, leaving location routing
unchanged. Alternatively, deriving hubs from precise places changes routing
semantics and requires separate approval. No option is implemented here.

HOLD before runtime edits, tests, builds or Safari candidate verification.
Requested inert-fixture coverage and visual acceptance remain NOT RUN, not
failed or passed. No manual article, draft, Manual Review, Archive or automatic
assignment behaviour changed. No provider call, dependency, bulk update,
regeneration, commit, push or deployment. No suspended scheduler worktree access.

All 519,002 pre-existing documentation bytes remain the exact prefix, SHA-256
`09b1d5f70395b10427d38b165f51fb154ca64260038bdcd783f02376027dcc37`;
before-copy preserved at
`/private/tmp/ct-manual-location-stage1-PROJECT_STATE.before.md`.
Preserve existing release/visual/regression evidence, original unfinished work,
public layout/navigation/category/sharing/pagination/SEO/advertising behaviour,
40/40/20 and all publication safeguards. Discretionary development remains frozen
outside separately approved bounded corrections. Scheduler remains operationally
ACTIVE as last verified; no fresh state claim or configuration change.
QA-OPS-001 remains HIGH OPEN. Preserve the unresolved 22 November batch-3 and
other outstanding operational/security/physical-device qualifications.

## 4 December 2026 — live Safari geographical examples identified; contract HOLD retained

Owner instructed using Mac Safari to identify affected articles rather than
requiring the four original examples to be resent. Safari access succeeded.
Selected four current representative published articles from the refreshed live
homepage; these are not claimed to be the unidentified original four. Read their
complete published text and each linked original publisher article. Used only
ordinary read-only Safari navigation, existing search and four individual public
detail-API GETs. No Admin save, AI call, database query or record correction.

The article-example evidence gap is now resolved for this representative sample.
The precise-place versus exact town-hub routing contract HOLD is NOT resolved.
No runtime implementation is authorised by this evidence update alone.

| Current article | Verified geographical subject | Detail API location | Detail API priority_location | Actual presentation |
| --- | --- | --- | --- | --- |
| Alsager mum-of-three / Little Daydreamers, `6b1105e9e1e5541a047de18e` | Glebe Farm, Astbury, near Congleton; Alsager is the founder's residence, not the venue | key absent | key absent | Article header has Local only; homepage More Stories shows Local / Cheshire |
| Manor View 1,100-home proposal, `6b115a42ad462dd7733df8b7` | Alsager, land between Hassall Road and Dunnocksfold Road | key absent | key absent | Article header has Local only; homepage Latest and Business cards show Local / Macclesfield |
| New commercial lettings, `6b10087f25865082a660013c` | Nantwich town centre, including High Street and Beam Street | explicit null | explicit null | Article header has Local only; homepage Business card shows Local / Cheshire |
| Home Bargains festive closures, `6b115a23ad462dd7733df8ae` | Countywide Cheshire coverage of a UK-wide chain closure; not exclusively Chester | chester | key absent | Article header and article More Stories show Local / Chester |

Exact detail-response tag arrays:

* Little Daydreamers: ["Nub News", "Local News"].
* Manor View: ["Nub News", "Local News"].
* Nantwich lettings: ["Nantwich News", "Local News"].
* Home Bargains: ["Chester Standard", "Local News", "Chester"].

All four responses have scope=cheshire. The first two and Home Bargains have
ai_rewritten=true and is_rewritten=true. These flags do not establish exclusive
provenance or rule out every historical human intervention. Nantwich lettings
has manual_edited=true, manual_edit_protected=true, manual_edited_at
2026-12-02T12:34:10.105294+00:00, ai_rewritten=false and archived=false. It is a
confirmed manually edited example. No before-image was examined to establish
its earlier location, so do not claim this edit is proved to have removed a
previous Crewe or Nantwich assignment. Its present nulls are consistent with
the already confirmed omission/redetection save behaviour, not proof of its
specific historical transition.

The source comparison is substantive rather than headline-only:

* Little Daydreamers: both complete articles place the opening at Glebe Farm in
  Astbury near Congleton. The founder's Alsager home and the Alsager Nub publisher
  identity must not determine the venue's primary geographical label.
  Original source:
  `https://alsager.nub.news/news/local-news/alsager-mum-of-three-to-open-new-imagination-based-childrens-role-play-village-316773`.
* Manor View: both complete reports identify Alsager and the land between the
  two named roads; Cheshire East is the planning authority, not a replacement
  town label. Original source:
  `https://alsager.nub.news/news/local-news/developer-submits-plans-submitted-for-up-to-1100-new-homes-at-manor-view-in-alsager-317084`.
* Nantwich lettings: both texts concern Nantwich retail premises. The original
  reporting also mentions an existing retailer trading in Whitchurch; that
  background does not relocate the Nantwich development. Original source:
  `https://thenantwichnews.co.uk/2026/12/02/new-lettings-signal-confidence-in-nantwich-town-centre-says-property-firm/`.
* Home Bargains: the full original report lists 19 Cheshire branches across
  multiple towns and describes the wider UK closure. Chester/Chester Standard
  framing does not make Chester the exclusive geographical subject of the
  published countywide story. Original source:
  `https://www.chesterstandard.co.uk/news/26785062.home-bargains-close-19-cheshire-stores-boxing-day/?ref=rss`.

Keep three mechanisms distinct:

1. Missing/null location can become an unverified Cheshire display fallback.
2. The homepage article-list response can supply transient catchment detection:
   Manor View visibly shows Macclesfield there despite absent location keys in
   its detail response. Do not report Macclesfield as this record's stored value.
3. A stored feed/routing assignment can be over-specific for the actual story:
   Home Bargains carries location=chester and the Chester tag despite countywide
   coverage. Do not infer that every wrong display has the same cause.

Source compatibility check: backend/server.py get_article (5961) calls the
unprojected lookup helpers (16966/17007) and removes a defined set of internal
fields, not location/priority_location/tags. Thus absent and null geography keys
remain distinct in this response contract. This was an existing detail-API
observation with source reconciliation, NOT independent direct database access.
The list/homepage normalisation at 5790 is separate and must not be substituted
for raw stored-geography evidence.

Additional visible-only samples showed national/China/US technology stories with
Cheshire card labels. Their full original sources and records were not assessed
as additional complete cases. Existing header search returned no visible results
for Handforth; this does not prove absence from the database or historical site.
This bounded purposive sample is not a census and cannot establish that most
articles, or any particular percentage, have the problem.

Actual Safari screenshots and article/source observations are preserved under
`/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/manual-location-stage1-20261204/safari-evidence`.
The incorrect-page/find-state capture `homepage-manor-view-card.png` is excluded;
use `homepage-manor-view-card-verified.png`. No conceptual image, CSS experiment,
response interception, application-state replacement or layout change was used.
Peirce independently reconciled the reported values, missing/null distinction,
manual-history limitation and transient-display versus stored-geography evidence.

Recommendation remains a separately approved separation of verified precise
place from unchanged routing identity, with explicit manual-change/clear/omit
semantics. Do not relabel villages as catchment towns, repurpose priority_location
as primary-place proof, expand the allowlist alone, or run historical backfill.
The existing Stage 1 contract HOLD remains; no automatic assignment change or
partial implementation. No tests/builds/commits/pushes/deployments or production
record changes. Preserve existing visual presentation and all accepted functions,
40/40/20, original unfinished work and suspended scheduler worktrees.

All 524,327 previous documentation bytes, SHA-256
`6f1cae3476e757cfd44a3177dc73afc9360b6d3004209faf5f9f8c3b516be1c1`,
remain this append's exact prefix; the before-copy is preserved in the same durable
review directory. Scheduler remains operationally ACTIVE as last verified, not
freshly checked or reconfigured here. QA-OPS-001 remains HIGH OPEN. Preserve the
unresolved 22 November batch-3 and all outstanding operational/security findings.

## 4 December 2026 — primary-location local candidate; visual-evidence HOLD

Owner approved the separate optional primary_location confirmation contract and
seven-runtime-file implementation. Reused the accepted four-article/source
investigation; no production article was changed or re-investigated. Detached
release HEAD remains 6b424518810daf147ac18ea7f779af13f0649638. Actual Safari
Render observation confirmed that exact commit Live on
dep-dc8j814s728c73882l10, with no newer deployment displayed. No deployment,
commit, push, migration, backfill, AI request or dependency change occurred.

Candidate runtime scope is backend/server.py; AdminDashboard.jsx;
utils/articlePrimaryLocation.js (new); HomePageV1.jsx; CompactArticleCard.jsx;
homepage/TopStoriesGrid.jsx; ArticlePageV2.jsx. Ten directly relevant test files
are new/updated. No other runtime file changed. Public CSS/classes, image frames,
article heroes, card arrangements, routing predicates, retrieval bounds,
category identities, SEO and commercial functionality remain unchanged.

Stored primary_location has kind (place/countywide/national/multiple), bounded
plain-text label, confirmation=manual and status=confirmed/needs_review. Input
requires explicit confirm:true; stored status/confirmation cannot be round-
tripped as fresh confirmation. Missing, explicit null and omitted update fields
remain distinct. Omission preserves; null deliberately clears. Public badges
display only valid confirmed manual values, otherwise category-only without a
location separator or catchment/publisher/Cheshire fallback. Existing unassessed
records are not backfilled. LeadSection's default card variant has no locality
badge; it remains unchanged rather than adding a new display surface.

The shared editor loads existing geography, supports confirmation/correction/
clearing and keeps confirmation tied to final title, trimmed intro, complete
body, source URL and chosen geography. Changing these after ticking confirmation
unchecks it. OpenAI draft preparation remains non-persisting; no automatic
semantic assignment was added. Unrelated saves preserve confirmation and the
existing location/priority_location/geographical tags. Omitted routing on update
no longer invokes redetection; explicit supported routing commands retain their
existing semantics. Omitted force_live preserves its existing value.

All four inspected existing persisted-text writers are in server.py: shared
Admin update, regenerate-recent-content, regenerate-content and clean-content.
They atomically retain the previous location label as needs_review when final
evidential text/source changes without reconfirmation. Snapshot-conditioned
writes include the old primary state and publication/routing fields, preserve
missing versus null, reject races and never retry blindly. Admin-only transient
SHA-256 revisions prevent already-stale editors overwriting newer records. They
are not persisted, publicly projected, logged or merged into optimistic payloads.
Old open editors without a revision must reload (409), not bypass this safeguard.
No additional query is required; existing indexed identity and fetched page are
reused. Initial imports remain creation-only and cannot manufacture confirmation.

Existing Archive limitations remain: legacy main-collection records can use the
supported shared update; archived_articles-only saving is not newly enabled.
Manual Review confirmations and restore safeguards remain. Server readback wins
for saved geography/revision, and restored-row removal recognises both stored
custom identity and the original Mongo-based editor identity.

Final targeted verification: 219 backend PASS, two legacy preservation assertions
deselected; 191 frontend PASS across eight suites; frontend production build
successful. The two old assertions compare to 23079ccc rather than the accepted
production checkpoint and include superseded image/homepage implementations.
They were not rewritten to conceal this qualification. New strict preservation
checks compare current retrieval/hub functions and homepage against 6b424518,
allowing only approved primary-location projection/display substitutions. Four
example fixtures confirm Astbury, Alsager, Nantwich and Cheshire-wide without
changing hub membership. Tests cover omission/null/clearing, validation, final-
text reconfirmation, stale revision/race rejection, maintenance invalidation,
explicit routing, images, Manual Review identity and archive-only 404 behaviour.
Known dependency/deprecation/test-harness warnings remain; no unrelated repair.

Peirce's final functional source review PASS followed fixes for tag-list snapshot
mutation and Unicode code-point validation parity. Gauss's frontend source PASS
followed the Manual Review identity fix and its failed-refresh regression. Gauss
independently inspected actual 1440px dark Safari: fieldset/control readability
qualified PASS, lower dialog/footer not fully observed. Primary actual Safari
checks covered Admin controls at 390px light and 320px dark, confirmation becoming
unchecked after an inert title edit, verified article/More Stories labels at
390px light, category-only article badges at 320px dark, the matching accepted
baseline article and verified homepage Hero/Top Stories. All used loopback-only
inert fixtures with identical before/after inputs, not production editing.
Fixture photographs/body/dates are QA content, not a fresh source verification.

Visual acceptance remains INCOMPLETE: actual images were displayed in the chat,
but saving PNG evidence failed (screencapture could not create an image from the
display, including the approved elevated attempt). Native Screenshot access timed
out; Terminal computer control was denied and was not bypassed. No saved PNG or
complete durable before/after gallery is claimed. Preserve the candidate and HOLD
commit readiness until durable evidence/remaining visual acceptance and owner
approval. Do not repeat tests/builds merely to resume those visual checks.

Verification logs, inert preview and before-document are preserved under
/private/tmp/ct-primary-location-20261204; durable checkpoint copies are intended
for Downloads/CheshireToday-Visual-Reviews/primary-location-20261204. The fixture
audit observed 47 read requests, zero blocked write attempts and zero production
writes. No real subscription, publication, maintenance or article save was made.

All 532,033 pre-existing documentation bytes remain the exact prefix, SHA-256
7ca781d462cd68f60ec12faab9fe382a7fc08064cc676b4ef4343aec84e93e02.
Original unfinished-work status and protected index/config hashes remain identical.
No suspended scheduler worktree accessed. Scheduler remains operationally ACTIVE
as last verified, not freshly checked or reconfigured here. QA-OPS-001 remains
HIGH OPEN. Preserve 40/40/20, all accepted website/Admin/advertising safeguards,
the unresolved 22 November batch-3 qualification and outstanding security and
physical-iPhone findings. Discretionary development otherwise remains frozen.

## 4 December 2026 — primary-location visual evidence complete; owner approval pending

Owner accepted the completed primary-location implementation and technical
verification and authorised only completion of visual evidence. The exact seven
runtime files and ten test files remain byte-identical to the approved manifest.
No tests or build were repeated. The saved candidate build is unchanged, asset
manifest SHA-256 4856f2f7c76e4da7a2b7f0f5af53f002ccc5e96fff379d67493cca0fc6dfda2f.
Release HEAD remains 6b424518810daf147ac18ea7f779af13f0649638; staging empty.

The screenshot-export blocker is resolved using the documented Safari capture
API and saving its original JPEG bytes to permitted temporary storage, followed
by an authorised durable copy. No display-permission change, Terminal bypass,
image generation, image modification or runtime correction was needed. Fifty
actual Safari screenshots are preserved under
Downloads/CheshireToday-Visual-Reviews/primary-location-20261204/screenshots.
gallery.html provides 22 before/after pairs and six workflow/example captures.
screenshot-manifest.json records each file's dimensions, size and SHA-256.
All 50 copies match the original capture bytes; total 19,220,314 bytes, tree
SHA-256 3db4a9b30ebdbb59dbaf72f15673191853255c55ab2babedaa4f133a1a258846.

Used the existing accepted baseline and candidate builds with isolated inert
fixtures only. The QA wrapper adds explicit missing, null, review-required and
historical-date scenarios without changing compiled application files. Actual
CSS viewports: 320px/390px mobile-responsive and 1440px desktop. Desktop frames
are displayed at 0.78 scale solely to fit the Mac window; mobile frames at scale
1. Before/after inputs and viewport dimensions match within each comparison.
All captures are Mac Safari, NOT physical-iPhone acceptance.

Coverage includes shared Add/Edit primary-location controls; stored confirmation,
unassessed and needs_review states; deliberate confirmation and pre-save clearing;
Astbury, Alsager, Nantwich and Cheshire-wide; homepage Hero, Top Stories and Latest;
article badges and main More Stories; historical category-only badges; light and
dark appearance; and 320px lower controls and Update/Cancel footer. The cleared
public fixture uses explicit null. No actual article save, subscription, AI call
or operational action was submitted. Fixture dates/images/body are QA content,
not new original-source reporting or corrections to production records.

Primary and independent visual review found no blocking new spacing, orphan
separator, alignment, headline-wrapping or control-overlap defect. Category-only
badges retain the category line without an empty geography row. Existing image
frames, metadata alignment, headline clamping, typography, advertising and
newsletter positions remain. No accepted photographic/layout trade-off was
reopened. Long input values/placeholders retain normal input scrolling; no
claim that every character is simultaneously visible in a narrow input.

Gauss independently inspected the numbered capture set. A first desktop More
Stories capture landed on the sidebar; it was replaced with the actual complete
main-card row and re-reviewed. The 320px fieldset/status, lower controls/footer
and Alsager capture were also completed/cleaned. Final visual PASS: 50-image
gallery ready for owner approval, no blocking defect or mandatory retake. This
is screenshot/visual evidence, not a new functional, geographical or routing
certification; those retain the already accepted technical/source evidence.

Peirce independently confirmed both excluded historical-baseline assertions are
obsolete for this candidate, not evidence of an active regression. Their baseline
is 23079ccc317b2a77455dbf8f568fcbb9c1f0163d. Accepted production 6b424518 already
differs through effective-date candidate retrieval (b69fc84), image-dimension
projections (9bb8e5e), freshness, deduplication and responsive/image work. The
seven protected server functions and search branch remain unchanged. Against
6b424518, candidate HomePageV1 is byte-identical after reversing exactly three
approved display substitutions; six routing/retrieval functions are AST-identical
apart from eight primary_location projection additions. Current additions are
projections only. Existing preservation-test normaliser limitations remain
documented; no assertion was rewritten or test rerun to conceal the failures.

Preserved-build identity was checked read-only through source maps: all five
existing baseline frontend runtime files match Git 6b424518; all five candidate
files plus the new helper match approved current source. Each appears once and
its corresponding bundle references the map. Main bundle identities are baseline
b5585b54 and candidate 9185a635. This source-map comparison is not an additional
build/test run or independent network-level certification of screenshots.

Retain the original 219 backend PASS/two legacy deselections, 191 frontend PASS,
successful production build and functional reviews. This visual-only task ran
zero tests/builds and made no runtime/test changes, database writes, production
article edits, migrations, AI calls, commits, pushes or deployments. The previous
HOLD manifest is preserved as evidence-manifest.before-visual.json; the updated
manifest retains implementation hashes and records the completed visual gate.
All 539,068 pre-existing documentation bytes remain this append's exact prefix,
SHA-256 f4c48e286b9564bcfdcebaf25a2397e0405906d4dc6cc15e927123e13ffaaacc;
PROJECT_STATE.before-visual.md is preserved in the same durable review directory.

Visual-evidence HOLD is resolved. Await final owner visual approval before any
commit preparation/release action. No commit, push or deployment is authorised
by this checkpoint. Original unfinished work and protected Git metadata remain
unchanged; no suspended scheduler worktree accessed. Preserve 40/40/20, all
accepted website/Admin/SEO/commercial safeguards and the unresolved 22 November
batch-3 qualification. Scheduler remains operationally ACTIVE as last verified,
not freshly inspected or changed. Physical-iPhone acceptance remains outstanding.
QA-OPS-001 remains HIGH OPEN. Discretionary development otherwise remains frozen.

## 4 December 2026 — primary-location release pre-flight HOLD; no push

Owner visually approved the primary-location candidate and authorised its bounded
18-file local commit and subsequent release. Local commit is
12812dc641925dd14c9792fe61f36c3e147334bf, parent
6b424518810daf147ac18ea7f779af13f0649638, subject
"Separate verified article locations from geographical routing". This is the
new primary-location implementation, not a repeat category-consistency release.

At the 11:49 UTC release pre-flight, exact HEAD/parent and all 18 committed and
working candidate SHA-256 hashes matched the accepted evidence manifest. Worktree
was clean and staging empty before this documentation append. Origin remained
git@github.com:julian07891-cmyk/cheshiretoday-migration-.git. A fresh authenticated
git ls-remote confirmed full-scrape-prod still at the expected production parent
6b424518810daf147ac18ea7f779af13f0649638. The sandbox DNS failure was resolved by
the authorised network-capable read; no remote mutation was attempted.

Actual Safari reacquisition failed twice with cgWindowNotFound. Consequently
current Render Live source/deployment, Auto-Deploy, conflicting deployment status,
Admin authentication and mandatory active newsletter/article-generation evidence
remain UNKNOWN for this release attempt. No authenticated activity request or
live acceptance was possible. The previously accepted production observation was
6b424518810daf147ac18ea7f779af13f0649638 on dep-dc8j814s728c73882l10; it was NOT
freshly verified here. No current operational-idle or scheduler-state claim is made.

Release verdict: HOLD before push. No push, manual/automatic deployment trigger,
rollback, production article confirmation/clearing/save, AI call or implementation
change. Resume only after Safari is accessible and all mandatory production gates
are refreshed. If they pass, the approved release remains one normal fast-forward
push of 12812dc641925dd14c9792fe61f36c3e147334bf to full-scrape-prod, followed by
its existing automatic deployment and read-only live acceptance. Do not amend the
approved candidate or require a documentation-only commit/deployment for this HOLD.

All 50 screenshot hashes, gallery/manifest/review evidence, 219-backend-PASS and
191-frontend-PASS logs and successful saved-build identity remain verified intact.
No tests or builds were repeated. Preserve the two obsolete-baseline deselections
and independent reviews, physical-iPhone limitation, offline Astbury/Alsager/
Nantwich/Cheshire-wide fixtures, original unfinished work and protected metadata.
No suspended scheduler-development worktree was accessed. Automatic geographical
assessment and historical article corrections remain unauthorised.

All 545,335 pre-existing documentation bytes remain an exact prefix, SHA-256
4a44016c5c0b2e004430c0cd3bb02c4f5aa996c2d227e97fbfd01c586deed3eb;
before-image: /private/tmp/ct-primary-location-release-20261204-PROJECT_STATE.before.md.
Only this authorised append is uncommitted; staging remains empty. Preserve all
accepted public/Admin/routing/SEO/advertising safeguards and 40/40/20. Scheduler
remains operationally ACTIVE as last verified, not freshly checked or reconfigured
here. Preserve the unresolved 22 November batch-3 qualification and all outstanding
operational/security findings. QA-OPS-001 remains HIGH OPEN.

### 4 December 2026, 11:54 UTC — primary-location release resume; HOLD retained

Owner resumed the approved release without authorising changes to the candidate.
Refreshed local checks confirm HEAD 12812dc641925dd14c9792fe61f36c3e147334bf,
expected parent 6b424518810daf147ac18ea7f779af13f0649638, all 18 approved committed
hashes and 17 working implementation/test hashes unchanged, and empty staging.
Fresh git ls-remote again confirms full-scrape-prod at the expected parent.
The previous HOLD append remains byte-identical and is not amended into HEAD.

Safari again returned cgWindowNotFound. Current Render/deployment/Auto-Deploy,
Admin authentication and production-activity gates remain UNKNOWN, not idle or
passed. Retain HOLD before push; no new deployment or live acceptance claimed.
No push, test/build rerun, implementation, production article change or automatic
geographical assessment. Existing accepted evidence and safeguards remain intact.

All 548,689 previous bytes remain the exact prefix, SHA-256
078103d7b84aeb97a707cb34b7d7fd20b8d62df20702548e2af449819b284be6;
before-copy is /private/tmp/ct-primary-location-release-resume-1154-20261204-PROJECT_STATE.before.md.
Only documentation is uncommitted; staging remains empty. No documentation-only
commit or deployment. Scheduler remains operationally ACTIVE as last verified,
not freshly checked. QA-OPS-001 remains HIGH OPEN; all prior qualifications remain.

### 4 December 2026, 12:10 UTC — Safari restored; Admin authentication HOLD

Actual Safari access is restored. Refreshed Render Deploys verifies expected
production parent 6b424518810daf147ac18ea7f779af13f0649638 Live on
dep-dc8j814s728c73882l10, with no visible competing queued/building deployment.
Settings shows full-scrape-prod and Auto-Deploy On Commit. Compute shows one
configured instance. No deployment, scaling or other setting was changed.

The refreshed existing Admin tab and a fresh /admin tab both show Admin Login,
with no authenticated dashboard. No password was entered or login attempted.
Mandatory current authenticated newsletter/article-generation activity remains
UNKNOWN, not zero or idle. Owner sign-in directly on the Mac is required before
refreshing these gates and proceeding. Do not infer activity from stale records.

Fresh GitHub ls-remote still matches the expected parent. Candidate HEAD remains
12812dc641925dd14c9792fe61f36c3e147334bf; all 18 committed approved hashes and 17
working runtime/test hashes match, with empty staging and only preserved HOLD
documentation uncommitted. No candidate amendment, push, manual/duplicate deploy,
test/build rerun, production article edit or automatic geographical assessment.
Release remains HOLD before push. Prior accepted fixture/visual/review evidence
is preserved; physical-iPhone and other qualifications remain outstanding.

All 550,123 previous documentation bytes remain the exact prefix, SHA-256
7f18aeb007cd35682f75c7a18c8c3b0c6867af93cadb01061cc903a0461ef07a;
before-copy: /private/tmp/ct-primary-location-release-resume-1210-20261204-PROJECT_STATE.before.md.
No documentation-only commit or deployment. Scheduler remains operationally
ACTIVE as last verified, not freshly checked or changed. Preserve the unresolved
22 November batch-3 qualification and all operational/security findings.
QA-OPS-001 remains HIGH OPEN.

## 4 December 2026 — primary-location release Live; qualified Safari acceptance PASS

Owner restored Admin authentication and resumed the already approved primary-
location release. This resolves the preceding access/authentication HOLDs without
removing them, amending the approved commit or repeating the category programme.
Released exact commit 12812dc641925dd14c9792fe61f36c3e147334bf, parent
6b424518810daf147ac18ea7f779af13f0649638, subject
"Separate verified article locations from geographical routing".

Pre-flight refreshed all 18 approved committed hashes and 17 working runtime/test
hashes against the accepted manifest. Only the authorised HOLD documentation was
uncommitted, with empty staging. GitHub full-scrape-prod matched the expected
parent immediately before push. Actual refreshed Safari Render showed that parent
Live, Auto-Deploy On Commit, one configured instance and no competing deployment.
An ordinary Admin reload verified its existing token and reporting reads HTTP 200.

The final authenticated activity snapshot at
2026-12-04T12:27:54.006313+00:00 was HTTP 200, known/ok, active_operations_v1:
article generation, import, maintenance, Daily Brief, Weekly Roundup, manual
newsletter, Admin AI and provider-evidence counters were all zero. Scope remains
process_local/all_instances_covered=false: this is bounded point-in-time evidence,
not a distributed exclusion lock or guarantee that later activity cannot start.
Scheduler read showed running=true, eight jobs, next generation at 18:00 UTC.
No scheduler or other setting was changed.

Executed exactly one normal fast-forward push from 6b424518 to 12812dc on
full-scrape-prod. GitHub post-push and final readbacks both match the full approved
SHA. No force push, second push, manual deployment or duplicate deployment.
Render automatically created dep-dc9b3slg1s2s73af25h0, trigger Auto-Deploy at
4 December 2026 12:28:34 UTC, duration 2m 42s. Its detail page explicitly displayed
Deploy succeeded|Live and exact source 12812dc641925dd14c9792fe61f36c3e147334bf.
The refreshed final deployment list still showed it Live with no conflicting
queued/building deployment. This is a verified Live release, not a build-only claim.

Actual live Safari acceptance used normal desktop plus configured 1440px and
390px responsive views, light/dark appearance. Safari's 75% responsive display
rounding is not physical-device evidence. Bounded checks confirmed:

* Shared Add and Edit dialogs expose the verified primary-story-location fieldset,
  coverage, plain-text label, confirmation, Keep and Clear controls and explicit
  distinction from catchment/town-hub routing. The existing Finance article opened
  with its category unchanged and Stored: not assessed. Controls were readable and
  contained on desktop and 390px; no label or confirmation was changed. Dialogs
  were dismissed without saving. No production confirmation, clearing or update.
* An existing limit=50 Admin read returned 50 records with missing primary_location,
  zero cleared, confirmed or needs_review values. This is a bounded loaded sample,
  not a database census. Confirmed/review-required/clearing states and the Astbury,
  Alsager, Nantwich and Cheshire-wide acceptance examples retain the accepted
  offline technical and 50-image fixture evidence; no record was manufactured
  or modified to create a live example.
* Homepage Hero, four Top Stories, Latest, paired secondary cards and More Stories,
  plus the historical Home Bargains article badge and expanded article More Stories,
  show category-only metadata without an inferred catchment/Cheshire location,
  orphaned geographical separator or empty geography row. Existing category names,
  source labels, county weather and town-page context retain their separate meanings.
* Previously recorded detail-response geography/tag evidence for the four examples
  remains unchanged: Little Daydreamers and Manor View omit routing keys; Nantwich
  lettings has null location/priority_location; Home Bargains retains location=chester.
  All four still lack primary_location. These are bounded API observations, not a
  new direct-database or original-source investigation. No historic correction.
* The existing Cheshire towns control opened /chester. Its first visible article
  remains Home Bargains; the existing page reported 68 matching articles. A separate
  existing limit=20 hub GET was HTTP 200, all 20 routing values were chester and
  included Home Bargains. This demonstrates display/routing separation in the live
  sample, not an all-hub distribution census. Accepted unchanged routing-predicate
  source/regression evidence remains the broader preservation basis.
* Existing seven Admin category filters, loaded-count/selection wording and
  Edit/Social/More presentation remained. Public header, category destinations,
  town navigation, newsletter positions and advertising/from-GBP15 presentation
  remain. The article Share menu exposed device, Facebook, WhatsApp, email and copy
  options; none was executed. Existing image frames, accepted natural-height/
  portrait/horizontal-cropping trade-offs, typography and paired arrangement were
  not changed. No new visible clipping, overlap or horizontal overflow was found.
  Existing Hero/freshness/Latest logic and 40/40/20 were not altered; live publication
  changes are not attributed to this display/confirmation contract release.

Safari accessibility omitted some non-modal article-list controls. Inspector was
used only for read-only DOM observation/scrolling, invoking the existing Add/Edit
buttons, and authorised existing GET diagnostics. No production request interception,
React-state replacement, temporary styling, persistence or operational action.
An unsuccessful Find framing and smooth-scroll framing were replaced by the actual
sections before preserving final captures. Viewport-edge clipping is not claimed
as image-frame cropping or a new defect. Original light appearance was restored.

Gauss independently inspected eight named actual live JPEGs and returned qualified
visual PASS: no orphaned geographical separators, empty rows, newly clipped labels
or malformed layout; fields readable/contained and visible cards/headlines aligned.
The review does not establish functional or physical-iPhone acceptance. The accepted
Peirce/Gauss technical and offline visual reviews remain preserved without reruns.

Post-release authenticated activity at 2026-12-04T12:48:35.137207+00:00 was HTTP 200,
known/ok with all eight covered counters zero and the same process-local limitation.
Scheduler freshly reported running=true with eight jobs: operationally ACTIVE after
deployment, not paused and not reconfigured. Observed /chester desktop root/client/
viewport widths were equal at 1439px in the configured 1440px responsive preview.

Durable release evidence is under
/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/primary-location-20261204/release-20261204.
It contains 23 actual unmodified Safari JPEG captures, seven observation records,
a gallery and release-evidence-manifest.json. The 30 captured/observed files match
their temporary originals byte-for-byte; evidence tree SHA-256
61b5e874e7ee01132371b11ed471d1c5fb0fc76240f06ce7aa2474ec9a5086ea.
The original approved 50 screenshots, their manifest, 219 backend PASS/two obsolete-
baseline deselections, 191 frontend PASS and successful saved build remain intact.
No tests or local builds were repeated; no runtime/test file changed.

All 552,035 prior documentation bytes, including every HOLD, remain the exact prefix,
SHA-256 edeb51809b246fe812f8e380928dc13c02cac2f4df9621aa546891730720d072.
Before-copy: /private/tmp/ct-primary-location-release-success-20261204-PROJECT_STATE.before.md.
Only append-only documentation remains uncommitted; staging is empty. No documentation-
only commit/deployment. Original unfinished-work status and protected index/config
hashes remain unchanged. No suspended scheduler-development worktree was accessed.

Release verdict: qualified PASS for the bounded manual primary-location contract.
Physical-iPhone acceptance remains outstanding. Old editor sessions must reload for
the existing revision precondition; separate archived_articles-only saving remains
the documented unsupported limitation. No automatic geographical assessment, historical
backfill/correction, new AI call, dependency or migration was initiated. Discretionary
development otherwise remains frozen. Preserve all public/Admin/routing/editorial/
commercial safeguards, 40/40/20, the unresolved 22 November batch-3 qualification,
deferred security findings and QA-OPS-001 HIGH OPEN. Stop after reporting this release.

## 4 December 2026 — bounded AI geographical assessment candidate; local, visual approval pending

Owner authorised the advisory-only extension following the completed geographical
design review. Work remains in the detached advertising-7e9f7ca release worktree
at 12812dc641925dd14c9792fe61f36c3e147334bf. Fresh read-only Safari Render evidence
showed that exact source Live at dep-dc9b3slg1s2s73af25h0. No deployment was initiated.
The sandboxed GitHub read could not resolve github.com; no fresh remote comparison
is claimed for this offline task. A future release must refresh its own remote gates.

Exactly five authorised runtime files are changed: backend/server.py,
backend/app/perplexity_service.py, backend/app/rss_service.py,
frontend/src/components/AdminDashboard.jsx and
frontend/src/utils/articlePrimaryLocation.js. Five directly relevant test files
and this append-only document complete the eleven-file candidate. No public card,
layout, category, hub, newsletter, affiliate, advertising or scheduler runtime changes.

Optional geography_assessment is separate Admin-only advice: outcome, nullable
kind/label suggestion, bounded support excerpts/references, incidental locations
and limitations. The server adds producer/model, content digest, coverage,
truncation flags and estimated incremental token range. It cannot create manual
confirmation, change primary_location, routing identities/tags or publication authority.
Public detail excludes both the sidecar and nested review evidence; existing public
inclusion projections/selected-field serializers do not expose it. Manual Review
and Archive Admin projections explicitly retain the optional sidecar.

Existing Sonar article attempts request an OPTIONAL structured suffix after complete
prose. Reporting takes priority; output caps remain 2,000/2,400 tokens. The parser
strips complete or truncated metadata markers before prose cleanup, bounds metadata
to 8,192 characters and handles invalid/deep JSON without discarding usable prose.
The exact legacy string return contract remains unchanged; relevant writers use
the existing structured-result interface instead. No geography-only automatic
request, retry, provider or model change. Main hybrid category/local imports,
short-rewrite Manual Review, regeneration and RSS sync carry results to final writes.
Existing non-AI/search-summary fallbacks remain unassessed. Legacy RSS retains its
2,000-character input and 1,000-token output caps and existing model, explicitly
marking partial coverage rather than implying complete publisher assessment.

Existing OpenAI review/draft/correction responses carry optional assessment metadata.
Saved review retains its 1,200-summary/9,000-body input caps, with honest partial
coverage and no applicable suggestion on truncated input. Draft keeps 1,800/12,000
input and 18,000-source-extract caps and existing correction behaviour. Existing
model/output budgets are not increased. Publisher completeness remains unknown;
URL/citation matches are not evidence that a whole publisher article was read.
Source excerpts can be attributed only to the actual available publisher extract.
URL-only and citation-only article evidence is rejected.

The shared Add/Edit/Manual Review editor provides an explicit cost-labelled
Check with ChatGPT current-editor review, using a thin authenticated preview
endpoint and the existing review helper. It performs no database lookup/write,
source scrape, fact-research chain, rewrite or automatic retry. Complete entered
title/summary/body/source URL is sent within the existing review envelope, or
rejected before calling AI (including body over 9,000 characters). There are no
calls while opening, typing, switching articles or saving. Existing archive-only
saving limitations are not repaired or concealed.

AI suggestions are visibly unconfirmed. Applying only prefills coverage/label;
the manual confirmation checkbox remains unchecked and the existing confirmation/
Keep/Clear save gate remains. Browser SHA-256 must match the server digest for the
exact editor title, summary, body and source URL before display/application.
Preview and draft response ownership covers changed text, newer requests,
switching, close/reopen, manual confirmation and clearing; stale success/error
responses cannot overwrite current work or clear another request's loading state.
The original Admin revision remains unchanged. Material content/source changes
clear old advice atomically, even if a concurrent review inserted it after the
writer's read. Saved reviews carrying assessments use the existing snapshot CAS.
Final binding checks retained article support against the actual final fields;
material cleanup or removed supporting excerpts makes advice unavailable rather
than merely assigning a new digest. Routing and manual confirmation safeguards remain.

Verification used inert fixtures/mocked providers with socket connections blocked:
300 backend tests PASS across the eleven directly affected suites. Frontend six-
suite regression: 142 PASS. After the isolated dark-error contrast correction,
the two affected suites pass 42 cases; this is overlapping, not 184 unique tests.
The four acceptance fixtures are Astbury/Little Daydreamers, Alsager/Manor View,
Nantwich/commercial lettings and Cheshire-wide/Home Bargains. Additional coverage
includes conflict/uncertainty, incidental publisher places, long/partial input,
malformed/recursive/truncated output, missing metadata, stale results, manual
confirmation/clear intent, routing/publication preservation and public privacy.
Two existing maintenance test doubles now expose the structured interface. One
identity-only assertion was corrected to require the already accepted snapshot CAS;
no safeguard was weakened or historical assertion deselected in this candidate.

Necessary production build PASS, output /private/tmp/ct-ai-geography-20261204/build.
Final main JS main.c695d72d.js and Admin chunk 342.1916bfe7.chunk.js; their source maps
match the exact current frontend runtime files. Existing fs.F_OK/Browserslist and
backend framework/gzip warning debt remains; no dependency update attempted.
Estimated incremental metadata overhead remains 300–600 input plus 150–350 output
tokens per existing attempt. These are planning estimates, not measured invoices.
No paid AI request was made. Explicit future manual reviews incur their full call
cost; source retrieval completeness and current Sonar billing remain qualified.

Actual Mac Safari inert before/after captures cover 1440px and 390px light plus
320px dark, explicit review, application with unchecked manual confirmation,
conflicting evidence, unsaved Add Article and pre-call empty-input validation.
Text/buttons wrap within the inspected widths without new horizontal clipping.
Peirce's independent functional source review is PASS after parser, evidence,
binding/race and privacy findings were corrected. Gauss's visual review initially
held the new dark-red validation text; only its dark colour was corrected, with
focused regression/build and actual replacement capture 09. Gauss then returned
qualified visual PASS. Capture 08 is preserved as the superseded contrast-HOLD
comparison, not current acceptance evidence. Other captures are unchanged by the
isolated error-colour correction. This is responsive Mac Safari, not physical-iPhone
acceptance or live-provider geographical accuracy acceptance.

Durable evidence: /Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/ai-geography-20261204.
Nine actual byte-preserved JPEGs, gallery, source/test hashes, build evidence and
review summaries are recorded in evidence-manifest.json. Temporary fixture is
loopback-only on 8178/8179 with external connections CSP-blocked and all real
mutations intercepted. Audit after initial captures: 42 reads, three inert preview
responses, zero blocked real mutation attempts, zero paid calls, zero production writes.
No real article, location, subscription, source record or provider setting changed.

All 560,731 previous documentation bytes remain the exact prefix, SHA-256
85d7be4302933aac60be22f486787ee412ad712627a85df57e64a9c59a35bc34;
before-image is preserved in the durable evidence directory. Original b25bc92
unfinished work remains untouched; index/config hashes are preserved. No suspended
scheduler worktree was accessed. No commit, push, deployment, database mutation,
AI backfill, new dependency, migration or additional infrastructure. Scheduler
remains operationally ACTIVE as last verified, not reconfigured or freshly audited
in this offline implementation. Preserve 40/40/20, the unresolved 22 November
batch-3 qualification and all security/operational findings. QA-OPS-001 HIGH OPEN.

Candidate verdict: technically verified, independent functional and qualified
visual PASS; await owner visual approval. No release authority is inferred.

## 4 December 2026, 14:40 UTC — AI geography release HOLD; Safari/activity gates unavailable

Owner approved release of exact local commit
e1a52259ea63b9cc7102527b8badc4c091521762, parent
12812dc641925dd14c9792fe61f36c3e147334bf, after visual approval and the bounded
eleven-file commit. The preceding candidate-stage wording remains historical.

Fresh local pre-flight verified exact HEAD/parent, all eleven approved file
hashes and committed scope, nine unchanged Safari screenshots, six unchanged
build-evidence files, preserved original index/config hashes, clean release
worktree and empty staging before this authorised documentation-only HOLD append.
The accepted 300 backend, 142 frontend, overlapping 42-test follow-up, production
build and independent reviews were preserved, not rerun. No paid AI request.

At 14:39 UTC a fresh read-only git ls-remote origin refs/heads/full-scrape-prod
returned exactly 12812dc641925dd14c9792fe61f36c3e147334bf, the expected parent.
The origin remains the existing julian07891-cmyk/cheshiretoday-migration- repository.
No remote write occurred.

Actual Safari access failed with cgWindowNotFound. A bounded surface inventory
confirmed Safari is running but supplied no accessible Safari window. No login,
credential extraction, alternate-session substitution or operational UI action
was attempted. Current Admin authentication and mandatory newsletter/article-
generation activity therefore remain UNKNOWN. Render Live state, Auto-Deploy and
absence of conflicting deployments were not freshly verifiable through Safari.
The last accepted production checkpoint remains 12812dc at
dep-dc9b3slg1s2s73af25h0; it is not a fresh Render observation for this attempt.

Release decision: HOLD before push, as explicitly required for any unknown
mandatory gate. No push, manual/automatic deployment trigger, production article
change, automatic confirmation, historical correction or backfill occurred.
Live acceptance and geographical-accuracy observation have not begun.

To resume, restore an accessible normal Safari window on the unlocked Mac, then
refresh every mandatory gate immediately before the already authorised release.
Do not treat this checkpoint as an activity-clearance or deployment-success claim.
Preserve the exact approved commit and this uncommitted append; do not amend the
candidate or create a documentation-only deployment.

All previous 569,619 documentation bytes remain the exact prefix, SHA-256
7e54fd3bfc9a637010698d123e86df95866a48db84e95a9ad451ec965aeeb13a.
Before-image: /private/tmp/ct-ai-geography-release-HOLD-20261204-PROJECT_STATE.before.md.
Only docs/PROJECT_STATE.md is uncommitted; staging remains empty. No suspended
scheduler worktree was accessed. Scheduler remains operationally ACTIVE as last
verified, not freshly queried or changed. Preserve 40/40/20, all operational and
security findings and the unresolved 22 November batch-3 qualification.
QA-OPS-001 remains HIGH OPEN.

## 4 December 2026, 15:13 UTC — AI geographical-assessment release Live; qualified Safari acceptance

Resumed the owner-authorised release from the preceding 14:40 HOLD. That HOLD
and all 572,583 preceding documentation bytes are preserved without amendment;
their SHA-256 is b3337c1f145bb8da4267329822c79ee1c33509dc0d9b65d5d5d9bd2f8698deea.
The exact before-image is retained in the release evidence directory below.

Fresh pre-flight verified approved commit e1a52259ea63b9cc7102527b8badc4c091521762,
parent 12812dc641925dd14c9792fe61f36c3e147334bf, all eleven approved committed
hashes, ten unchanged working implementation/test hashes, empty staging and no
unrelated release-worktree changes. The sole permitted dirty file was the
existing append-only HOLD documentation. Original unfinished work and protected
index/config metadata were preserved; no suspended scheduler worktree accessed.
The original nine screenshots, six build-evidence files and accepted manifest
were verified byte-identical. No tests or local build were repeated.

Actual authenticated Safari verified the expected parent Live in Render,
Auto-Deploy On Commit on full-scrape-prod, no conflicting deployment and one
configured instance. Admin token verification returned HTTP 200. Immediately
before push, /api/admin/active-operations returned HTTP 200, known/ok coverage
active_operations_v1, with all eight operation counters zero at
2026-12-04T14:52:02.018755+00:00. This is a process-local point-in-time snapshot,
not a distributed exclusion lock; all_instances_covered remains false. The
single configured Render instance was independently observed. Scheduler status
was operationally ACTIVE, with eight scheduled jobs; no configuration changed.

Executed exactly one normal fast-forward push from 12812dc to e1a5225 on
full-scrape-prod. GitHub was verified at the exact approved SHA after push and
again at final verification. No force push, manual deployment or duplicate
deployment was triggered. Render's automatic deployment
dep-dc9d7hom7kps73fs964g started at 14:52:55 UTC and completed in 2m22s. Actual
Render detail and deployment-list views confirmed Deploy succeeded / Live on
e1a52259ea63b9cc7102527b8badc4c091521762, with no conflicting deployment.

Live Safari acceptance: authenticated Add Article shared-editor presentation
shows the explicit paid-review warning, complete-current-editor/no-rewrite/no-save
wording, source-URL limitation and "AI geographical suggestion — not confirmed".
Manual confirmation remains unchecked; Keep stored location and Clear verified
location controls remain present. None was activated. Desktop light/dark and
390px responsive light/dark captures show readable wrapped controls and wording.
The inspected 390px document width and scroll width both measured 390px. No AI
preview request was recorded. No article input, confirmation, clearing or saving
was performed. Existing grouped Admin navigation, filters, selection-scope copy
and published Edit / Social / More controls remained visible.

Public homepage and Home Bargains article observations retain clean category-only
badges for unassessed history, without an orphaned location separator or misleading
catchment label. Existing header/navigation, Share control, related stories,
photographs and homepage advertising remained present. A bounded public detail
read returned no geography_assessment key, including nested objects; the existing
Home Bargains routing identity remained location=chester while primary_location
was null and its reader badge displayed Local only. The existing bounded Chester
hub endpoint returned HTTP 200. Full identity-equivalence and populated-sidecar
privacy remain supported by accepted offline regression evidence, not a live
record mutation or exhaustive production census.

Post-release Admin activity remained known/ok with all eight counters zero at
15:09 UTC; scheduler_running was true. Production scheduling remains
operationally ACTIVE despite the recorded owner pause restriction; this release
did not change it or authorise scheduler resumption/configuration work.

Gauss's additional read-only review of five actual live captures returned
qualified visual PASS: desktop/390px light/dark wording and controls are
contained; public Local badge is clean. No live populated suggestion or validation
error was induced. Approved offline capture 09 remains the corrected dark
validation-contrast evidence; superseded capture 08 remains historical HOLD
evidence. No paid provider accuracy or physical-iPhone acceptance is claimed.
No live AI calls, production article changes, automatic confirmation, historical
corrections, backfill, database changes or new implementation occurred.

Durable release evidence:
/Users/iuliandumitrascu/Downloads/CheshireToday-Visual-Reviews/ai-geography-20261204/release-20261204.
Actual Safari JPEGs, Render and bounded activity/privacy observations, the HOLD
before-image and release-evidence-manifest.json are retained separately from the
unchanged original evidence-manifest.json. Preserve the accepted 300 backend and
142 frontend passing tests, overlapping 42-test follow-up, successful build and
independent functional/visual reviews. Live suggestions are to be observed only
as produced during normal authorised editorial activity; this is not authority
for paid diagnostic requests, automatic public confirmation or historical backfill.

Release verdict: exact approved commit Live; qualified live Safari acceptance
complete. Physical-iPhone acceptance and live-provider suggestion accuracy remain
outstanding. Discretionary development remains frozen outside separate approval.
Only this release checkpoint is appended locally; no documentation-only commit
or deployment. Preserve 40/40/20, existing routes and routing identities, publication
safeguards, primary-location confirmation/clearing rules, accepted image alignment,
advertising placements/prices, all security and operational findings, and the
unresolved 22 November batch-3 bookkeeping qualification. QA-OPS-001 HIGH OPEN.

## 4 December 2026, 15:49 UTC — outstanding commercial review completed with access and attribution qualifications

Resumed only the remaining commercial assessment. Current accepted production is
e1a52259ea63b9cc7102527b8badc4c091521762 at the preceding accepted Render deployment
dep-dc9d7hom7kps73fs964g. This commercial task did not repeat the Render release,
GA4, Search Console, all-time Stripe revenue/balance investigation, technical
investigations, tests or builds. Release worktree remains detached at e1a5225;
the only existing uncommitted file was this append-only documentation. All 578,640
preceding bytes, including both commercial and release HOLD/acceptance records,
remain the exact prefix, SHA-256
0ae6b1d904b38fd036be95616e1ebd1d08a8febcb259b03bbd7a4208ac90bd37.

Reused the morning commercial checkpoint above and accepted 27–29 November
evidence. Peirce independently reconciled those sources and the new aggregate
interpretation. No equivalent historical GA table, exact Safestore tracked
Facebook promotion URL or explicitly December-dated numerical growth targets
were recovered in the previously reviewed records. These remain evidence gaps,
not permission to invent a campaign URL, numerical target or attribution.

### Newly verified affiliate access, newsletter and advertising evidence

Actual Safari remains accessible and Admin authentication works. A fresh refresh
of the existing Awin tab still returned its official Sign in screen, not an
authenticated report. Joined-programme changes, current Safestore merchant
clicks, qualifying leads, transactions, pending/approved/declined commissions and
payment history remain UNKNOWN. The accepted pre-promotion baseline is zero
clicks, conversions and commission. Unknown current results must not be described
as zero growth, zero affiliate revenue or campaign failure. No merchant affiliate
link was clicked and no artificial conversion, application or paid promotion occurred.

The existing authenticated /api/admin/analytics/summary?period=month returned
HTTP 200. At 15:39 UTC its reported rolling period_start was
2026-11-04T15:39:55.837631+00:00. Signup-funnel reporting uses the London-day floor
of that cutoff, so its coverage starts 4 November 00:00 London and includes the
incomplete current day through observation. This is not a new custom December
subscriber query. The available signup_funnel aggregate returned:

| Recorded funnel outcome | Count |
| --- | ---: |
| Attempts | 0 |
| Created new public-signup records | 0 |
| Existing-address repeat attempts | 0 |
| Failed outcomes | 0 |
| Server-error outcomes | 0 |
| Placement rows | 0 |

Because every recorded outcome is zero over the wider enclosing period, the
recorded count is also zero for 1–3 December and for 1 December through this
15:39 observation. This establishes zero RECORDED new acquisition, not a complete
test-excluded census of genuine human signups. Reporting is best-effort/fail-open,
invalid-validation requests are not counted, historical backfill is unavailable
and source-route organic_website does not verify an independent human. Imports,
reactivations and unrecorded outcomes cannot be quantified from this aggregate.
Existing outcomes are not reactivations. A table reporting zero attempts has
no observed conversion denominator: conversion is undefined (0/0), despite the
existing UI/API numeric fallback of 0%. No form-view-to-signup rate is established;
the morning GA generic form_start events are not a newsletter funnel denominator.
No subscriber list, census, cleanup endpoint or custom subscriber query was used to
manufacture a more precise result. Genuine December acquisition beyond recorded
new-signup outcomes remains UNKNOWN.

The same report returned advertiser available=true, total=0 for its rolling
period. The existing bounded advertiser-leads report returned HTTP 200, total=1,
new_count=0 and one loaded record. That sole record is an archived internal test
from 30 April, with test markers in its name/business/message fields and the
historical £49 Starter quote/payment-pending state. No personal fields are
reproduced. It matches the preserved 29 November readiness classification.
Thus current recorded external enquiries are zero and no December enquiry is
recorded; a rolling-period zero and one all-history archived test are not
contradictory totals. Deleted records, private approaches and off-platform
agreements are not certified absent.

The existing bounded sponsored-placement report returned all ten inventory rows,
below its 100-row requested limit. Four active, undated House guide records point
to existing Cheshire Today guides: two article_mobile and two article_sidebar.
The other six are expired: four still have active=true but ended 2 July, and two
inactive rows ended 28 May. Therefore there are four active house INVENTORY
records, six expired records and zero current paid customer placement records.
An active flag alone is not a current campaign, a paid customer or delivery proof.
No claim that all four inventory rows were actually served/impressed during this
review is made. No advert preview or artificial impression/click was generated.

### Outstanding Checkout count — fresh read-only result, not repeated revenue research

Used only the existing authenticated Stripe Workbench Read only interface for
the outstanding bounded command: stripe checkout sessions list --limit=100.
Its fresh result contained exactly two live-mode sessions, has_more=false:

| Created UTC | Amount | Session status | Payment status |
| --- | ---: | --- | --- |
| 26 April 2026 12:19:41 | £49 | expired | unpaid |
| 30 April 2026 05:04:24 | £49 | expired | unpaid |

Both are the historical internal-test sessions already classified at November
readiness. There are zero December-created sessions, zero open sessions and zero
paid sessions in that complete returned list. No Checkout session, customer,
charge, payment link or new product was created. No application payment-status
GET was used: that endpoint is not a read-only report. Historical £49 amounts
were preserved; they do not replace current £15/£29/£59 packages.

The morning 06:54 UTC Stripe £0 gross/£0 net/£0 balance observation is reused,
not represented as a fresh all-payment revenue check. No Checkout paid session
is recorded, but off-platform receipts, other payment flows and Awin revenue are
separate. Total business revenue remains UNKNOWN rather than universally £0.

### Consolidated comparison and December targets

| Measure | Accepted November/morning evidence | Completed review |
| --- | --- | --- |
| Safestore merchant clicks, conversions, commission | Zero before promotion | UNKNOWN: Awin sign-in required |
| Genuine newsletter acquisition | No comparable test-excluded baseline certified | Zero recorded new signup outcomes since 1 Dec; genuine complete count UNKNOWN |
| External recorded enquiries | Zero on 29 Nov | Zero; one separate archived April internal test |
| Current paid placement records | Zero on 29 Nov | Zero |
| Active house inventory / expired inventory | 4 / 6 on 29 Nov | 4 / 6, unchanged |
| Checkout sessions | Two expired/unpaid tests, zero open on 29 Nov | Same two; zero December, open or paid |
| Stripe revenue | £0 observed this morning | Reused, not refreshed; all-channel revenue UNKNOWN |

Reuse, without recollection, the complete-day December 1–3 GA4 baseline: 159
active users, 174 sessions, seven returning users and 76 engaged sessions,
43.68% engagement and 26 seconds per session. The two leading December article
landings were Crewe regeneration (78 sessions) and the Reaseheath Christmas
tractor parade (70): 148/174 sessions, not 148 independent people. The prior
non-overlapping weekly increase was 60 to 326 sessions; overlapping rolling
windows are not successive growth periods. Normal local business, planning and
practical community coverage has measured audience demand; publishing-volume
and internal-traffic qualifications remain. Preserve the morning GSC stored-
status result and do not repeat the virtual-office indexing request.

The exact Facebook UTM promotion URL is still unavailable in recovered evidence.
The recorded self-storage guide path and its ten unattributed landing sessions
cannot be substituted for campaign-attributable traffic, merchant clicks or leads.
Generic social_publishing attribution is not the Safestore campaign. The small
organic test is not shown to have succeeded or failed commercially.

Explicit numerical December traffic, subscriber and revenue targets remain
unverified. The recovered ten-paying-business aspiration has no verified December
deadline and direct outreach is deferred. Zero paid customers is below that
aspiration, but no December on/off-target percentage or forecast is justified.
Recover the actual agreed target record before the next target attainment review;
do not silently invent or reset targets or extrapolate three days to a month.

### Priorities for 5–11 December — recommendations, not executed actions

1. Highest-value growth action: commission one genuinely new, source-verified
   follow-up in the successful Cheshire business/planning/community themes,
   using useful existing contextual links and preserving 40/40/20. No recycled
   non-update. Facebook preparation remains in the separate project.
2. Use the existing consent-preserving newsletter destination/forms in suitable
   editorial journeys and review existing recorded created/existing/failed
   aggregates at the next observation. No signup redevelopment, test subscription,
   cleanup or new tracking project; do not claim zero attempts proves no interest.
3. Restore owner-local Awin access and recover the exact campaign URL and December
   target record, then complete the click-to-lead-to-commission comparison before
   scaling or discontinuing the small organic Safestore test. No paid promotion,
   new affiliate applications or artificial clicks. Keep genuine inbound advert
   enquiries open at £15/£29/£59 per 30 days; direct outreach remains deferred.

Peirce's independent review confirmed scope/count reconciliation, undefined
zero-denominator conversion, no serving claim from house inventory, separate
Stripe/off-platform revenue and the Awin/UTM/target limitations. Primary source
inspection reconciled the London-day signup cutoff and actual returned values.
Durable aggregate-only evidence and the exact documentation before-image are in
/Users/iuliandumitrascu/Downloads/CheshireToday-Commercial-Reviews/20261204/completion,
alongside completion-evidence-manifest.json. The original morning checkpoint and
evidence manifest are unchanged. No subscriber/customer identities, recipient
hashes, credentials or payment-session identifiers are recorded in the new summary.

Only this documentation checkpoint is appended. No runtime implementation,
production database/subscriber/article mutation, paid AI request, test, build,
commit, push, deployment, newsletter send or scheduler operation was performed.
No suspended scheduler worktree was accessed. Existing unfinished work and
protected metadata remain preserved. Geographical accuracy stays in observation
only; discretionary development remains frozen. Scheduler remains operationally
ACTIVE as last verified during the preceding release, not freshly reconfigured
or re-audited in this commercial review. Maintain all accepted public/Admin
functionality, seven-day Top Stories freshness, strict newest-first Latest,
image alignment, advertising positions/prices, consent and publication safeguards,
40/40/20, deferred security findings and the unresolved 22 November batch-3
qualification. QA-OPS-001 remains HIGH OPEN.

## 4 December 2026, 17:36 UTC — final Awin assessment; 4 December commercial review closed

Owner restored Awin authentication and authorised completion only of the remaining
affiliate assessment. Actual authenticated Mac Safari reporting was collected
between 17:21 and 17:34 UTC. No GA4, Search Console, newsletter, advertising or
Stripe investigation was repeated. Current accepted production remains
e1a52259ea63b9cc7102527b8badc4c091521762; no deployment or runtime change occurred.
Release worktree remains detached at that SHA, with documentation alone dirty and
staging empty. Preserve all preceding 590,351 documentation bytes as the exact
prefix, SHA-256 19ec71fceaa8e1e9abd9bc27d79fb82dabf91dc4f1e2e39b7c8f8ea848c2f7c4.
The earlier access-HOLD and UNKNOWN observations remain historical, not erased.

### Current joined programmes and report scope

My Programmes / Joined initially showed 19 because a UK region filter was active.
Reset Search removed directory filters; the complete Joined list then showed 24,
all captured on one 30-row page. These reconcile to 19 UK, one DE and four US
advertiser-performance reporting rows. Do not treat the earlier filtered 19 as
the complete account inventory or interpret invitations as joined programmes.

UK reporting programmes: Create; anyvan; Safestore; Sparkol; Parcel ABC UK;
Make a Will Online; Mymoneycomparison; Spotlight Oral Care; WebHosting UK Com Ltd.;
Your Company Formations; Interparcel; Registered Office (UK) Ltd; CloudLearn;
Emma App; Your Virtual Office London; ISOQAR Academy; brickzonehub; DHL ECommerce;
Rewild Mobile UK.

DE: 100percentpure DE/AT.
US: Future Skills Academy; American College of Benefit Specialists (ACoBS);
Alison US CA; Rewarx Studio AI.

The directory's network-wide conversion, approval-rate and EPC figures are not
Cheshire Today performance and were not counted as publisher earnings.
No programme was joined, left, reapplied to or otherwise changed.

### Complete 7-, 30- and 90-day advertiser-performance reports

Nine actual report views cover three reporting regions times three explicit
date ranges. Each window includes all 24 current joined merchant rows across
GBP/EUR/USD. Current incomplete 4 December is excluded from these comparisons.
The provider report timezone was not independently verified; these are its
displayed inclusive calendar dates, not a claimed timezone conversion.

| Complete report period | Days | Recorded clicks | Recorded sales/transactions | Pending commission | Approved commission | Declined commission |
| --- | ---: | ---: | ---: | --- | --- | --- |
| 27 November–3 December | 7 | 0 | 0 | 0 in every currency | 0 in every currency | 0 in every currency |
| 4 November–3 December | 30 | 1 | 0 | 0 in every currency | 0 in every currency | 0 in every currency |
| 5 September–3 December | 90 | 2 | 0 | 0 in every currency | 0 in every currency | 0 in every currency |

These windows overlap and must not be added or described as successive-period
growth. The only nonzero merchant activity is Alison US CA: zero clicks in seven
days, one in 30 days and two in 90 days, with zero sales, sale amount or commission.
Every other merchant, including Safestore, has zero recorded clicks and zero
sales/commission in each inspected period. These clicks do not establish
independent humans, incremental demand or return on investment.

To resolve transaction-type/lead ambiguity, the Transactions report was separately
verified for 1 January–4 December 2026, Transaction Date, Payment Status=All,
Transaction Status=All, and all eleven offered transaction types explicitly
selected, including Lead and Sale. All five offered reporting regions were
covered: United Kingdom, United States of America, Germany, US Dollar Zone and
Eurozone. Each returned zero pending, approved, bonus, total and declined
transactions and zero amount/commission. Thus no qualifying-lead transaction is
recorded in Awin within this inspected scope; this is not a merchant CRM census
or proof that no untracked enquiry occurred.

The current GBP dashboard Earnings Summary showed payable GBP0.00, approved
GBP0.00 and pending review GBP0.00. Payment History independently stated
"There is no payment history for this region" for GBP, USD and EUR. No recorded
Awin payout was found. No invoice, payout request, payment setting or credentials
were changed. Awin results do not certify the absence of off-platform revenue.

### Safestore: zero baseline versus publication-to-observation

The accepted pre-promotion baseline remains zero merchant clicks, leads and
commission. A separate UK merchant report explicitly covered 27 November through
4 December, including today's partial data through observation. Safestore
returned zero impressions, zero clicks, zero sales, zero sale amount and zero
commission. The all-type transaction evidence above also contains no Lead record.
The absolute comparison is therefore unchanged at zero recorded clicks, zero
qualifying leads and zero pending/approved/declined commission. A 0/0 click-to-
conversion ratio is undefined; do not present the UI's 0% fallback as a measured
conversion rate, calculate percentage growth from zero, or diagnose tracking as
broken merely because results are zero. Provider processing/reporting delay and
unmeasured tracking completeness remain limitations of this snapshot.

The owner supplied the original campaign URL in this final-review instruction:

https://cheshiretoday.co.uk/guides/best-self-storage-services-uk-home-business?utm_source=facebook&utm_medium=social&utm_campaign=social_publishing&utm_content=self_storage_cheshire_20261127

Record its identity exactly: source=facebook; medium=social;
campaign=social_publishing; content=self_storage_cheshire_20261127. This resolves
the previously unrecovered URL from owner evidence, not an independent inspection
of the historical Facebook post. The earlier wording that generic social_publishing
was not established as the Safestore campaign remains a historical attribution
qualification: this promotion now demonstrably shares that campaign name, while
utm_content is the distinguishing identifier. The generic campaign's previously
reported 217 sessions cannot all be assigned to Safestore.

Reused morning guide evidence remains ten unattributed landing sessions, nine
active users and 3 seconds average engagement/session for 27 November–3 December.
No GA4 query was repeated. Supplying the URL does not retroactively attribute
those ten visits to this Facebook post. A website guide visit is not an Awin
merchant click; a merchant click is not a qualifying lead; pending commission is
not approved revenue or a payout. Website UTMs do not by themselves establish
Awin click-reference attribution. The tracked campaign URL was recorded as text,
not visited, and no merchant link or tracking URL was clicked during this review.

### Commercial decision and closeout

Recommendation: keep the existing Safestore placement/promotion under small,
organic observation until the next full review on 11 December 2026. There is no
recorded monetisation improvement, but sparse unattributed guide traffic does not
justify declaring the strategy failed, paying to scale it, changing programmes,
redesigning the guide or starting another technical investigation. Any later
distribution adjustment should target genuine storage/moving intent and remain
in the separately authorised Facebook workflow; none was executed here.

No other current programme demonstrates proven Cheshire Today commercial returns.
Alison US CA is the only observed click signal and remains weak evidence, with
no verified lead, sale or commission. Existing business/service/education
programmes may fit useful editorial topics, but network EPCs and thematic fit are
not measured publisher revenue and are not grounds for new programme applications.

Peirce independently reconciled the 24-programme inventory, nine report views,
0/1/2 nested-window click totals, zero monetisation, payment-history scope and
campaign-attribution limitations against saved evidence. Primary reconciliation
used the actual returned merchant rows, filter/date states and transaction totals,
not reviewer opinion alone. Durable evidence, including actual Safari screenshots,
report observations, structured aggregate JSON and the exact documentation before-
image, is preserved in
/Users/iuliandumitrascu/Downloads/CheshireToday-Commercial-Reviews/20261204/awin-final.
awin-evidence-manifest.json records integrity; all earlier evidence is unchanged.

The outstanding Awin section and the remaining 4 December commercial review are
closed with the stated attribution, traffic-quality, reporting-delay and target-
record qualifications. Numerical December targets remain unverified in recovered
records; this affiliate-only task did not invent targets or reopen their research.
Next full commercial review: 11 December 2026. Where suitable, compare the next
complete week 4–10 December with 27 November–3 December, retaining the same metric
definitions and allowing for provider reporting delays. This is a recorded review
date, not creation of an automation or authority for extra investigations.

Only append-only documentation and local evidence artifacts changed. No artificial
affiliate clicks, programme applications, paid promotion, paid AI requests,
production data mutations, implementation, tests, builds, commits, pushes or
deployments occurred. Preserve existing website functionality, unfinished work,
40/40/20, advertising prices/placements and all editorial/operational safeguards.
Geographical accuracy remains observation-only and discretionary development
remains frozen. Scheduler remains operationally ACTIVE as last verified; no fresh
scheduler audit or change was undertaken. No suspended scheduler worktree was
accessed. Preserve deferred security findings, physical-iPhone qualifications and
the unresolved 22 November batch-3 bookkeeping qualification.
QA-OPS-001 remains HIGH OPEN.

## 4 December 2026, 18:47 UTC — bounded alternate SEO-renderer escaping correction (local only)

Owner authorised the three-file correction after accepting the completed historical
reconciliation and independent Peirce/Gauss reviews. Historical investigation was
not repeated. Release worktree remains detached at the accepted production commit
e1a52259ea63b9cc7102527b8badc4c091521762. Accepted production deployment remains
dep-dc9d7hom7kps73fs964g; no fresh production request or deployment was performed.
Before this work, documentation alone was dirty and staging was empty. Preserve
all preceding 600,359 documentation bytes as the exact prefix, SHA-256
7a976295ec18f17b7eec70597ffdeee4035b19fc16dc437986cac7d1ece9e0f6.

### Authorised implementation and preserved boundaries

Only backend/server.py, tests/test_article_canonical_routes.py and this append
changed. Runtime changes are confined to get_seo_article_page():

- Apply standard-library html.escape to dynamic HTML text and quoted attributes,
  including title, description, author, category, image, canonical and date sinks.
- Keep raw values separate for JSON-LD. Select the existing summary/body
  description source and 160-character limit; empty or whitespace-only content
  falls back to the raw title before HTML encoding. JSON-LD descriptions no longer
  contain HTML entities introduced solely for HTML attributes.
- Escape stored body content before inserting only the renderer-owned paragraph
  and line-break markup. Stored HTML becomes literal text rather than executable
  or interpreted markup; this is an intentional security change. Preserve the
  existing newline structure and full body, without the main renderer's paragraph
  cap, content stripping or new truncation.
- Serialize raw JSON-LD normally and escape every literal less-than character as
  the JSON Unicode escape \\u003c. This preserves json.loads round-trip values
  while preventing both closing-script injection and HTML5 escaped/double-escaped
  script-state transitions. Do not HTML-escape the whole JSON document.

serve_article_html() and every other existing top-level function remain unchanged
against HEAD by AST comparison. Existing lookup/archive provenance, Mongo-ID
canonical identity, compatibility routing, Manual Review/archive HTTP 200 plus
noindex contracts, force-live exceptions, image selection/normalisation, signed
query handling, publication-date selection, cache headers and GET/HEAD route and
delegation code are unchanged. No email-service helper was imported and no new
renderer, endpoint, dependency or infrastructure was introduced. Existing image
normalisation is preserved, not newly certified for every historical provider URL.
This correction does not claim site-wide renderer/security closure.

### RED-to-GREEN and directly relevant verification

Tests reuse the canonical module's existing fake-database and Request fixtures.
All fixtures are inert strings and documents; none was sent to production.

1. Before runtime correction, the initial 29 added cases produced 20 expected
   failures and nine passing controls, with 28 existing cases deselected. They
   demonstrated broken HTML attribute/text handling, interpreted body markup,
   script-boundary termination and description fallback/JSON round-trip defects.
   That initial RED test snapshot had SHA-256
   612e7ae31dae59d61c8005391c49716aa39a914383bb2164826632e7a83442c6;
   its 29 cases remain unchanged, with six further cases appended below them.
2. Independent review found that the initial closing-tag-only JSON protection
   inherited from the main renderer did not cover HTML5's opening/comment script
   state. Six added field fixtures first failed against that intermediate patch.
   Replacing literal less-than characters with JSON Unicode escapes fixed the
   issue without changing either other renderer. The tests explicitly enforce
   that invariant because Python HTMLParser is not a complete HTML5 tokenizer.
3. Final tests/test_article_canonical_routes.py: 63 passed, one pytest/anyio
   assertion-rewrite warning, including all 35 new cases and all 28 existing
   canonical/visibility cases. It covers raw-value round trips, title fallback,
   safe paragraphs/line breaks, image normalisation and benign signed queries,
   dates, cache/content-type/robots headers, and GET/HEAD registration/delegation.
4. Final selected adjacent run: 277 passed, six explicitly deselected, 33 warnings,
   in 1.39 seconds. The 63 focused cases overlap this total; do not add the counts.
   Modules: test_article_canonical_routes, test_article_social_metadata,
   test_admin_indexing_protection, test_public_hub_route_alignment,
   test_public_route_not_found, test_sitemap_lastmod, test_guide_social_metadata,
   test_advertise_social_metadata and test_admin_public_article_eligibility.

Initial unconfigured canonical execution returned 56 passed and one environment
failure because backend/frontend_build was absent. Subsequent executions used
the preserved approved /private/tmp/ct-ai-geography-20261204/build as an in-process
SPA fixture, without creating/copying a build or changing repository paths.
Its existing asset-manifest, main JavaScript and CSS hashes still match the
accepted AI-geography evidence manifest. No frontend build was necessary or run:
there are no frontend changes. Final focused/selected runs disabled socket
connections and explicitly used local test DB/settings; no lifespan/startup or
production service was invoked.

### Six unchanged adjacent-suite failures — not a broad GREEN claim

The first complete adjacent run returned 271 passed and six failures before the
six final JSON opening-state cases were appended. Those failures remain unfixed:

- test_article_social_metadata.py: its three image cases patch the older
  _find_article_by_any_id helper, while the unchanged main renderer uses
  _find_article_with_archive_provenance. The intended fake article is bypassed.
- test_public_hub_route_alignment.py:
  test_local_chronology_preserves_other_server_surface_implementations and
  test_local_chronology_preserves_homepage_latest_hero_and_sidebar_contracts
  freeze implementations against 23079ccc despite accepted later changes.
- test_public_route_not_found.py:
  test_supported_spa_path_serves_frontend_index assumes generic index-sentinel
  identity for /advertise, which has an accepted dedicated metadata response.

A separate offline, parent-equivalent reproduction returned the same six
failures using HEAD-backed server source for source assertions, unchanged
production functions, an inert empty database and blocked socket connections.
It was not a separate clean-checkout/full-suite run. AST comparison established
that get_seo_article_page is the only changed top-level function; none of those
six tests exercises it. Gauss independently confirmed the source-level baseline
classification. No old assertion or fixture was edited, skipped in source,
deleted or repaired to manufacture a pass. Their explicit deselection applies
only to the final selected run. Do not describe the complete nine-module suite
as unqualified GREEN. The warnings include pre-existing/dependency deprecations,
pytest import-order rewriting and gzip object finalisation; no warning repair
or suppression was bundled into this correction.

### Independent review, integrity and local verdict

Peirce's security review and Gauss's functional review both found the initial
HTML5 script-state P2; both subsequently passed the corrected scoped source
diff with no remaining blocker. They confirmed preserved routing, provenance,
canonical/robots/force-live, date/image/cache/HEAD behaviour and unchanged
existing matrices. Reviews were read-only; primary execution supplies the test
results and qualifications above.

Final reviewed runtime SHA-256:
3919d40445f946b47b8eca360c4827c9ef4226492059c95d2480316598556553.
Final regression SHA-256:
4cb0cc76f530ec065becbee142fa7419559cada46e946436dcd67a82545781d7.

Local bounded correction: PASS with the explicitly recorded adjacent-test
baseline limitations; not committed, pushed, deployed or production-accepted.
The production security finding is not closed by a local candidate. No live
payload, production injection/exploitation, article/database mutation, paid AI
request, operational control, scheduler change or suspended scheduler-worktree
access occurred. Original unfinished work and protected metadata are preserved.
All existing website/Admin/geographical improvements, routing identities,
editorial safeguards, image alignment, advertising positions, newsletter
behaviour, SEO identities and 40/40/20 remain outside the delta. Discretionary
development otherwise remains frozen. Scheduler remains operationally ACTIVE
as last verified, not freshly audited in this implementation. QA-OPS-001 remains
HIGH OPEN. Await separate owner approval before commit, push or deployment.

## 4 December 2026, 19:14 UTC — alternate SEO escaping release accepted (scoped closure)

Owner approved and the agent executed the bounded release of
df795c47d3514394bfea698daf07898b1379cb37, exact parent
e1a52259ea63b9cc7102527b8badc4c091521762. The earlier local-only checkpoint and
historical reconciliation remain intact. All preceding 609,274 documentation
bytes are preserved as the exact prefix, SHA-256
200201323672abb29fba47a20dcc81845b5ced11c8e7acdc78c469521ca21bc1.

### Mandatory pre-flight and one authorised push

Verified exact candidate/parent, clean detached release worktree, empty staging,
and all three approved SHA-256 hashes. The GitHub origin is the authoritative
cheshiretoday-migration- repository; fresh ls-remote showed full-scrape-prod at
the expected e1a52259 parent. Initial sandbox DNS failure was resolved by the
authorised network-enabled read; no Git URL, credentials or configuration changed.

Actual Safari was accessible. Refreshed authenticated Render showed the expected
parent Live on dep-dc9d7hom7kps73fs964g, Auto-Deploy On Commit, full-scrape-prod,
one configured instance, and no competing deployment. Authenticated Admin verify
returned HTTP 200 and valid=true. The final pre-push active-operations read was
HTTP 200 at 2026-12-04T18:58:36.116272+00:00, status=known, reason=ok,
coverage=active_operations_v1, with all eight counters zero: article_generation,
article_import, article_maintenance, daily_brief, weekly_roundup,
manual_newsletter, admin_ai and provider_evidence. This is process-local,
point-in-time evidence, not a distributed lock; all_instances_covered=false was
not concealed. The single configured instance was separately observed in Render.
Scheduler status was running=true with eight jobs; the next displayed scheduled
article run was 5 December at 06:00 UTC, not during the release window.

Executed exactly one normal fast-forward push, e1a5225..df795c4, to
origin/full-scrape-prod. No force push, manual deployment, duplicate deployment,
service restart command or configuration change was performed. GitHub was
verified at the full approved SHA after push and again after live acceptance.

### Exact Render deployment

Automatic deployment: dep-dc9gr2p5efls738jdk0g.
Render displayed trigger Auto-Deploy, start 4 December 2026 at 18:59:23 UTC,
duration 2m45s, and Deploy succeeded / Live for exact source
df795c47d3514394bfea698daf07898b1379cb37. Live status was observed before the
acceptance checks. Render's automatic build is the authorised release build;
no local test or production-build command was repeated.

### Benign live Safari acceptance

Only existing benign articles and historical controls were read. No payload was
injected into production, no malicious record was created, and no exploitation
attempt, paid AI action, article save, visibility change, archive/restore,
newsletter send, subscriber operation or merchant/ad click was performed.

- Published control: Home Bargains holiday closures, article
  6b115a23ad462dd7733df8ae. Public JSON and alternate HTML returned HTTP 200.
  Safari DOMParser parsed head/body/article and exactly one JSON-LD block;
  JSON.parse succeeded. Canonical, OG/Twitter URL and title, description, raw
  schema values and image identity matched the expected article. The body
  matched the complete escaped source plus renderer-owned paragraph/line-break
  markup exactly, with 26 paragraphs and no introduced truncation. Actual Safari
  rendered its title, date, image, text and canonical reader CTA correctly.
- Alternate GET/HEAD both returned HTTP 200, text/html; charset=utf-8,
  Cache-Control public, max-age=3600 and matching index/follow/max-image-preview
  robots headers. The actual HEAD response body was empty. Main crawler HTML
  for the same article returned HTTP 200, matching canonical/OG identity, valid
  JSON-LD headline, nonempty body, social image metadata and the existing cache
  directive. The main renderer was not changed by the deployed commit.
- Dates retain the existing representation difference: this public API emits
  2026-12-03T10:33:13 while alternate metadata/schema/time use
  2026-12-03 10:33:13. An initial strict string-equality flag was false solely
  because of that T/space distinction, not changed publication data. A second
  published Finance control (6b12ab50ad462dd7733e0278) explicitly confirmed the
  same publication value across API and alternate outputs at 07:00:38 on
  4 December. No date-normalisation change was bundled into the release.
- Historical archived Halton control 6ad066713c925a1c4cde08c7: alternate and main
  HTML returned HTTP 200, identical canonical identity and noindex, follow,
  max-image-preview:large. Alternate HEAD returned 200, no body and matching
  noindex header. Its existing direct public JSON response was 200; no blanket
  claim that archived direct JSON returns 404 is made.
- One existing hidden Manual Review article was identified through the current
  authenticated workspace and a bounded limit=1 read. Alternate/main HTML
  returned 200 with matching canonical and noindex directives; alternate HEAD
  returned 200, empty body and matching header; public article JSON returned
  404 as intended. No hidden article body or unpublished title is copied into
  this checkpoint, and no production record was altered to manufacture a control.
  Archive-provenance and force-live variants beyond those observed remain covered
  by the preserved isolated matrix, not individually certified in production.
- Following the alternate page's existing CTA opened the correct canonical
  public article. Actual Safari showed the accepted header/category/navigation,
  Share control, category-only badge, hero, related sidebar, More Stories and
  newsletter presentation. The homepage showed its current Hero, four recent
  Top Stories, Latest, Business & Finance/More Stories, image layout and existing
  advertising promotion. Ordinary content refreshes are not attributed to this
  escaping change. No sampled public/Admin regression was observed; this is
  bounded desktop Safari acceptance, not every page or physical-iPhone certification.
- Admin authentication, grouped navigation, Editorial/Manual Review/Archive
  workspaces remained available. No operational or mutation control was activated.

### Preserved legacy image qualification

The Finance control has an i.guim.co.uk signed image. Its generated alternate
image agrees with its JSON-LD image and retains the signature parameter, but
differs from the stored URL in the width parameter. This is the already existing
alternate normaliser's width=1200 behaviour, not introduced by output escaping;
the normaliser is unchanged against the production parent. Other observed query
parameters were unchanged. The Home Bargains image matched exactly.

Do not describe this as proof that every original signed URL is preserved
byte-for-byte or that the Guardian signature remains valid after legacy resizing.
No new provider-image fetch/signature audit or image repair was undertaken.
This historical image-normalisation limitation is retained, not closed or silently
fixed. It does not change the scoped escaping acceptance or authorise reopening
image/layout development.

### Post-release state and scoped closure

Post-release authenticated Admin verify was HTTP 200 / valid=true. Activity at
2026-12-04T19:11:11.093411+00:00 was HTTP 200, known/ok, active_operations_v1,
process-local, with all eight counters zero and all_instances_covered=false.
Scheduler status was HTTP 200, operationally ACTIVE, eight jobs. No scheduler
configuration was changed. Existing owner restrictions and QA findings are not
revoked by observing scheduler activity.

Scoped alternate-renderer output-escaping finding: CLOSED — PRODUCTION ACCEPTED,
based on exact deployed identity, benign live checks and retained isolated
adversarial regression evidence. This is not broader security certification,
certification of other renderers, a formal whole-site HTML audit, or evidence of
absence of historical compromise. All other operational/security findings remain.

Preserve the 63 focused passing tests, overlapping 277 selected adjacent passes,
six documented unchanged baseline failures/deselections, RED evidence, Peirce
security and Gauss functional reviews, and complete historical reconciliation.
None was rerun or rewritten for release. Existing runtime/test hashes remain
3919d40445f946b47b8eca360c4827c9ef4226492059c95d2480316598556553 and
4cb0cc76f530ec065becbee142fa7419559cada46e946436dcd67a82545781d7.

Only this append remains uncommitted after release; staging stays empty. Do not
trigger a documentation-only deployment. Original unfinished work and protected
metadata remain preserved; no suspended scheduler worktree was accessed.
Discretionary development remains frozen. Preserve 40/40/20, all accepted public
and Admin functionality, primary-location safeguards, seven-day Top Stories,
strict newest-first Latest, permanent image alignment and advertising positions.
QA-OPS-001 remains HIGH OPEN.

## 4 December 2026 — owner acceptance of historical Google indexing reconciliation; freeze retained

The owner accepted the completed historical Google indexing reconciliation and
closed that read-only investigation. The underlying Google indexing problem
remains UNRESOLVED. Closure of the technical investigation is not indexing
recovery, a site-wide technical certification, or proof of Google's exclusion
cause. Discretionary development remains FROZEN.

Accepted production remains df795c47d3514394bfea698daf07898b1379cb37, the scoped
alternate SEO-renderer security release recorded immediately above. No fresh
production request, deployment verification or scheduler check was performed for
this documentation-only decision. The release checkout remains detached at that
commit, with empty staging and the existing uncommitted documentation preserved.

### Authorisation boundary and agreed next review

No additional crawler investigation, indexing implementation, sitemap
resubmission, indexing request or discretionary development is authorised.
Do not treat the security correction as an indexing remedy or reopen completed
rendering, canonical, sitemap, image-layout, category or geographical work without
new evidence and separate approval.

At the already planned 11 December 2026 commercial review, perform the agreed
STORED-ONLY URL Inspection follow-up for exactly the same virtual-office guide:

https://cheshiretoday.co.uk/guides/best-virtual-office-services-small-business-uk

Compare with the 4 December baseline below. Record report freshness, discovery
status, last crawl and declared/Google-selected canonical evidence where available.
Distinguish unknown, discovered, crawled-not-indexed and indexed states. N/A means
unavailable stored evidence, not a demonstrated prohibition. Do not run Test Live
URL, request indexing again or resubmit a sitemap. This checkpoint records the
future review requirement; it does not perform the inspection or create a new
automation. No action is needed merely because a report has not yet refreshed.

### Preserved historical implementation reconciliation

The following is the accepted historical record, not authority to repeat it.
Verification/outcomes refer to retained historical evidence; no tests or live
checks were repeated during reconciliation or this decision append. Actual Git
diffs, archived/current project state, engineering and decision/QA records and
available original Codex sessions were reconciled. Git dates and later narrative
dates are distinguished where they differ.

| Date / references | Original issue and actual work | Historical outcome / retained status / remaining limitation |
| --- | --- | --- |
| 8–26 February; 9004895, 0157c56 | Public-base canonical/share URLs, application Helmet provider and guide-specific browser metadata. | Foundations retained and subsequently refined; not evidence of Google indexing. |
| 3–18 March; a391558, 0f6f4e0, 36e71a5, 82e193f, 025a290, d2e013d, c9aa4a5 | Mongo/UUID article lookup, slug routes, canonical redirects, sitemap identities and HEAD compatibility. | Implemented; UUID-preferred identity later superseded by July Mongo-ID policy. Do not restore conflicting identities or GET/HEAD behaviour. |
| 3–5 March; dc6a1e3, 20756e1, df0d0c4 | Correct robots sitemap paths/Host and remove selected third-party bot blocks. | Root sitemap declarations retained. Google was already allowed; removing other bot blocks was not a Google-unblocking fix. |
| 7–12 March; f4324ac then bc170be | SPA-only article delivery followed by recognised-crawler HTML and ordinary-browser SPA routing. | SPA-only approach superseded; separate response architecture retained. Raw browser shell alone does not establish a failed final Google render. |
| April; 0e1d639, a676059, a31fcab, 707da88; 27c5a57 | Reduce list payload/candidate work; source-URL duplicate guards and durable archive protection; remove a risky global image-normalisation experiment. | Performance/archive improvements retained, image experiment removed. No measured Google-indexing benefit. Existing duplicate controls are distinct from later reverted experiments. |
| 13–31 May; b6e336c then c152daa | Mixed date representations/fields caused empty news sitemap; mixed-date and creation-date fallback restored entries. | Recorded live result was 71 news entries instead of zero: a real technical defect. Creation-date freshness fallback later removed. Exact named rationale for c152daa not recovered; do not fabricate publication freshness. |
| 18–27 May; c73b68e, 634043f, 29ddb09, 10e0741, 56d0098, 3c6d96e, 22914d1, 63a9fb0, 0a62c29 | Strategic category, substantive-story, gallery/filler and hidden Manual Review sitemap exclusions. | Hidden-record exclusion verified. 20 May GSC showed processing, with an older indexing report. Some keyword gates later broadened; a smaller sitemap was not proved to improve indexing. |
| 13 May; 9ce8f8d then 8d8d2d3 | Initial image correction targeted alternate SEO endpoint, not active canonical-article Facebook renderer; active path corrected afterwards. | First patch did not fix observed preview and remained harmlessly separate; active-route fix succeeded. Signed image parameters must not be blindly rewritten. |
| 24–25 May; 7efe329 then 7fef821 | Final exact-title/source duplicate guard added and explicitly reverted. | Rollback accompanied combined short-rewrite, RSS-fallback, duplicate-guard and Gemini instability/restoration of working baseline. No isolated finding rejects exact deduplication itself. Do not reintroduce reverted candidate without new evidence. |
| 1 June investigation | Compared homepage-like ordinary article source against intended browser/crawler variants, redirects and sitemap membership. | Sampled recognised-crawler output correct; no route correction justified. Sitemap-listed fresh article was unknown to Google. Discovery lag was an interpretation, not proved cause. |
| 11 June commits; later June narrative; 398be93 then 2218069 | Crawlable article index added; cache-busted /latest-articles worked while clean URL retained cached SPA. /article-index became canonical path. | Initial clean-path attempt unsuccessful and superseded; compatibility route retained. Do not rebuild this discovery workaround. |
| 26 June; 6b80bff, 2b8194c | Thin main crawler article output gained substantive paragraphs, dates and NewsArticle data; date formatting corrected. | Historical output/schema checks passed: real rendering deficiency corrected. Successful output did not establish indexing. |
| 27–30 June; ad8df82, 644b2b2, a2ef26f | Dedicated crawlable guide/hub HTML corrected inadequate SPA/homepage metadata; thin guides noindexed/excluded. | Content/canonicals/links verified. Eight thin guides excluded in recorded inventory. No indiscriminate thin-guide submission or new renderer warranted. |
| 27 June–12 July; 7b1924d, cf57024 | Earlier sitemap filters omitted useful strategic coverage; relevant terms expanded, main sitemap UK/Business/Tech restrictions broadened. | Retained main/news policy distinction. Main-only change does not prove complete delivery of separate selective UK sitemap/RSS proposal. Do not restore overrestrictive keyword gates. |
| 2–9 July; 3a55b5e then 2000dfd | Archived pages remained indexable; initial noindex treatment then caught legitimate force-live exceptions. | Archive noindex plus explicit force-live exception retained; Manual Review protection retained. Neither blanket indexability nor blanket archive noindex is accepted. |
| 23 July; 98d582f | Consolidate Mongo-ID/current-title-slug identity with UUID/stale-slug compatibility redirects. | Canonical regression and production acceptance recorded. Old UUID reports are not automatically current defects. |
| 23 July; 608ed7b, 0cf67e9, 13be6af | Align five category/eight town hubs; genuine unsupported-route 404; truthful content-based sitemap lastmod instead of every-request today. | Implementations/regression coverage retained. Do not invent freshness, unsupported hubs or homepage-200 fallbacks. |
| 1 August; 6bfe896, 1e5c2da, 7ca1269 | Static homepage metadata accumulated beside settled route metadata; Helmet ownership/navigation cleanup. | Tests/build/live DOM, crawler, sitemap and robots acceptance recorded; QA-SEO-001 closed. Broad unrelated-route homepage fallback rejected; no indexing recovery claimed. |
| 9 August; 275e131 | Alternate SEO endpoint had outdated canonical identity. | Canonical/visibility contract aligned; renderer compatibility retained. No authority for consolidation or replacement. |
| 26 August; 24f381e, 9987dd1 | Admin first-byte indexing protection insufficient. | GET/HEAD noindex/crawler rules verified; historical 11 focused, 74 adjacent and nine sitemap passes; QA-SEO-002 closed. Indexing controls do not replace authentication. |
| September; 70057e1, 0827e7f; cbb3ec7 then ccecaa9 | Bounded exact-homepage retrieval optimisation; later candidate-depth expansion reverted. | Five-request medians: handler about 1,082 to 708 ms, TTFB 1,868 to 1,544 ms. Residual latency remained. No crawl/indexing causation; pool expansion and force-live reduction not accepted remedies. |
| September–October; Guardian safeguards, 41444da, efc79b1, 214f3d0, 78b7a5f | Weak RSS previews, source-led reporting depth, verification narration and similarity evidence addressed. | Narrow guards retained; similarity remained shadow evidence. Five historical Guardian repairs remained separate. No proof these caused exclusions; no word-count padding or uncalibrated duplicate enforcement. |
| 16 October; f70d5e2, ddbec16 | Archive collection provenance could be lost and crawler visibility misclassified. | Both renderers corrected; 148 tests and selected production controls recorded. Not every historical archive/force-live combination certified. |
| September–November; de87f23, 3d1f2f5, f02ea35; 30 November pilot | Safe authored/named/bare links and narrower automatic commercial matches; two contextual article edits completed. | Browser links/readbacks verified. Need Golf edit permanently cancelled. No indexing uplift established; do not restart cancelled edit or build duplicate linking functionality. |
| 27 November–4 December metadata/security | Guide/advertising previews and later navigation/category/geographical releases preserved SEO contracts; df795c4 secured alternate-renderer output escaping. | Scoped accepted releases. Security evidence: 63 focused and 277 selected adjacent passes, with six unchanged baseline failures/deselections. Not indexing remedies; December GSC evidence predates security release. |

### Preserved Search Console investigations and actual actions

| Observation | Recovered evidence | Accepted interpretation / remaining gap |
| --- | --- | --- |
| May–June | Successful sitemap processing recorded; 26 June narrative records owner-completed live/indexing actions for article-index and selected stories. | Submission is not indexing. Matched subsequent per-URL outcomes not recovered. Elsewhere a recommendation alone is not execution evidence. |
| 7 September audit, documented ea3f1dc | Failed canonical validation: 82 examples, historical UUIDs, legitimate query alternates and intentional archive noindex; sampled current canonicals/links/sitemaps coherent. | Mostly historical alternates. No current correction; explicit DO NOT PRESS VALIDATE FIX NOW. |
| 15–16 October, 6c3bd8c | Current Wilmslow, Nantwich and Runcorn sitemap articles had coherent HTTP/canonical/OG/schema identities but were unknown to Google. | Website samples PASS; Google discovery PENDING. Planned 23 October follow-up not recovered. |
| 3 November | Business hub, full Arighi Bianchi article and accounting guide had substantive Googlebot HTML, correct canonical/indexability/sitemap membership. Owner reported accepted requests for Business and article. | No shared block, wrong cached variant or Google-selected homepage canonical established. Later stored outcomes for those requested URLs not recovered. |
| 13 November | Main sitemap Success/526 discovered, submitted/read 10 November; Pages report dated 9 November. | Processing confirmed, not indexing recovery; report predates submission. Proposed 20 November follow-up completion not recovered. |
| 27 November initial tests | Wilmslow Tavern and virtual-office guide stored records unknown; article live render failed with shell/homepage identity, guide passed. | Genuine observed failure, not proof of wider cause. |
| 27 November authorised repeat, 08:57:17 | Same article succeeded with canonical, rendered article and NewsArticle; first-party assets valid HTTP 200. Googlebot-style HTML had 506 body words and opening/final checkpoints. | Failure did not reproduce; original cause UNKNOWN. Simulated user agents were not authenticated Google crawls. No code correction justified. |
| 27 November, 09:08:43 GMT | Exactly one virtual-office indexing request confirmed added to priority crawl queue. | Request accepted, not indexed. Stored-only follow-up, not another request. |
| 4 December | Same guide still unknown to Google, no recorded crawl/canonical evidence. | Trial has not demonstrated indexing success. N/A is not a prohibition. |

### Fixed 4 December baseline for the 11 December comparison

Authenticated domain-property indexing reports are delayed aggregate snapshots,
not a matched URL cohort or live census:

| Observation | Report updated | Indexed | Crawled, currently not indexed | Discovered, currently not indexed |
| --- | --- | ---: | ---: | ---: |
| 3 November | 23 October | 1 | 1,931 | 495 |
| 13 November | 9 November | 1 | 1,568 | 521 |
| 27 November | 23 November | 1 | 1,418 | 522 |
| 4 December | 30 November | 1 | 1,059 | 518 |

Declining exclusion totals do not prove URLs became indexed: indexed remained
one. On 4 December the other reasons totalled 133, giving 1,710 not-indexed URLs:
noindex 125, not found three, redirect three, alternative proper canonical two,
soft404 zero and Google-chosen-different-canonical zero. Cause/churn unknown.
Main sitemap: Success, 526 discovered, submitted/read 10 November. News sitemap:
Success, nine discovered, last read 30 November; submitted 12 July. Neither
successful processing nor discovered counts establish indexing.

The exact virtual-office guide stored status on 4 December was URL not on Google /
URL is unknown to Google. No referring sitemaps/page detected; last crawl N/A;
crawl, fetch, indexing permissions and declared/selected canonicals N/A. It had
previously been verified in the live main sitemap, so no referring sitemap in
stored inspection is not proof of current sitemap omission. No live test or
indexing request was repeated on 4 December.

| Stored performance window | Clicks | Impressions | Average position |
| --- | ---: | ---: | ---: |
| 6 October–2 November | 0 | 88 | 87.9 |
| 29 October–25 November | 0 | 73 | 92.8 |
| 4 November–1 December | 0 | 95 | 90.9 |
| 2 September–1 December | 0 | 352 | 82.9 |

The rolling 28-day windows overlap, not successive period-on-period growth.
December performance freshness displayed 3.5 hours before observation; only the
homepage appeared in its 28-day pages table. The three-month window is not an
exact 90-day comparison. Query rows/anonymous coverage need not sum to whole-site
totals; the query 'malware cheshire' alone is not security-incident evidence.

### Evidence, independent challenge and closure limits

Retain the complete accepted reconciliation and its supporting original records:
docs/ARCHIVE/PROJECT_STATE_REDACTED_2026-08-06.md;
docs/HISTORY/ENGINEERING_HISTORY_MASTER.md and ENGINEERING_LOG_JULY_2026.md;
docs/DECISION_REGISTER.md; docs/QA/OPEN_FINDINGS.md;
docs/ARCHITECTURE/SEO_AND_CRAWLERS.md; the 26 November consolidated master at
/Users/iuliandumitrascu/Downloads/cheshire_today_project_state_CONSOLIDATED_CURRENT_UPDATED_20261126.md;
the retained Codex session
/Users/iuliandumitrascu/.codex/sessions/2026/07/17/rollout-2026-07-17T09-07-09-019f6f1d-746b-7553-b7a2-09c7ec97ff37.jsonl;
and /Users/iuliandumitrascu/Downloads/CheshireToday-Commercial-Reviews/20261204/dashboard-evidence/.
That evidence includes the stored virtual-office and sitemap/performance captures.

Peirce and Gauss independently challenged the historical reconciliation and
supported retaining the freeze. Their qualifications remain controlling:
successful samples do not exclude every technical cause or establish long-term
reliability; accepted requests are not indexed results; URL/report/crawl dates
and shifted performance windows must not be conflated. Earlier requested
comparison URLs were requested on different dates and are not untreated
experimental controls. Only the same-guide comparison has the clearly recovered
27 November request and 4 December stored baseline.

Some early standalone session evidence and the referenced temporary November
report archive were unavailable. Several planned follow-up outcomes were not
recovered. Retained raw sessions do exist, including echoed handoffs; missing
follow-up evidence is not proof an action never occurred. Do not claim an
approach was never attempted merely because it is absent from current HEAD.

Confirmed historical technical defects must remain distinct from possible
content quality, AI generation, duplication, authority, crawl prioritisation,
performance or response-variation factors. None is established as the current
site-wide cause. No penalty or compromise is established. The successful
27 November repeat does not erase the original failed test, and that failed
test does not establish a persistent shared defect. The security release is not
evidence of indexing improvement. Normal source-led editorial work/distribution
may continue using existing functionality under existing authority, not as a
proven indexing cure. Preserve 40/40/20 and all accepted safeguards.

### Append-only preservation and final state

The entire pre-existing 618343-byte documentation prefix has SHA-256
589d7cacf2ed2a6bf516cc0945a97a6e59c1330272ce2f9aa6b844f4e199b107 and is
preserved byte-for-byte. No runtime/test file, article, database, configuration or
historical evidence was changed. No production/crawler request, indexing action,
AI call, test, build, commit, push or deployment occurred. No suspended scheduler
worktree was accessed. Staging remains empty; this decision is an uncommitted
documentation append and must not trigger a documentation-only deployment.

Scheduler remains operationally ACTIVE according to the accepted preceding
release observation; no new check or configuration change is claimed here.
Historical indexing reconciliation: ACCEPTED / CLOSED. Underlying Google
indexing problem: UNRESOLVED. Discretionary development: FROZEN. Await the agreed
11 December stored-only review; no additional technical action authorised.
QA-OPS-001 remains HIGH OPEN.

## 4 December 2026 — physical-iPhone attempt; owner-directed bounded Safari substitute

The owner requested outstanding physical-iPhone acceptance. Relevant recorded
device history and qualifications were reviewed first: the accepted natural-height
minimum/image-layout closure, newsletter sizing, Admin Stages 1–3, public header,
article sharing, category filters and primary-location/AI geography releases
explicitly retain physical-device qualifications. Older responsive Safari evidence
must not be relabelled as actual iPhone acceptance. Completed regression suites,
builds and historical investigations were not repeated.

Actual iPhone Mirroring was accessed and displayed its local Touch ID/Mac-login
lock. No password or credential was entered. The owner was asked to unlock locally
and instead instructed: 'Use safari instead of'. The physical-device attempt
therefore remains NOT RUN / OUTSTANDING, not a website failure. No later iPhone
connection, native iOS share sheet, physical touch/keyboard or iOS clipboard
permission result is claimed.

Accepted production remains df795c47d3514394bfea698daf07898b1379cb37. The detached
release checkout matched; staging was empty, with only the existing documentation
append dirty. No fresh Render/GitHub release audit or deployment was undertaken.
Current public Safari pages and the existing authenticated Admin were inspected
read-only. The owner-approved substitution was bounded: no repeat of the complete
responsive-width matrix or every earlier fixture/acceptance case.

### Actual Mac Safari observations — not physical-device acceptance

Public evidence was captured in an isolated private Safari window to avoid
unrelated account-tab titles. Optional analytics was rejected there. Responsive
Design Mode displayed configured 390 x 900 at 80%, 2x; this is a Mac browser preview,
not an iPhone or a fresh numerical CSS-geometry/overflow certification.

| Requirement | Observed result / qualification |
| --- | --- |
| Branding, navigation and mobile menu | Desktop dark and configured-mobile branding/menu controls readable and contained. Expanded menu exposes Finance, AI & Tech and Newsletter, towns and Facebook follow access. Finance and AI & Tech clicks opened their correct category pages/headings. No follow/social publication action. |
| Mobile search | Search button opened the existing menu/search input and focus was observed on Search news. Delamere query returned one canonical article link; following it opened the correct Delamere article. Existing full Escape/keyboard matrices were not repeated. |
| Article reading and images | Delamere article expanded through Read more; sampled prose was readable in light appearance and article More Stories cards remained contained. Category-only badge was clean. Its portrait hero showed all four people head-to-foot. This is not a new certification of every compact crop, portrait or exact edge alignment. Accepted horizontal-cropping limitation remains. |
| Sharing | Existing compact menu displayed Share via device, Facebook, WhatsApp, email and Copy article link, without leaving the viewport in the sampled view. No external target or native OS share sheet was activated. Native iOS behaviour remains outstanding. |
| Copy link | Clicking Copy article link displayed Link Copied / Article link copied to clipboard and returned focus to Share. A separate paste readback did not match the article URL and contained unrelated clipboard contents. It was discarded without navigation or screenshot retention. Cause was not isolated; UI success is observed but end-to-end clipboard verification is INCONCLUSIVE, not a confirmed website defect. No further clipboard investigation authorised/performed. |
| Newsletter | Actual light-mode inline article form showed fully contained email field and Subscribe button with consent wording readable. No input entered and no subscription submitted. Earlier homepage/other-width acceptance retained rather than repeated in full. |
| Advertising / affiliate presentation | Homepage existing advertising proposition present; advertising page retained GBP15/29/59 per 30 days, upfront/manual-review/no-auto-renewal wording. Storage guide heading and affiliate-supported/commission disclosure readable in configured-mobile light view. No enquiry, checkout, advert or merchant affiliate click. Not fresh paid-campaign/attribution acceptance. |
| Admin | Existing authenticated Admin available. Overview/grouped navigation and Editorial state observed; privacy-cropped screenshot shows all six areas, Published articles, Add Article, Manual Review and Archive, Social Publishing signpost and loaded-count scope wording. This is visual reachability, not activation of operational controls. |
| Remaining Admin checks | Fresh category-filter/pagination interaction and primary-location/AI-assessment editor presentation NOT COMPLETED. Safari AX intermittently omitted page descendants; coordinate Add Article attempts failed windowNotFoundAtPosition even after raising the window. Final state did not show an opened editor. No save, location confirmation/clearing, AI review or operational action occurred. Existing accepted Safari/regression evidence remains, but no fresh or physical-device PASS is inferred. |
| Themes / overflow | Sampled public dark/light views were readable and visibly contained. No new visible horizontal clipping or confirmed layout defect established in saved samples. No exhaustive theme/route/width cross-product, quantified overflow audit or one-pixel root-width investigation. |

Confirmed new website defects: NONE ESTABLISHED by this bounded inspection.
Device lock, computer-control targeting failures and inconclusive clipboard
readback are acceptance qualifications, not demonstrated implementation causes.
No design preference or known accepted cropping trade-off was promoted into a
new defect. No implementation is authorised by this checkpoint.

### Saved evidence and privacy

Fourteen actual Safari PNGs plus evidence-manifest.json are preserved at:
/Users/iuliandumitrascu/.codex/visualizations/2026/07/17/019f6f1d-746b-7553-b7a2-09c7ec97ff37/device-acceptance-20261204-safari-substitute

The manifest records each image SHA-256, actual scope and the qualifications above.
Public captures contain no other account tabs. The Admin evidence is a crop
excluding browser chrome/private tab metadata; the private temporary full-window
capture used only for cropping was removed. No subscriber/customer identifiers,
credentials, unrelated clipboard contents or private account screenshots are
retained in the delivered evidence. Broad raw Admin-tree/image emission was
blocked by privacy review; allowlisted control observations and the privacy-safe
crop were used instead. No bypass or expanded data disclosure was attempted.

### Preservation and disposition

The entire preceding 637269-byte documentation prefix, SHA-256
515482e189bb2442d528127c6eb010b64e94d1ef34dbb5bd33e909b28abef024, is preserved
byte-for-byte, including the security release and accepted historical indexing
reconciliation/freeze decision. Only this documentation checkpoint was appended
inside the repository. Existing evidence, runtime/test files and unfinished work
were not changed. No tests, builds, article saves, paid AI requests, subscriber
operations, operational actions, commits, pushes or deployments were performed.
No suspended scheduler worktree was accessed. Staging remains empty.

Disposition: bounded Mac Safari substitution COMPLETE WITH QUALIFICATIONS;
full requested physical-iPhone acceptance remains OUTSTANDING. Native iOS sharing,
physical clipboard behaviour and uncompleted current Admin editor/pagination
checks are not closed. Await separate direction/access rather than repeating
accepted responsive checks or beginning development. Discretionary development
remains FROZEN; Google indexing remains unresolved and the 11 December stored-only
follow-up is unchanged. Scheduler remains operationally ACTIVE per the accepted
release observation, not a fresh check. QA-OPS-001 remains HIGH OPEN; preserve the
unresolved 22 November batch-3 qualification and all other operational findings.

## 5 December 2026 — bounded contextual Finance eligibility correction (local only)

The owner accepted the completed Finance eligibility historical review and
authorised implementation, not another historical investigation. The detached
release checkout and fresh read-only remote full-scrape-prod both identify
df795c47d3514394bfea698daf07898b1379cb37. No new Render deployment or production
change occurred. The existing uncommitted documentation prefix is preserved.

### Bounded implementation and preserved boundaries

Only frontend/src/utils/editorialPolicy.js and
frontend/src/pages/HomePageV1.jsx change runtime behaviour. The shared policy
disambiguates individual court tokens belonging to explicit affirmative banking
or insurance corporate takeover, merger, acquisition or business-transfer
approval phrases. Financial subject and transaction must appear in the headline;
incidental body references or a Finance category alone are insufficient. Negative,
requested, prospective and unrelated court clauses are not silently exempted.
Independent publisher crime labels, violent/property-crime, justice and fraud
signals retain their existing checks. No article-ID or publisher exception.

The homepage shopping check permits incidental "best" only in narrowly
institution-and-action-led household-finance policy reporting. Buying guides,
rankings/top lists, sponsored/affiliate/promotional copy and all separate filler
checks remain applicable. Neither exception returns early around the remaining
homepage safeguards. This is conservative deterministic phrase handling, not
semantic classification or certification of every legitimate financial story.

The separate Hero crime/public-interest guard, Hero selection, strict newest-first
Latest, Hero exclusion, identifier/title deduplication, existing four-card Top
Stories presentation and seven-day publication limit are unchanged. No candidate
limit, request contract, pool fallback, category allocation, generation quota,
40/40/20 strategy, layout, image handling, metadata, advertising, publication,
manual override, geographical or security contract changes. Prospective/refused
corporate approvals and noncriminal research "trial" ambiguities remain outside
this narrow exception. Existing publication-allocation reporting limitations
remain unresolved; no reporting repair or quota change was undertaken.

### Regression and build evidence

Existing modules HomePageV1.test.jsx and components/PublicHubPages.test.jsx were
extended, not replaced. The valid baseline RED run reproduced seven failures with
122 controls passing. A preceding fixture-helper Invalid time value mistake was
corrected before runtime implementation; its log is retained as superseded harness
evidence, not seven additional policy failures. Independent review then exposed
over-broad approval/noun handling and incomplete ranking boundaries. Supplemental
isolated runs reproduced six and three expected RED cases before correction.

Final verification: eight directly relevant suites, 397/397 passing tests
(139 focused homepage/public-hub cases plus 258 adjacent category, primary-location,
article-linking, sharing and monetisation-restraint cases). Earlier draft/follow-up
passes overlap and are not added to this total. Retained tests protect jailed
directors, burglary, criminal-bank counterexamples, mixed court clauses, negation,
prospective approval, product rankings/promotions, body-present/body-absent forms,
chronology, deduplication, request counts, Hero safety and publication freshness.

Final production frontend build succeeded with the existing Node fs.F_OK
deprecation and stale Browserslist notices; no dependency update. Generated output
is outside the worktree at /private/tmp/ct-finance-eligibility-20261205/build.
Both changed runtime sources match the final build's source maps. Baseline and
candidate CSS are byte-identical (SHA-256
d8e17cb713f5f3bd89892b4d0fc84cb0cb0e2484f4d06df064ab1c11c98d315c).
git diff --check passes. No unrelated metadata-test repair was bundled.

### Actual Safari comparison and independent review

The unchanged saved 78-candidate homepage response (SHA-256
589932bbf0b3aca562e3c82f81d8fbdedc40ffa7476055962e357395c4017b2f)
and frozen 2026-12-05T06:23:20Z clock were used in both loopback-only builds.
All production API forwarding and writes are blocked; no paid AI request, form
submission, production article edit, advert or merchant click was performed.
Original public CDN photographs load normally. API guide inventory and paid
placements are empty in both fixtures; existing static house guides and local
advertising promotion still render. This is not paid-campaign acceptance.

Actual Mac Safari at 1440px/light, 390px/dark and 320px/light showed both examples
absent before and eligible afterwards, with chronological, duplicate-free Latest
and no horizontal overflow in each sampled view. In the desktop DOM comparison,
energy enters Latest at position 6 and Coventry at position 9; Latest remains
capped at 36. These are frozen-data comparisons, not a new live inventory census.
The Hero remains article 6b13000fb16f0909f290c424. Visible Top Stories remain fresh:
before, the two Local controls plus Crewe investment and house-price reporting;
after, the same two Local controls plus the energy-policy article and Crewe.
Existing selection priorities, not a new quota/interleave, produce that change.
The separate court-sensitive Hero guard still excludes the bank approval.

The saved complete Coventry article also changes from rejected to eligible under
shared policy; energy remains shared-policy eligible and changes only through the
strategic homepage check. Revolut remains eligible. The retrofit control's
body-only research "trial" remains rejected while its summary-only form passes,
unchanged and explicitly not broadened in this correction.

Six actual Safari screenshots, selection audits, source comparison, all RED/GREEN
logs, final build log and gallery are retained at:
/Users/iuliandumitrascu/.codex/visualizations/2026/07/17/019f6f1d-746b-7553-b7a2-09c7ec97ff37/finance-eligibility-20261205/implementation/

Captures are privacy-cropped only; no conceptual image or page retouching. The
energy card's desktop full-width sixth slot is inherited existing geometry, not
a new full-width conversion. Existing paired rows, mobile arrangement, photograph
rules and accepted alignment trade-offs remain. Peirce's final read-only functional
review passes after the identified boundary fixes. Gauss's source/visual review
passes with qualifications: readable sampled labels/metadata, consistent spacing
and no visible overflow; the bank card is only partly pictured, so complete
bank-card photographic acceptance is not claimed. Responsive Mac Safari is not
physical-iPhone acceptance. All 111 mapped application-owned baseline frontend
sources were independently matched to the accepted baseline.

### Preservation and disposition

The entire pre-existing 645458-byte PROJECT_STATE.md prefix, SHA-256
872fdc0d850c339520231aaa8f0a861fe5a68fbfa1099f550091bd3382ef3435,
is preserved byte-for-byte. Original unfinished work and protected index/config
metadata remain unchanged; no suspended scheduler worktree was accessed. The
candidate consists of two runtime files, two existing test modules and this
append-only documentation. Staging remains empty. No commit, push or deployment.

Disposition: LOCAL IMPLEMENTATION VERIFIED, with the stated visual and conservative
phrase-coverage limitations; production remains unchanged. Discretionary work
otherwise remains frozen. Scheduler remains operationally ACTIVE as last verified,
not freshly rechecked or reconfigured. QA-OPS-001 remains HIGH OPEN; preserve the
22 November batch-3 qualification and all other operational/security findings.

## 5 December 2026 — independently committed Finance eligibility; owner-approved mixed Latest candidate

### Authority, sequence and policy supersession

The owner accepted the completed identical-inventory comparison and approved
Option B: freshness-controlled Local-first mixed Latest. This deliberately
supersedes strict GLOBAL chronological ordering for Latest ONLY. Earlier
chronology decisions and unsuccessful balanced-selection history remain above;
they have not been rewritten or represented as the current owner decision.
Newest-first publication order remains required WITHIN each existing pillar.
Hero selection, seven-day Top Stories selection, their separate priorities and
the existing five-selected/four-displayed distinction are not changed.

First, the exact accepted five-file Finance eligibility candidate was verified
against its approved hashes and evidence manifest and committed independently:

- Commit: e91fab17599bbe1a30639faf945b0ee04e87cc14.
- Parent: df795c47d3514394bfea698daf07898b1379cb37.
- Subject: Allow contextual Finance reporting in editorial eligibility.
- Exactly five files: editorialPolicy.js, HomePageV1.jsx, PublicHubPages.test.jsx,
  HomePageV1.test.jsx and this documentation.
- Worktree and staging were clean immediately after that commit. Accepted
  Finance tests/build, screenshots and independent reviews were preserved, not
  repeated for the commit. The mixed-Latest candidate is separate and UNCOMMITTED.

Neither change has been pushed or deployed. Last verified production remains
df795c47d3514394bfea698daf07898b1379cb37. Do not deploy Finance separately as part
of this task. Owner visual approval of the completed mixed candidate is pending.

### Bounded implementation and preserved behaviour

Only HomePageV1.jsx runtime selection and its existing regression module change:

- Repeat Local / Local / Business–Finance / Business–Finance / AI–Tech.
- Use existing exclusive getPrimaryPillar classifications, combining Business
  and Finance only for allocation; do not change stored or displayed categories.
- Newest valid publication first inside each pillar, using publishedDate only.
- Accept ages from zero through exactly seven days, inclusive; reject future,
  missing, null, empty, non-string, invalid and impossible ISO calendar dates.
  Recent creation/import dates and promotion flags cannot rescue stale records.
- Filter shared-editorial and strategic eligibility before allocation. Latest
  does not use the empty strategic-pool fallback to unsuitable/raw inventory.
- Deduplicate fresh IDs/titles before bucketing; exclude the active Hero. Latest
  still does not consume the shared dedupe pool used by other homepage sections.
- Where the requested pillar is unavailable, use the newest remaining strategic
  pillar. Once all three strategic queues exhaust, eligible fresh UK/Other
  coverage remains available. This reproduces the explicitly approved comparison;
  UK is prioritised as fallback, not categorically excluded.
- Stop at 36, or earlier if eligible fresh supply runs out. Retain desktop initial
  12 and mobile initial four, existing expansion and image/text-headline rendering.
- Helper wording: "Recent reporting from Cheshire, business, finance and AI & tech."

No change to backend retrieval, the 80-candidate request, 36 selection maximum,
scheduler, publication quotas, Hero/Top Stories, other section selection, article
records, dates, geography, categories, metadata, routes, sharing, Admin, newsletter,
advertising, typography, styling, image handling or accepted layout safeguards.
The intended publishing strategy remains 40% Cheshire Local / 40% Business and
Finance / 20% AI and Technology; this change is presentation, not quota reporting.

### Controlled regression and build verification

New-policy RED evidence was retained: 16 failed / 97 passed against the committed
Finance runtime. Initial implementation passed 113 homepage tests and all 420
tests across eight relevant modules. These are overlapping, not additive totals.

Peirce identified a lowercase ISO separator edge case: Date.parse accepted
2026-11-31t00:00:00z as a normalised date. A focused regression demonstrated one
failure / nine passes before the case-insensitive calendar-prefix correction.
Final verification after that correction: EIGHT SUITES, 421 TESTS PASSED, including
114 homepage tests. No test skipped in the final eight-suite run. Suites:

- HomePageV1.test.jsx; PublicHubPages.test.jsx; CategoryPage.test.jsx.
- CategoryDisplayLabels.test.jsx; PrimaryLocationDisplay.test.jsx.
- ArticlePageV2MonetisationRestraint.test.jsx.
- ArticlePageV2ContentLinks.test.jsx; ArticlePageV2Sharing.test.jsx.

Coverage includes LLBBT allocation, sufficient and sparse supply, missing-pillar
fallback, UK-only fallback, exclusive aliases, newest within pillars, seven-day
boundary ±1ms, future/invalid publication dates, no import rescue, no stale quota
fill, unsuitable-only inventory, identifier/title dedupe, unchanged Hero and
Top Stories controls, expansion and mobile-four presentation. Only intentionally
superseded Latest chronology/stale-fill assertions changed. General layout
fixtures now use dates relative to the controlled clock; explicit historical
age tests retain their own dates. Existing Finance/crime/promotion regressions
and unrelated visual safeguards remain passing.

Final frontend production build: COMPILED SUCCESSFULLY. Built outside repository
at /private/tmp/ct-latest-implementation-20261205/build. Main bundle
main.383291bc.js SHA-256:
18406e72cf1ab6bf877ed7b76dacc76ed4b7f1c181ebbb19b65cf92b166ffcae.
CSS main.680094cf.css SHA-256:
d8e17cb713f5f3bd89892b4d0fc84cb0cb0e2484f4d06df064ab1c11c98d315c,
BYTE-IDENTICAL to accepted Finance baseline CSS. No dependency installation.

### Actual Safari comparison and allocation evidence

Durable evidence directory:
/Users/iuliandumitrascu/.codex/visualizations/2026/07/17/019f6f1d-746b-7553-b7a2-09c7ec97ff37/latest-mix-comparison-20261205/implementation

Reuse the original 78 captured candidates and frozen clock
2026-12-05T06:23:20Z; no new live inventory investigation. Inventory SHA-256:
589932bbf0b3aca562e3c82f81d8fbdedc40ffa7476055962e357395c4017b2f.
Loopback-only inert harness blocks non-GET and forwards no production APIs.
Original public images load normally. No operational actions, artificial advert
clicks, paid AI requests, article mutations or scheduler actions occurred.

13 actual Safari captures: matched A/B opening and secondary cards at desktop
1440px light and responsive mobile 390px dark; candidate 320px light controls,
1440px dark opening, Hero and Top Stories. All nine B captures were repeated
against the FINAL compiled date-hardened candidate; pre-hardening originals are
retained separately. Privacy-cropped PNGs remove browser chrome only. They are
not conceptual mock-ups. Owner-review.html presents the before/after gallery,
first 12, every selected article, timestamps, movements and freshness metrics.

Ten actual Safari DOM audits match the approved model's selected IDs exactly,
including all 36, desktop initial 12 and mobile initial four. Hero ID unchanged:
6b13000fb16f0909f290c424. Four displayed Top Stories IDs unchanged in every audit:
6b12574ead462dd7733dfa3d, 6b12573ead462dd7733dfa3c,
6b12ab50ad462dd7733e0278, 6b0d6583be6f464f49afdbe7.
All recorded selections unique and without horizontal overflow.

Frozen-inventory result, 36 selected:

- 17 Local, nine Business, three Finance, seven AI & Tech, zero UK.
- Strategic pillars: 47.2% Local / 33.3% Business–Finance / 19.4% AI–Tech.
- Only 12 fresh Business–Finance candidates available (ideal cycle requests 14);
  fresh Local fills two gaps. Two eligible UK candidates remain available, but
  sufficient strategic supply means neither enters this 36.
- Longest pillar/category run falls from seven Local to three Local at the tail;
  opening five-AI run becomes one-at-a-time AI slots. Existing category identities
  mean six Business–Finance selections also contain AI-topic keywords; do not
  describe the displayed-category mix as semantic topic classification.
- Oldest 120.381 hours (baseline 109.389); mean 61.083 hours (baseline 58.955);
  no selected article older than seven days. 15 within 48h, 19 within 72h.
- First 12 oldest 48.389h and mean 31.410h. The mix intentionally trades some
  global immediacy for recent editorial balance. No stale filler is introduced.
- Two additional Business–Finance selections displace the two UK baseline
  selections; 31 shared articles move and three keep their positions. Complete
  machine-readable list and timestamps: candidate-allocation.json.

### Independent review, qualifications and preservation

Peirce final functional review: PASS after the demonstrated lowercase date fix;
no further blocking findings. Gauss independent source/visual review: PASS for
the sampled actual Safari captures, with retained geometry, alignment, guides
and advertising and no blocking clipping/overlap/visible overflow. Final-build
representative captures received independent visual PASS. One 320px secondary
capture contained Safari's "web page was reloaded because a problem occurred"
notice. Its cause is not established by the screenshot. The warning capture is
retained as B-320-secondary-reload-warning.jpg/png; a fresh actual Safari capture
of the same control is clean. No warning was cropped away or runtime change made
to obtain the clean capture. Retain this isolated browser-evidence qualification.

These are frozen-fixture responsive MAC SAFARI results, not physical-iPhone
acceptance. Differing article content and scroll framing prevent pixel-difference
claims. Existing image-card versus text-headline handling is unchanged. Freshness
is evaluated when the existing selection memo recalculates; no new background
timer or automatic reload is introduced. This is not a forecast of release-day
inventory or evidence of generation quotas. Original photographs, controlled
landscape crops, natural-height minimum, portrait protection, paired arrangement,
mobile layout, advertising slots and important-subject safeguards remain required.

The entire pre-existing 653270-byte documentation prefix, SHA-256
b5605335398fef3e1a6aee63b00f785afcf0a7a298521ebe57efe6c598c97037,
is preserved byte-for-byte. The original repository remains at b25bc92 with its
unfinished diff and protected index/config unchanged. No suspended scheduler
worktree accessed. Latest candidate: one runtime file, one existing regression
file and append-only documentation; staging empty. Exact hashes and saved
artifact integrity are recorded in implementation/evidence-manifest.json.

Disposition: FINANCE COMMITTED LOCALLY; MIXED LATEST LOCAL CANDIDATE VERIFIED,
AWAITING OWNER VISUAL APPROVAL. NO PUSH OR DEPLOYMENT. Discretionary development
otherwise remains frozen. Scheduler operationally ACTIVE as last verified, not
freshly polled or changed. QA-OPS-001 remains HIGH OPEN. Preserve all existing
operational/security qualifications, including 22 November batch-3.

## 5 December 2026 — Finance eligibility and mixed Latest released together; programme closed

### Authorised release identity and preservation

The owner approved the two independent homepage commits as ONE production release:

1. e91fab17599bbe1a30639faf945b0ee04e87cc14 — Allow contextual Finance reporting
   in editorial eligibility; parent df795c47d3514394bfea698daf07898b1379cb37.
2. 8b85baa38ba6937f42453cb9a4377c6917eca843 — Restore freshness-controlled
   Local-first mixed Latest presentation; parent e91fab17599bbe1a30639faf945b0ee04e87cc14.

Exact final LIVE production commit: 8b85baa38ba6937f42453cb9a4377c6917eca843.
Render automatic deployment: dep-dc9tqhss728c738bdt3g.

Both commit ancestries and their authorised scopes were verified. All five
Finance committed-file hashes and all three final Latest hashes matched the
accepted manifests, including exact documentation hashes at each checkpoint.
Combined scope is five unique files: editorialPolicy.js, HomePageV1.jsx,
PublicHubPages.test.jsx, HomePageV1.test.jsx and PROJECT_STATE.md. Release worktree
was clean with empty staging before push. All 58 mixed-candidate evidence artifacts,
accepted builds, byte-identical candidate CSS and original unfinished/protected
repository state were unchanged. No suspended scheduler worktree was accessed.

The complete preceding 664339 documentation bytes are preserved as the exact
prefix, SHA-256 4b1febfa428e4bc9b9f020aa70c46bc5bf04945142a0df95b5607378982a4d70.
Before-image: homepage-release-20261205/PROJECT_STATE.before-release.md in the
durable evidence root recorded below. Earlier local-only and pending-approval
checkpoints remain historical evidence; this append records their later release.

### Safety gates and one push

Fresh GitHub ls-remote verified full-scrape-prod at the expected df795c47 parent.
Origin remained git@github.com:julian07891-cmyk/cheshiretoday-migration-.git.
Actual authenticated Safari showed that parent Live on Render, no conflicting
deployment, Auto-Deploy On Commit on full-scrape-prod and one configured instance.

Admin authentication returned HTTP 200/valid=true. Final pre-push activity at
2026-12-05T09:45:27.152418+00:00 returned HTTP 200, known/ok, process_local,
coverage active_operations_v1. All eight counters were zero: article_generation,
article_import, article_maintenance, daily_brief, weekly_roundup,
manual_newsletter, admin_ai and provider_evidence. all_instances_covered=false
is retained explicitly. This is point-in-time process-local evidence, not a
distributed exclusion lock or guarantee that later activity cannot begin.
The one configured instance was independently observed in Render. Scheduler was
running with eight jobs; next generation was 12:00 UTC, outside this release window.

Executed exactly ONE normal fast-forward push, df795c4..8b85baa, containing both
commits to origin/full-scrape-prod. No force push, separate intermediate release,
manual deployment, duplicate push, restart command or configuration change.
GitHub was verified at the full final approved SHA after push and again after
live acceptance. Render showed trigger Auto-Deploy, start 5 December 09:45:43 UTC,
duration 3m 3s, Deploy succeeded|Live for the exact full approved final commit.
Render's authorised automatic build is not a repeated local verification build.

### Actual live Safari acceptance

Live homepage source includes the mixed selection and helper wording:
"Recent reporting from Cheshire, business, finance and AI & tech."
Verified both the root homepage and a cache-distinguishing release-check query.

The actual 36 expanded Latest DOM identities were recorded in Safari at
2026-12-05T09:52:35.657Z, reconciled with the existing bounded limit=80 public API
response (78 records). Captured before/after response bytes matched SHA-256
589932bbf0b3aca562e3c82f81d8fbdedc40ffa7476055962e357395c4017b2f.
This was observed, not assumed from the historical fixture; it is not a full
database census or evidence that scheduled publishing stopped.

All 36 actual IDs exactly matched the approved policy applied to that same live
inventory. Publication timestamps, not creation/import timestamps, establish:

- Opening Local / Local / Finance / Finance / AI & Tech.
- Newest-first order within each existing exclusive editorial pillar.
- 17 Local, nine Business, three Finance, seven AI & Tech; zero selected UK.
- Strategic mix 47.2% / 33.3% / 19.4%, not an assertion of exact quotas.
- Fresh non-Hero supply: 29 Local, 12 Business–Finance, seven AI–Tech, two UK.
  UK remains eligible fallback after strategic supply exhausts, not excluded.
- Missing Business–Finance supply at slot 33 uses the newest available AI story;
  slots 34 and 35 use fresh Local. Net allocation has two more Local than the
  ideal 36-slot cycle, without promoting stale or unsuitable stories.
- Maximum 36; every selected publication within seven days. Oldest 123.868 hours,
  mean 64.571 hours, youngest 13.104 hours at the recorded observation time.
- No duplicate IDs or normalised titles; active Hero excluded. All selected
  records pass the retained shared and strategic eligibility predicates.
- Desktop initial 12 and mobile initial four match the corresponding prefixes
  of the expanded 36. Mobile 390px width/scroll width both measured 390px.

Actual first twelve, publication timestamps in December 2026 (UTC/UK winter time):

| # | Article | Display category | Published |
|---|---|---|---|
| 1 | Knutsford's Moor Pool dredging begins to improve water quality | Local | 4 Dec 05:00:00 |
| 2 | New 20-minute-a-week strength training studio opens in Nantwich | Local | 4 Dec 00:00:00 |
| 3 | The chancellor wants us all to fix our energy bills. But what's the best deal for you? | Finance | 4 Dec 07:00:38 |
| 4 | Coventry Building Society takeover of Co-op Bank approved by High Court | Finance | 4 Dec 00:00:00 |
| 5 | Researchers try and pin down exactly how fickle AI is with its changing answers | AI & Tech | 4 Dec 20:46:21 |
| 6 | Up to 1,100 new homes could be built at Manor View in Alsager | Local | 3 Dec 11:08:00 |
| 7 | What's on in Nantwich this weekend: Christmas Market and Stand Up Comedy | Local | 3 Dec 10:55:00 |
| 8 | Jensen Huang says AI chips were smuggled into China in bruising Senate hearing | Business | 3 Dec 23:02:31 |
| 9 | China seeks to regulate relationships between humans and robots | Business | 3 Dec 18:53:03 |
| 10 | Tech giants agree to 10 rules for AI development after meeting with the King | AI & Tech | 4 Dec 18:26:00 |
| 11 | Home Bargains to close all Cheshire stores on Boxing Day and New Year's Day | Local | 3 Dec 10:33:13 |
| 12 | Paralympic legend unveils Macclesfield Hospital's new breast cancer diagnostic technology | Local | 3 Dec 06:00:00 |

Exact unabridged titles, IDs, original timestamp strings, stored/display categories,
ages, all 36 rows and fallback positions are preserved in live-allocation.json.
Several source timestamp strings lack timezone suffixes. These age measurements
use the observed UK winter/UTC browser interpretation, not independently verified
source-timezone provenance. No timestamp or timezone-normalisation change was
made. Classification counts describe existing exclusive mappings, not semantic
topic proportions or a complete publishing-allocation census.

Hero remains 6b13000fb16f0909f290c424 (Cheshire West care-leavers story). Four live
Top Stories: Nantwich strength studio (4 Dec 00:00), Moor Pool (4 Dec 05:00), energy
policy (4 Dec 07:00:38), Crewe investment (30 Nov 06:00); all within seven days.
Before release Top Stories contained the same two Local stories, Crewe investment
and house-price forecast. The newly eligible energy-policy article enters through
the separately approved Finance correction, displacing the house-price slot.
Do not call that change a Latest-mixing regression or a natural new publication:
the captured bounded inventory was unchanged. Hero/Top selection logic itself is
unchanged; the Latest ordering block does not consume their shared dedupe pool.

### Visual, operational and evidence qualifications

Actual desktop Safari (1195px normal window), Safari Responsive Design Mode at
390px mobile and configured 1440px desktop were inspected. The configured 1440px
view reports innerWidth/scrollWidth=1439 at 75% preview scale; no overflow or
visible defect established, and no unrelated one-pixel investigation undertaken.
Light/dark captures show the retained first three feature cards, paired secondary
cards, inherited full-width sixth card, readable labels/metadata, existing image
handling, guide strip and advertising positions. No new clipping/overlap or visible
horizontal overflow in sampled views. No article, ad or affiliate link clicked.
Gauss's independent live visual review of four saved captures returned qualified
PASS, restricted to actual responsive Mac Safari, not physical-iPhone acceptance.
No functionality or deployment identity is inferred from visual review alone.
Peirce's additional read-only release reconciliation returned PASS: 36 unique
IDs/titles, Hero exclusion, within-pillar chronology, freshness and fallback slots
33/34/35 agree with the saved evidence. The final report explicitly distinguishes
energy at Top Stories #3, Crewe at #4, existing category mappings, bounded-payload
scope, timezone interpretation and Mac-responsive-only acceptance.

397-test Finance and 421-test mixed-Latest acceptance evidence, successful builds,
original screenshots and independent reviews remain preserved. No tests or local
builds repeated. Crime/promotion vetoes, invalid-date boundaries, empty/sparse
inventory and UK fallback remain supported by accepted offline regression evidence;
no artificial adversarial content or operational mutation was introduced in production.
The bounded public API uses content-null summaries; no new full-body semantic
classification claim is made. Existing Business articles about AI remain Business.

Post-release authenticated activity at 2026-12-05T09:57:41.888563+00:00 returned
HTTP 200, known/ok, all eight counters zero. Scheduler freshly reported
scheduler_running=true with eight jobs: operationally ACTIVE. Next generation
12:00 UTC and evening 18:00 UTC; next Daily Brief 7 December 07:30 UTC. This task
did not change scheduling, send newsletters or authorise scheduler development.

Durable release evidence:
/Users/iuliandumitrascu/.codex/visualizations/2026/07/17/019f6f1d-746b-7553-b7a2-09c7ec97ff37/homepage-release-20261205

Includes release-acceptance.html, live-allocation.json, actual Safari AX audits,
original JPEGs and browser-chrome-only privacy-cropped PNGs, Render status/source,
preflight/operational snapshots and before-image. No forms submitted, article
records changed, paid AI requests, artificial clicks, publication/maintenance
actions or subscriber operations. Physical-iPhone acceptance remains outstanding.

### Permanent disposition

The Local-first mixed Latest policy now SUPERSEDES strict GLOBAL chronological
Latest. Preserve seven-day publication freshness, newest within each pillar,
flexible 40/40/20 presentation, fresh UK fallback, existing 36/mobile-four limits,
Finance safeguards, Hero exclusion/dedupe and existing Top Stories behaviour.
Publishing quotas, scheduler, backend retrieval limits, categories, geography,
SEO/security, article sharing, Admin, newsletter, visual standards and advertising
remain unchanged by this release.

HOMEPAGE IMPROVEMENT PROGRAMME CLOSED after successful scoped live acceptance.
Retain the discretionary development freeze and return to commercial observation.
This release append remains uncommitted; do not trigger a documentation-only
deployment. Preserve all historical evidence and original unfinished work.
QA-OPS-001 remains HIGH OPEN and all other operational/security qualifications
remain in force, including the 22 November batch-3 finding.

## 5 December 2026 — location pilot closed; publishing-allocation reconciliation

### Accepted editorial disposition

The owner accepted and closed the Nantwich commercial-lettings correction for
article 6b10087f25865082a660013c. Exactly one supported Admin editor save added
primary_location={kind:place,label:Nantwich,confirmation:manual,status:confirmed}.
The immediately refreshed private record was captured at 14:00:23.730 UTC; the
save set manual_edited_at=2026-12-05T14:00:49.726782+00:00 and
updated_at=2026-12-05T14:00:49.726828+00:00. Only those three stored fields and
the derived Admin revision differed. All other returned fields were identical.
Actual Safari displayed Local · Nantwich; canonical identity, publication date,
content, images, routing, tags and protection/featured/force-live states remained
unchanged. Record/source-query verification confirmed unchanged hub eligibility;
this was not a fresh exhaustive hub census. Peirce's read-only review passed.

Private before/after records, screenshot, full diff report, metadata, hashes and
independent review remain preserved at:
/Users/iuliandumitrascu/.codex/visualizations/2026/07/17/019f6f1d-746b-7553-b7a2-09c7ec97ff37/nantwich-location-correction-20261205.

Little Daydreamers/Astbury, Manor View/Alsager and Home Bargains/Cheshire-wide are
DEFERRED by owner decision. The existing full-editor PUT always sets manual-edit
protection/timestamps and can materialise absent featured/force_live defaults and
image dimensions. Manor View's authenticated 14:55:39 UTC read was unchanged from
the accepted preflight; its normal preview loaded 1000 × 563. No save occurred.
Do not create a location-only endpoint, use bulk backfill, bypass authentication/
revision/publication safeguards or treat these three corrections as authorised.

### Review scope and current authority

Accepted production remains 8b85baa38ba6937f42453cb9a4377c6917eca843, Render
dep-dc9tqhss728c738bdt3g, as previously verified. The release checkout is detached
at that commit; this assessment made no production requests or fresh deployment
claim. Reused the completed 5 December Latest reconciliation and its saved
dated-stock report instead of repeating the 36-article/homepage investigation.
Read relevant current source, actual historical Git diffs, Project Master,
Decision Register, Editorial Evolution, Article Pipeline/Scheduler architecture,
engineering history and retained redacted session evidence. Used grep, not rg.

The current strategy remains 40% Cheshire Local / 40% Business and Finance /
20% AI and Technology, subject to editorial quality. Older wording in
CT-DEC-006 and Editorial Evolution describes 40% Local / 40% UK / 20% combined
Business-Finance-AI-Tech. Preserve it as historical evidence, not the current
measurement denominator. Raw UK/legacy/unknown stock must remain separately
identifiable rather than being silently forced into the three strategic pillars.

### Relevant history reconciled against actual changes

| Date / evidence | Actual change or investigation | Outcome and present relevance |
| --- | --- | --- |
| February–March; 6b928d4, 6e77dd4, retained Latest history | Homepage mix and eligibility iterations | Presentation, not a publication-event reporting system. Reused the completed reconciliation; no homepage re-investigation. |
| 3 March ef77028; 11 March 13daa62 / 32f88f8 | Visible-pool ratio block used 18 Local / 12 Business / 6 AI / 9 other UK in a 45-record pool; then gated behind ENABLE_RATIO_REBALANCE, default off, with indentation repair | Not a 40/40/20 publishing quota. Historical concerns about automatic stock reduction remain; do not re-enable it to improve a chart. Current live environment value was not newly inspected. |
| 10 March 4e58cc1 / 76cf49b | Replaced age-based daily archiving with keep-newest-65, then exactly reverted it | Reverted count-based pool experiment, not a measurement solution. |
| 29 March ecbdaba; 11 April 6891265 | Added Finance/Tax and Property processing before UK; then changed direct hybrid defaults to Local 5, UK/Finance group 7, Business 5, Tech 5 and increased Finance preference | Retained/refined supply controls. Request targets and raw categories are not actual public output or semantic pillar totals. |
| 2 April 11d98cd / ad2e3b2 | Scheduled request count 4→8; stopped automatic hard-delete cleanup after generation because source-dated new imports could be deleted | Volume target changed; automatic age-based hard deletion remains disabled in this path. Source publication age is not import/publication time. |
| 24–25 May a2bcb74 / 23c8595 | Added total/public/manual-review response counts, then removed that exact change in the broader import/Gemini rollback | Retained session evidence records a deployed result total=1, public=0, review=1. The rollback is real; it does not prove the reporting distinction was rejected as a concept. |
| 27 May 65214c3; 29 May c8c5ff8 / 718a94b; 22 June c5475ee | Prioritised Local before Business/Tech; requests 8→12; reintroduced public/review counters with a four-public cap, later raised to six | Current scheduled cap is six public insertions per run; excess eligible candidates can be hidden for review. No exact 40/40/20 per-pillar public allocation was introduced. |
| 24 July be5c4ed / dc18e65; 27 August 9bf8877 | Protected owner-approved records, excluded hidden/insufficient-content records from cap slots, restored eligible auto-cap/ratio archives, then streamed scalar planning | Retained. Current pool planner prioritises flags/hybrid dates, not three-pillar publication quotas. Some older narrative claims of balanced live-pool enforcement exceed these actual diffs and current planner. |
| 31 July 42736f9; 1 August cac9b24; 4 August 5e1a875 | Added phase/memory counters, first-party engagement analytics and scheduled log-only similarity insertion diagnostics | Retained, but none is a complete first-publication ledger. Similarity logs can identify successful inserted IDs/context; they lack universal visibility/actor/category-event coverage and fail open. |
| 14–15 October retained natural-run reports | Successful scheduled runs with mixed retained category counters, hidden-review records and later cleanup | Evidence of execution and bounded insertion accounting, not daily/weekly public allocation. The 15 October wrapper total 28 was explicitly not a public-visible count. |
| 1 November retained owner-supplied execution checkpoint | Hybrid subtotal Local 4 / UK 0 / Business 1 / Tech 5 = 10, while separate summary reported 21; hidden review present, cleanup removed zero, ratio block disabled | Accounting distinction remains unresolved. Do not substitute either total for public publications or infer the discrepancy's cause. |
| 5 December retained by-date report and e91fab1 / 8b85baa | Dated report returned 75 Local rows while known recent Tech controls were omitted; subsequent Finance eligibility and mixed Latest changes were frontend-only | Report is incomplete matched stock. Current LLBBT mixed Latest is owner-approved presentation only; it does not change generation, backend supply or establish publishing allocation. |

### Current generation and reporting behaviour

Source anchors: server.py _generate_articles_internal (about line 2100),
HybridNewsRequest (2379), _import_hybrid_news_internal (2527), response (3840),
Admin date/stats routes (10891/10939), cap planner (20057) and scheduled wrapper
(20238); app/admin_analytics.py; app/article_generation_observability.py;
app/editorial_similarity_shadow.py; app/news_feed_service.py.

* Three configured daily London-time runs request count=12 with public cap=6.
  The wrapper derives Local target int(12×0.6)=7 and UK/Finance-group target
  int(12×0.4)=4, while Business and Tech each retain their independent default
  target of five. Thus the request's name/count is not a total-public quota or a
  40/40/20 calculation. Gates, duplicates, available supply and budgets can reduce
  output; early hidden-review paths can add retained records outside those target
  counters. These are source contracts, not new measured production totals.
* Processing order is Finance/property/UK, Local RSS, Business, Tech, then Local
  fallback. Suitable records consume a shared public cap in processing order;
  there is no per-pillar reservation of those six public slots. Do not infer
  actual under/over-publication from this alone or change quotas in this task.
* Category imported counters count retained inserts, including hidden review.
  The response separately has public_imported and manual_review_imported, but
  the scheduled wrapper reduces it to generated/Cheshire/UK fields and does not
  persist a complete per-category visibility result. The ordinary category
  summary also omits a separate Finance total. No specific old subtotal mismatch
  is explained merely by these observations.
* Cap/restoration runs after imports and duplicate/short-content cleanup follows
  in the scheduled wrapper. Current stock can therefore differ from insertion
  visibility, and restored historical records are not new first publications.
* RSS source dates may be strings or BSON datetimes. Manual Add sets publishedDate
  to server creation time; imported publishedDate normally describes the source,
  not Cheshire Today's first public exposure. created_at is missing on some
  existing records and may be assigned during feed parsing, not public insertion.
  updated_at/manual_edited_at describe edits; Nantwich proves a location-only
  correction can refresh them without publishing a new article.

### What existing evidence can and cannot establish

| Required distinction | Reliable bounded capability | Limitation |
| --- | --- | --- |
| Newly published | A particular directly witnessed creation/visibility transition can be evidenced | No complete durable first-publication timestamp/event history across paths; 24-hour/seven-day totals UNKNOWN. |
| Manual versus automatic | Specific Admin evidence and scheduled insertion-ID logs can establish individual cases | Source/author/manual flags/AI flags do not certify the original publishing actor; no complete actor/run join. |
| Existing-record rewrite | Before/after images and revision evidence can prove a particular update | Current flags and last-edit timestamps cannot enumerate all historical rewrites or separate them from metadata-only edits. |
| Hidden Manual Review | Current Admin state and explicit hidden/review flags; some insertion/review counters | A record's current state is not its complete visibility timeline; category import totals include review inserts. |
| Archived records | Existing legacy archive flags and archived_articles provenance support particular cases | Stock reports and two storage systems are not an append-only publication history; cap restoration and previous deletion complicate reconstruction. |
| Rejected/duplicate candidates | Some skip/rejection/duplicate counters and retained run logs, including Nub-specific counters | Coverage is path-specific; rejected records need not be stored, logging is not a complete denominator, titles can be truncated. |
| Stored category versus editorial subject | Existing alias mappings identify raw category groups; complete-content editorial review can classify a bounded cohort | Source defaults/keyword overrides are not full semantic subject certification; AI stories can remain Business. Preserve raw categories and uncertainty without double counting Local economic stories. |

GET /admin/articles/by-date uses a string comparison on publishedDate, no hidden-
review exclusion and only the main collection, even with include_archived=true.
Its end-of-day string boundary is not a normalised UTC event boundary. The stats
route's raw-category/current-stock and seven-day source-date counts are likewise
not publication events. Pagination completeness cannot repair the population.
The existing 50-item Admin retrieval limit and loaded-count wording remain intact.

Admin Analytics measures first-party article views/current category joins,
Facebook attribution, newsletter and commercial activity, not publication
allocation. The client Activity Log is an in-memory last-100 list, not durable
publishing audit evidence. Scheduler status reports configured jobs/next runs;
process-local active-operation counters and expiring/deleted locks are not run
history. Memory phases and shadow logs are useful retained operational evidence,
not coverage-certified 24-hour/seven-day publication totals.

VERDICT: actual newly published 24-hour and seven-day Local/Business-Finance/
AI-Tech allocation is UNKNOWN from the currently retained evidence. No percentage,
quota breach, zero-output period or compliance claim is inferred. Historical
deployment/log gaps and missing actor/first-visibility records remain unavailable;
do not fill them from homepage candidate counts, request quotas or Mongo IDs.

### Smallest useful next action and preservation

At a future normal scheduled run, retain the existing start/lock, insertion-ID/
context, review, cap and cleanup evidence; reconcile only that bounded logged
cohort through existing Admin reads. Report retained insertions, hidden-review
records and post-cleanup visibility separately, with completeness and subject-
classification qualifications. This can improve per-run evidence, not repair a
missing seven-day history. Do not manually trigger generation or pretend that
an incomplete logged cohort is the whole day's publishing output. Any stronger
reporting contract requires a separately approved evidence-led scope, not a
quota change, unbounded database reconstruction or new infrastructure now.

No runtime, scheduler, quota, database, article, AI/provider, tests, build, commit,
push or deployment action occurred. No suspended scheduler worktree was accessed.
Preserve Local-first mixed Latest with seven-day publication freshness, newest
within pillars, UK fallback, existing caps, Hero/Top Stories and every editorial,
visual, geographical, security and commercial safeguard. Discretionary development
remains frozen. Scheduler remains operationally ACTIVE as last verified, not
freshly inspected or changed in this read-only historical assessment.

All previous 676,238 documentation bytes remain the exact prefix, SHA-256
4a99566ec76a69c08ca3a4de31d856ec87e1dc899ed46c078c6057b0bb297002.
Private before-copy: publishing-allocation-review-20261205/PROJECT_STATE.before.md
under the existing thread visualizations root. This documentation append remains
uncommitted; no documentation-only deployment is authorised.
QA-OPS-001 remains HIGH OPEN; preserve all other unresolved operational/security
findings, including the 22 November batch-3 qualification.

## 5 December 2026 — single normal midday publishing run observed

Reused the accepted allocation history; no repeated homepage/history investigation.
Current production remains 8b85baa38ba6937f42453cb9a4377c6917eca843. Actual
authenticated Safari Render still displayed that exact Live source and deployment
dep-dc9tqhss728c738bdt3g before log inspection. No release action occurred.

### Run identity and evidence boundary

The newest normal completion visible in the last-24-hours completion search was
the 5 December 12:00 GMT/UTC scheduled midday job on instance 5t8vf. The same
search also showed the earlier 06:00 and previous-day 18:00 completions; those
runs were not investigated. For the single selected run, retained application
logs were narrowed to 11:59:50–12:06:00 UTC.

* job_started: 12:00:00.002; lock_acquired: 12:00:00.274.
* Normal completion message: 12:05:09.865; final job_completed and APScheduler
  successful return: 12:05:09.991. Reported elapsed time: 309.99 seconds.
* Twenty-one distinct successful insertion IDs in scheduled similarity logs
  match the wrapper's 21-total summary. The main-record indexing/cleanup counts
  also moved from 6,370 to 6,391. These controls reconcile this retained cohort;
  they do not establish a complete rejection or seven-day publication ledger.
* Six bounded authenticated Admin GETs captured the cohort: one existing Manual
  Review page limited to 100, four exact-ID published searches limited to one,
  and one exact-ID archive search limited to one. Unrelated review-page rows
  were filtered out in the browser before private evidence export. All returned
  HTTP 200; all 21 insertion identities were located. No unbounded database scan
  or direct database access was performed for this observation.
* Admin record capture finished at 15:48:43.293 UTC. Three read-only public detail
  GETs completed by 15:51:32.044, all HTTP 200. Their complete title, intro, body,
  category, source URL, image and publication timestamp matched Admin readback.

### Targets, discovery and actual insertion outcomes

The accepted source-derived normal-run contract is wrapper count=12, Local
target 7, UK/Finance-group target 4, and independent Business/Tech defaults of
five each, with a shared public insertion cap of six. These are configured
candidate targets, not measured publications or an exact strategic split.

Observed discovery counters were 1,453 all-feed candidates and 205 dedicated
Local candidates. They can overlap and must not be added as a unique processed
total. Total candidates actually examined, globally rejected or duplicate-skipped
remain UNKNOWN.

| Insertion path | Successful new records | New public | Hidden review |
| --- | ---: | ---: | ---: |
| Ordinary Local processing | 5 | 2 | 3 |
| Early Local Manual Review routing | 7 | 0 | 7 |
| UK category processing | 4 | 0 | 4 |
| Tech category processing | 5 | 1 | 4 |
| Total | 21 | 3 | 18 |

No Business or Finance record was inserted in this cohort. All 18 hidden-review
decisions are present in the retained insertion-time review/queue logs and agree
with the current readback: 17 non-archived Manual Review records and one hidden
archived review record. Raw stored categories are Local News 12, UK News 4,
Tech 5, Business 0 and Finance 0. These are retained-record categories, not public
or semantic pillar totals.

The ordinary summary's 5 Cheshire + 4 UK + 0 Business + 5 Tech = 14 differs from
the wrapper's 21 because seven early Local Manual Review inserts do not enter
that ordinary Local counter. The seven corresponding IDs are directly present
with local_rss_manual_review context. This reconciles THIS run's 14-versus-21
accounting; it does not retrospectively explain November's different totals.

Existing-article content rewriting was not part of this traced scheduled path:
the provider expansions here produced new inserted records. This is not a claim
that no other editor or process rewrote anything elsewhere on the site. Sitewide
existing-article rewrite totals remain UNKNOWN.

### Rejections, archiving and cleanup

The existing Nub-only counter recorded 21 discovered/entered candidates, all
rejected before rewriting: 13 duplicate titles, seven crime rejects and one
editorial reject. Nub rewrite attempts, public insertions and duplicate-insert
exceptions were zero. This is a SOURCE SUBSET, not the global 1,453/205 inventory
or a complete run-wide rejection/duplicate denominator.

The visible-pool cap completed at 12:05:04.257, logging keep=100, keep_ids=601
and protected=516 for the global existing pool. Protected records make these
figures different from a simple hard 100-record total. They are not run output.
Ratio rebalancing was explicitly logged disabled. Duplicate/short-content cleanup
reported zero removals and successful completion.

The Russian-tanker/Jurassic Coast record 6b13fcdf7582ba0bde28b4eb was already
hidden and archived for needs_manual_review at 12:00:30.888506, before its
12:00:31.140 insertion log. It failed source-audit narration/word-floor safeguards.
It is NOT a newly public article subsequently removed by cap/cleanup. No loss of
one of the three new public records is evidenced; all three remained public at
readback. A continuous visibility history between insertion and observation is
not certified, and global cap-driven archival totals were not enumerated.

Four later Tech records were queued without further provider expansion. The
existing log says "Public import cap reached before AI rewrite", but that same
source branch also handles a failed AI-budget guard. Therefore the text alone
does not establish that six public slots were filled or which guard triggered.
Observed public output is THREE, not the configured maximum six.

### Verified public editorial allocation

Complete stored article bodies, not raw labels alone, support these assignments:

| Article / insertion ID | Source publishedDate | Actual insertion log | Editorial pillar |
| --- | --- | --- | --- |
| Cheshire East adopts new “rights of way” 10-year plan / 6b13fdbf7582ba0bde28b4f0 | 5 Dec 09:27:55 | 12:04:15.848 | Cheshire Local: borough access policy, consultation and public rights of way |
| Nantwich Station photo of gingerbread figures shortlisted for award / 6b13fdc37582ba0bde28b4f1 | 5 Dec 09:19:12 | 12:04:20.103 | Cheshire Local: Nantwich pupils, station adoption and community competition |
| Keep AI under human control or risk extinction, Anthropic investor warns / 6b13fdec7582ba0bde28b4f9 | 5 Dec 10:59:40 | 12:05:00.632 | AI & Technology: AI capability, control, development restrictions and safeguards |

Public denominator n=3: Local 2 (66.7%), Business/Finance 0 (0%), AI/Tech 1
(33.3%), versus strategic target 40% / 40% / 20%. This one small run did not match
the directional target, but proves neither weekly compliance nor a weekly quota
failure. No quota adjustment, weaker safeguard or forced publication is justified
from this sample alone.

The complete available stored content for all 21 records was reviewed. Hidden
records include economically relevant EV competition, corporate trading/closure
and planning subjects, alongside weather, incidents, soft content and very short
previews. Raw Local labels do not independently establish Cheshire primary
subjects: the Saltney/Flintshire restaurant and Liverpool City Region tolls
records remain hidden. Short stubs and Business/Technology overlaps retain
UNKNOWN/provisional subject classifications rather than invented certainty.
Do not include hidden material in the public strategic denominator or silently
recategorise records. Detailed bounded content-audit notes are in the observation
summary; no original-source fact-check or publication-quality certification is
implied merely by reading the stored text.

The source publication times above precede Cheshire Today's insertion events.
For example, the rights-of-way record's created_at is 12:00:39.436688, several
minutes before insertion at 12:04:15.848. This directly illustrates why source
publication and feed-created timestamps cannot substitute for event evidence.

### Naturally produced geography observations

Eleven cohort records have geography_assessment sidecars; all eleven report
outcome=unavailable, suggestion=null and "No valid assessment returned." Ten
records have no sidecar. Usable geographical suggestions: zero. Confirmed
primary_location values in this new cohort: zero.

The eleven sidecars label article coverage complete_available_text with no
reported input/output truncation, but source coverage is url_reference_only and
publisher_completeness is unknown. This is not complete original-source review,
nor a confirmed geographical finding. Existing approvals/manual confirmation
remain necessary. No additional AI call, retry, suggestion application, automatic
confirmation or historical correction was made. This is an observation result,
not a newly authorised geography debugging or implementation task.

### Evidence and preservation

Private evidence directory:
/Users/iuliandumitrascu/.codex/visualizations/2026/07/17/019f6f1d-746b-7553-b7a2-09c7ec97ff37/scheduled-run-observation-20261205.
Includes the latest-completion screenshot, filtered insertion/phase/review/Nub
logs, private 21-record snapshot, three public responses, machine-readable
observation summary with all identity/content-audit notes, and documentation
before-image. Raw log tails can contain incidental request IPs and remain private;
no subscriber or customer identities or revision credentials are disclosed.
Clipboard extraction was unavailable; visible DOM log exports were used instead.

All previous 691,012 documentation bytes remain the exact prefix, before SHA-256
89ba5a20de3cc744b3a1d87dfa5ca42e613163dfb639f3ce111c029423c188cf.
No new generation run, paid AI request, article/database mutation, scheduler or
quota change, implementation, test, build, commit, push or deployment occurred.
Preserve Local-first mixed Latest, all existing editorial/public/operational
safeguards and the deferred historical location corrections. Discretionary
development remains frozen. Scheduler's normal midday execution is freshly
verified; no schedule or configuration was changed. QA-OPS-001 remains HIGH OPEN
and all earlier operational/security qualifications remain in force.

## 8 December 2026 — confirmed OOM and memory-history reconciliation

### Scope, production and preservation

Read-only reconciliation of the accepted 8 December incident, relevant actual Git
diffs (including available branch-only evidence), retained project/engineering/
QA/decision records and original Codex reports. No suspended scheduler-development
worktree was opened. Main-thread turn summaries were searched back to the first
available July records; earlier outcomes rely on retained documentation and Git.
This is not a claim that unavailable historical Render logs were recovered.

Accepted production remains 8b85baa38ba6937f42453cb9a4377c6917eca843,
deployment dep-dc9tqhss728c738bdt3g, service srv-d5virmm3jp1c73c9d6tg.
Release checkout is detached at that HEAD. The unfinished Business/Finance
eligibility and diagnostic candidate remains on HOLD, unchanged and unstaged.
The original unfinished checkout and protected metadata remain unchanged.

### Reused incident evidence — recovery is not memory closure

Render Events records instance 5t8vf exceeding 2 GB at 17:26 GMT and recovery at
17:27. Replacement Uvicorn process PID 46 started at 17:26:58; application and
scheduler startup completed at 17:27:01. The same instance label is not proof of
uninterrupted process continuity. No manual recovery action was taken.

Saved public probes at 17:30 and 17:45:52 returned HTTP 200 for homepage, health
and Admin. These are the accepted incident observations, not a new health probe
during this historical review. Incident-hour CPU was low; no sustained saturation
or startup/database failure was identified. Actual edge-502 duration and exact
final allocation remain UNKNOWN. Post-restart memory was visually approximately
0.15–0.17 GB, not an exact process-RSS sample.

Generation completion markers with recorded instance label 5t8vf, RSS in MiB:

| GMT completion | Current RSS | Current traced heap | Comparison |
| --- | ---: | ---: | --- |
| 7 December 18:01:36.636 | 1734.8 | 13.5 | Already elevated |
| 8 December 06:02:11.634 | 1829.6 | 2.1 | +94.8 since previous completion |
| 8 December 12:01:33.707 | 2012.9 | 5.9 | +183.3 since morning; +278.1 since previous evening |

Completion-to-completion differences span intervening activity and are not
isolated generation-run deltas. Log names use _mb but the helper divides by
1024*1024, hence MiB. Traced peak is cumulative, not a per-job maximum.
The common instance label alone cannot prove process continuity across every
intervening hour; no exact per-operation attribution follows from these samples.

Today's Daily Brief completed at 07:44:56.716 with 1,000 provider acceptances;
acceptance is not proof of recipient delivery. Recent generation jobs completed
before the OOM. No interrupted scheduled job was identified, but process-local
post-restart activity counters cannot reconstruct killed/unlogged manual work.
No generation/newsletter replay was performed or authorised.

Safari became inaccessible during this reconciliation (cgWindowNotFound).
Additional incident-specific job-start/phase and Daily Brief RSS deltas could
not be recovered. They remain UNKNOWN rather than inferred from completion
timestamps. No new application/database queries or expensive production scans
were issued. Existing saved incident evidence is preserved.

### Historical changes, outcomes and non-duplication decisions

| Date / reference | Actual implementation or incident | Outcome and retained limitation |
| --- | --- | --- |
| 11 May 9580cbd; 22 May OOM; 27 May 55f36ac | Daily personalised HTML rendered/deleted in chunks of 100; default Daily/Weekly caps 2000 to 1000 after 512 MB OOM during a 2000-recipient send | Retained safety measures, not a leak fix. Partial provider acceptance cannot justify replay. Weekly still prepares its selected batch before transport chunks. |
| 31 May 4822007 | Admin Archive replaced unbounded materialisation with bounded sorted per-store reads and separate counts | Retained query protection; no scheduler-memory closure evidence. |
| 16 July proposal; 24 July be9fbe5 | Unapplied proposal was concurrency 4 / 40 entries per feed. Shipped helper uses semaphore 8 across all/category fetches with order and partial failures preserved | Retained. Do not repeat arbitrary feed truncation or claim concurrency is unbounded. |
| 29–30 July OOM; 31 July 42736f9; CT-DEC-018 | Added 12 bounded fail-open phase markers after recurrent 512 MB failures | Retained/extended observability. Lifetime high-water ru_maxrss does not prove current-memory recovery. |
| 7 August 49e5fe4; 8 August recurrence | Released first full cleanup list/groups/loop references before second read | Specific simultaneous-list problem reduced; three normal runs passed, then next import OOMed before cleanup with an already near-full baseline. Retained, not a complete fix. |
| 9–11 August c06c837, cd3f093, 1811430 | Projected streaming short-content/duplicate scans; scalar retention; full candidate refetch/revalidation; fewer combined/lowercased string copies | Retained. First natural string-copy observation did not show material improvement (+28.5 versus previous +26 MiB). Preserve archive-before-delete and final scoring. |
| 9–17 August fd7cc82, 0cdc089, 6ffcede | Current Linux RSS, Stage 2/helper boundaries, traced heap current/peak, blocks and GC counters | Retained diagnostics demonstrate heap release with RSS retention; no production forced GC/trim policy. |
| 18 August 06:46 BST, original session 01a01369-4361-7fc2-ab74-17fa5314d5c3 | Render Starter to Standard, unchanged 6ffcede revision and reused artifact; process 06:47:10, Live 06:47:15; 2 GB / 1 CPU / one worker | Exact upgrade time is now recovered, superseding later summaries that could only establish it by 20 August. First Standard noon run still rose 259.0 to 438.7 MiB with only 1.9 MiB final traced heap. Temporary headroom, not cure. |
| 20 August 0052b68 | Hermetic process-isolated synthetic BSON/allocator harness; fresh/repeated cycles and default/250/100/50 batching | Local batching reduced about 21 MiB in one model. GC had no material effect; Linux malloc_trim unsupported/unmeasured on Mac. Not production Motor/newsletter proof. No rerun now. |
| 20–21 August b3550c0 | Only short-content cursor gained batch_size(250) | Natural isolated deltas +3.9/+1.0 MiB versus supplied prior mean about +39.5. Provisional keep, still retained. Overall retention remained unresolved. |
| 27 August 9bf8877 | Streamed visible-pool planning, scalar state, existing 10000 ceiling and exact decisions/writes preserved | Retained; later cap growth persisted. Do not restore full lists or alter publication semantics. |
| 2 September 70057e1 | Exact homepage list request skips unused count, caps Local/UK materialisation at 100 each | Retained bounded API protection, not scheduler-memory fix. Later candidate completeness corrections preserve bounded retrieval. |
| 19 October 4a2b126, Stage 2P/Q/R | Released projected active/archive importer lists immediately after scalar indexes, before shadow pool; bounded Weekly/Nub diagnostics | Initial later-release candidate was blocked then corrected before commit. Initial natural PASS windows were followed by 20 October memory FAIL, reaching 1086.6 MiB. |
| 21 October f12d635, a029936 | Daily Brief phase observability; immutable four-field acceptance/recipient snapshots before await; finer post-provider diagnostics and complete-zero versus unknown-partial distinction | Retained race/safety correction. Daily RSS 131.0 to 520.6 MiB; largest growth after provider return. Memory acceptance failed. |
| 23–26 October 10a3c70 | Nonunique retained-event lookup index (provider, provider_message_id, correlated) in existing bootstrap | Production index verified. Retained persistence observations about 1070.8 to 875.6 seconds, but RSS +290.7 to +283.6 MiB. Not a memory fix; by 26 October same process reached 1836.5 MiB. |
| 26–28 October fe20ed4 | Removed content/unused preliminary keep-score from first duplicate projection; final full-record refetch and scoring preserved | First-scan +0.1 then +7.4 MiB, but second observed full run +101 MiB including cap +57.3. Retained isolated improvement; wider stability inconclusive. |
| 6 / 16 November OOM | 6 November mtgw5, 12:47; comparable detailed logs later unavailable. 16 November k8gdh import began at 2030.0 MiB, last checkpoint 2033.3 / heap 43.9 | Repeated 2 GB failures. Overnight near-ceiling plateau and next-job start establish cumulative pressure. Exact final allocation/library unknown. |
| 16 November original sessions 01a1e607… and 01a1e60d… | Source lifetime review plus isolated uncommitted four-case successful-path test at fb5fc4b | Working objects live during persistence/finally marker but collectible after actual return in tested cases. Intentional singleton state is scalar metadata. Already completed; do not recommend repeating as a new diagnostic. Real RSS/drivers/concurrency/failure paths unmeasured. |
| 13 November trace, recovered 16 November, 01a1e628… | Same-instance import completion 283.7; Daily start 527.0; provider 543.0; evidence persistence 904.7; noon start 930.1 MiB | Direct persistence interval +361.7 MiB, retained to next start; extra inter-job +243.3 had Admin/public activity, not proven idle leak. Traced heap final 20.8 and noon start 9.6. Prior bounded trace is complete, not to repeat. |
| 22–24 November, 342450d branch-only QA evidence | nrc82 over 2 GB during third Roundup batch; 488 single-article GETs for five IDs; later exact-five BSON check total 15901 bytes, range 2500–4962 | Oversized current records unsupported, not an incident-time snapshot or concurrency exoneration. Batch 3 accepted 1000 but durable completion UNKNOWN. Branch-only docs are not current production ancestry. |
| 8 December accepted incident | Elevated RSS across completed jobs, low current heap, platform OOM and automatic restart | Same unresolved failure class, no proven attribution to latest frontend commit, one RSS/AI/provider operation, newsletter or endpoint. |

### Current resource-lifecycle reconciliation

Verified source still contains the mitigations above. Import active/archive
projection lists remain bounded to 10000 each and are released after scalar
indexes. Cleanup streams; short scan retains batch 250; visible-pool planning
uses bounded scalar state. This limits but does not eliminate text/BSON costs.

Daily subscriber selection can materialise 15000 projected records; Weekly
can materialise 15000 subscribers and 50000 analytics rows. Working lists remain
live across long persistence. Retained November evidence showed at least 3000
sequential database interactions for 1000 acceptances before additional event
reconciliation; this is a workload/lifetime fact, not proof of retained memory
after actual return. The existing singleton last-send lists contain bounded
recipient strings/four-field acceptance metadata, not accumulated HTML history.

The shared Motor client is intentional long-lived infrastructure. Reviewed RSS
and Perplexity requests use scoped AsyncClient contexts. Source adapters close
owned clients in finally, leaving injected clients to their caller. No concrete
unclosed HTTP/AI-client leak was established. Client scoping alone cannot rule
out native/allocator buffering, which remains unmeasured.

The API cache is used only for a narrow default first-page 20-item request shape,
with lazy expiry, overwrite and clear. It is not an all-article growing history.
No measured cache-root retention supports attribution of hundreds of MiB to it.

### Confirmed findings, hypotheses and unsuccessful approaches

Confirmed: large temporary Python peaks; persistent current RSS after traced
heap/block decline; elevated next-job baselines; repeated phase association with
acceptance persistence and cap/cleanup scans; recurrence despite retained
mitigations and Standard headroom.

Unconfirmed: exact allocator/library/buffer ownership, reusable arenas versus
fragmentation versus live native allocations, tracing overhead, any individual
endpoint or final request. RSS minus traced heap is not an exact native-memory
measurement. Small mocked lifetime tests do not prove every path leak-free.

Do not repeat completed chunking, list-release, cursor-batch, projection, index
or four-case lifetime work as new fixes. Short-scan string-copy reductions did
not establish material improvement. Local forced GC did not materially help;
Linux trim was unmeasured and never approved for production. Arbitrary feed
truncation, broad database rewrites, production GC/trim/allocator settings,
scheduled restarts, downgrade to 512 MB and job replay are not authorised.
A larger instance demonstrably bought time, not a cure.

### Exactly one evidence-supported next action — awaiting approval

When Safari is accessible, recover the already-existing same-process 8 December
06:00–12:05 article/Daily phase logs, including 07:30 provider return through
acceptance persistence/final marker and the 12:00 next-job start. Establish the
process/startup boundary and compare current RSS plus heap, without triggering
work or querying broad application collections. This fills today's missing
interval and is not a repeat of the completed 13 November trace. If records are
inaccessible/expired, keep the delta UNKNOWN.

No runtime correction, restart or resize is justified as a proven solution yet.
Existing markers can narrow a phase but cannot alone separate allocator from
native retention. Further profiling or lifecycle changes require separate
evidence and approval. Leave normal existing service operations unchanged.
Recurrence and interrupted-bookkeeping risks remain; no replay is authorised.

Financial consequences: existing-log review adds no hosting tier, paid AI call
or recurring infrastructure. Current bill is unchanged. Further resizing would
increase recurring spend and create a process/redeployment boundary without
proving a fix; no current tier price, savings, safe downgrade or revenue-loss
amount is established.

### Evidence and append-only integrity

Durable private report/evidence:
 /Users/iuliandumitrascu/.codex/visualizations/2026/07/17/019f6f1d-746b-7553-b7a2-09c7ec97ff37/memory-history-reconciliation-20261208.
Includes the detailed HTML table/report, selected original session reports,
documentation before-image and evidence manifest. Accepted 8 December incident
directory and screenshots remain unchanged.

All previous 701336 documentation bytes remain the exact prefix; before SHA-256
0c8cfb9266c3a7dba17eee92a55eb5dd78262b27ab7fd27c3b0d29b3c22a6de6.
Held runtime/test hashes remain:
backend/server.py 779333c5fd1b0fe994c9231e1cd93fc83ae5185d24c1f48283031b655de9e9e6;
tests/test_rss_preview_quality.py 270bd17f3c78dc593a6cce19bedc752c41a1aaac21528813e173673dab4ba0b0;
tests/test_hybrid_source_format_review.py 785a132c660f0e818eb417d717da373b9df8a3064519ae0ef6506e8e7e2c7d55.

No runtime implementation, restart, redeployment, resizing, environment/scheduler
change, replay, production-record mutation, paid AI call, test/build, commit or
push. No independent agents were started for this bounded review. Normal
scheduler remains operationally ACTIVE as last verified in the incident capture,
not freshly re-measured here. Discretionary development remains frozen.
QA-OPS-001 remains HIGH OPEN. Await explicit owner approval.

## 8 December 2026 — approved memory-phase recovery: access HOLD

The owner authorised recovery only of existing 8 December 06:00–12:05 logs.
Attempted Safari access at this checkpoint (20:31 GMT), using both app name and
the confirmed com.apple.Safari identifier. Both returned cgWindowNotFound.
Computer inventory confirms Safari is running but supplies no accessible window;
browser inventory also reports its native pipe unavailable. This does not prove
the website or Render service is unavailable. No Render logs were newly read.

Recovery remains INCOMPLETE / HOLD, not completed diagnostic acceptance. Reused
only the accepted incident evidence; no historical investigation was repeated.

| Requested 8 December stage, GMT | Process current RSS / traced current heap | Available evidence |
| --- | --- | --- |
| 06:00 generation start | UNKNOWN / UNKNOWN | Missing phase log |
| 06:02:11.634 generation completion | 1829.6 / 2.1 MiB | Saved incident marker; cumulative traced peak 780.0 MiB |
| 07:30 newsletter baseline and preparation | UNKNOWN / UNKNOWN | Existing digest record starts 07:30:00.007; no phase RSS recovered |
| Provider return and evidence persistence | UNKNOWN / UNKNOWN | Missing phase logs; do not infer from send status |
| 07:44:56.716 newsletter completion | UNKNOWN / UNKNOWN | Existing completed digest record, 1000 provider acceptances; not delivery proof |
| After newsletter completion | UNKNOWN / UNKNOWN | No compatible post-return memory sample recovered |
| 12:00 generation start | UNKNOWN / UNKNOWN | Missing phase log |
| 12:01:33.707 generation completion | 2012.9 / 5.9 MiB | Saved incident marker; cumulative traced peak 881.0 MiB |

The two saved completion markers share recorded instance label 5t8vf, but that
label alone does not establish uninterrupted process identity. Their numeric
RSS difference is +183.3 MiB across the whole interval, not a measured newsletter
or generation increment. Do not attribute allocation ownership or retained
growth to a specific phase without the missing compatible boundaries.
Traced heap and cumulative peak are not process RSS or container memory.
No container-level memory sample for 06:00–12:05 was recovered; the saved
incident-hour chart around 17:26 cannot substitute for that morning interval.

Smallest next action: unlock the Mac and bring a normal Safari window to the
foreground, then resume the already-approved exact-window log recovery. No
further implementation approval, job triggering, profiling or database scan is
needed to read those existing logs. If evidence is unavailable, retain UNKNOWN.

Release checkout remains detached at 8b85baa38ba6937f42453cb9a4377c6917eca843
with empty staging. Held backend/server.py and both eligibility-test hashes
remain identical to the preceding checkpoint. All prior 716777 documentation
bytes are preserved, before SHA-256
46faa7056a51c523b45ed1162b52ed7df02cf8e6297cfe0cfc4fa9a075d7886b.
Private before-image and access/result manifest:
/Users/iuliandumitrascu/.codex/visualizations/2026/07/17/019f6f1d-746b-7553-b7a2-09c7ec97ff37/memory-phase-recovery-20261208.
No production requests/queries, jobs, AI calls, runtime changes, forced GC,
restart, resize, scheduler change, tests, builds, commits, pushes or deployments.
Suspended scheduler-development worktrees were not accessed. Existing incident
and historical evidence remain unchanged. QA-OPS-001 remains HIGH OPEN.

## 8 December 2026 — missing memory phases recovered; evening health verified

The previously approved bounded log recovery is complete. Safari access was
restored. Preserved the preceding access-HOLD checkpoint and all historical/
incident evidence. No historical investigation was repeated and no suspended
scheduler-development worktree was accessed.

Release checkout remains detached at 8b85baa38ba6937f42453cb9a4377c6917eca843.
Authenticated Render Events identified that same Live revision and deployment
dep-dc9tqhss728c738bdt3g, with the accepted 17:26 OOM / 17:27 recovery pair and no
new deployment evidenced. Held Business/Finance candidate and diagnostic edits
remain unchanged, unstaged and uncommitted.

### Read scope and compatible measurements

Recovered matching loaded Render UI rows only for 8 December 06:00–12:05 GMT:
15 morning-generation markers, 14 Daily Brief markers and 15 midday-generation
markers. Additionally recovered the owner's requested existing 18:00–18:05
normal generation run: 15 markers. Saved full matching loaded text exports and
actual Safari screenshots; these are not an unrestricted full log export.

Current RSS is process resident memory; existing _mb fields use MiB.
Tracemalloc current/peak are distinct from process/container memory. Peak is
cumulative since tracing began, not a per-phase maximum. Logged rss_mb is the
separate process high-water metric and must not be used to infer current release.

All markers carry label 5t8vf. Compatible morning/noon continuity is supported by
no matching "Started server process" logs in the exact morning window, no
intervening Render restart event and non-reset cumulative counters. Markers do
not include PID; the label alone is not the proof. Evening belongs to the
replacement process after the established 17:26:58 restart and is not a same-
process recovery comparison. Its initial traced 0.0/0.0 is newly started
instrumentation, not absence of Python allocations.

### Chronological memory table — 8 December, GMT, MiB

| GMT | Phase | Current RSS | Traced current | Cumulative traced peak |
| --- | --- | ---: | ---: | ---: |
| 06:00:00.008 | Morning generation start | 1737.9 | 13.5 | 780.0 |
| 06:01:59.980 | Morning Business/Tech processing complete | 1766.3 | 43.5 | 780.0 |
| 06:02:05.634 | Morning visible-pool cap complete | 1814.0 | 43.7 | 780.0 |
| 06:02:11.634 | Morning generation complete | 1829.6 | 2.1 | 780.0 |
| 07:30:00.007 | Daily Brief start | 1830.0 | 2.1 | 780.0 |
| 07:30:01.655 | Subscriber materialisation complete | 1830.0 | 7.9 | 780.0 |
| 07:30:02.888 | Candidate-context preparation complete | 1830.0 | 10.8 | 780.0 |
| 07:30:03.145 | Recipient selection complete | 1830.0 | 12.0 | 780.0 |
| 07:30:03.412 | Article selection complete | 1830.0 | 12.1 | 780.0 |
| 07:30:03.896 | Delivery preparation complete | 1830.0 | 13.1 | 780.0 |
| 07:30:10.423 | Provider returned, 1000 accepted | 1834.0 | 15.4 | 780.0 |
| 07:30:10.427 | Acceptance snapshot complete | 1834.0 | 15.6 | 780.0 |
| 07:44:56.715 | Acceptance-evidence persistence complete | 1922.6 | 18.2 | 881.0 |
| 07:44:56.848 | Digest-result persistence complete | 1922.6 | 18.2 | 881.0 |
| 07:44:57.156 | Send-ledger persistence complete | 1922.6 | 18.2 | 881.0 |
| 07:44:57.283 | Cursor persistence complete | 1922.6 | 18.2 | 881.0 |
| 07:44:57.284 | Completion persistence / final marker | 1922.6 | 18.2 | 881.0 |
| 12:00:00.004 | Midday generation start | 1937.7 | 6.8 | 881.0 |
| 12:01:24.009 | Midday Business/Tech processing complete | 1955.8 | 44.6 | 881.0 |
| 12:01:27.366 | Midday visible-pool cap complete | 2000.1 | 44.9 | 881.0 |
| 12:01:33.707 | Midday generation complete | 2012.9 | 5.9 | 881.0 |
| 18:00:00.002 | Evening start, replacement process | 136.4 | 0.0 | 0.0 |
| 18:02:02.554 | Evening Business/Tech processing complete | 250.6 | 28.0 | 48.7 |
| 18:02:05.562 | Evening visible-pool cap complete | 296.8 | 24.1 | 70.4 |
| 18:02:11.459 | Evening generation complete | 307.0 | 14.6 | 70.4 |

All 59 individual phase records, including scan/return boundaries and available
block/GC counters, are retained in recovered-phase-data.json and the report's
full chronological table. No subscriber identities were read or disclosed.

### Confirmed phase-associated growth and qualifications

Morning generation: +91.7 MiB current RSS. The next sampled Daily baseline
remained +0.4 above its completion, not near the earlier pre-job baseline.

Daily preparation through delivery preparation: no net RSS increase at sampled
boundaries, although current traced allocations rose 2.1 to 13.1 MiB. Provider
return added 4.0 MiB. The acceptance snapshot to evidence-persistence interval
07:30:10.427–07:44:56.715 lasted 886.288 seconds and added 88.6 MiB current RSS
(1834.0 to 1922.6), while traced current rose 15.6 to 18.2 and the cumulative
peak rose 780.0 to 881.0. Attempted/inserted evidence counts were both 1000.
Subsequent ledger/cursor/completion checkpoints added no measured RSS.
Provider acceptance remains distinct from recipient delivery.

Daily start to final marker: +92.6 MiB. The final marker is inside finally,
before coroutine locals are released; it is not a post-return memory sample.
APScheduler's subsequent success at 07:44:57.338 establishes completed return.
The earlier digest-record timestamp 07:44:56.716 preceded final bookkeeping;
the new later marker refines, rather than contradicts, that record.

By the next midday start RSS was 1937.7 (+15.1 above Daily final marker), with
traced current down to 6.8. There was no sampled net RSS recovery to the
pre-newsletter level. This does not prove continuous retention of the same
bytes: concurrent activity or release/replacement between samples is possible.

Midday job added 75.2 MiB. The original 183.3 MiB difference between morning
and midday completions is now bracketed as +0.4 before Daily, +92.6 during
Daily, +15.1 before midday and +75.2 during midday. These are boundary
measurements, not exclusive allocation ownership.

Visible-pool intervals separately added 47.7 / 44.3 / 46.2 MiB in morning,
midday and evening runs. This repeated phase association and the newsletter
persistence interval are measurable targets, not proof of a particular leaking
object, library, allocator or the final allocation causing the 17:26 OOM.
RSS minus traced heap is not an exact native-memory measurement.

APScheduler success timestamps:
morning 06:02:11.635; Daily 07:44:57.338; midday 12:01:33.707;
evening 18:02:11.459. The existing normal jobs returned successfully; none
was triggered for this review. No replay is authorised.

### Current website and post-18:00 memory

At approximately 21:07 GMT, three bounded public HTTP checks returned:
homepage 200 (TTFB 0.407028 s), /api/health 200 (0.352741 s) and Admin shell
200 (0.705914 s). Health body: healthy / cheshire-news. Safari rendered the
homepage normally. Admin-shell 200 is availability evidence, not a fresh Admin
authentication assertion. No real form or operational control was activated.

The normal 18:00 run completed in 131.46 seconds. Current RSS rose 136.4 to
307.0 MiB (+170.6); traced current ended 14.6 and cumulative peak 70.4.
That is post-restart headroom, not proof that the old process released memory
or that QA-OPS-001 has been fixed.

Render charts captured approximately 21:03–21:05 show latest service/container
memory approximately 0.30–0.35 GB against a displayed 2 GB limit. This is a
visual estimate, not exact current process RSS. The four-hour trace shows
the accepted OOM drop, ordinary 18:00 growth and a much lower subsequent
baseline. CPU is low apart from a brief roughly 0.3-CPU evening-job peak;
one instance is plotted. No immediate recovery action is indicated.

The day-scale chart is directionally consistent with morning/noon stepwise
growth. Exact morning container tooltip samples were not recovered, so do not
equate that chart's GB values with process MiB or calculate native retention
from their difference. No new exact process-RSS sample after 18:02 was emitted
for this review.

### Smallest next action; no operational correction

Leave the currently healthy service and normal schedules unchanged. Smallest
next observation: compare the same already-deployed boundaries in the next
normal morning generation/Daily cycle using the replacement-process baseline,
without triggering work or adding instrumentation. No automatic observation
task or recurring job was created here.

Any deeper allocation attribution requires separate approval, narrowly scoped
to the evidenced persistence/visible-pool intervals, reusing completed historical
lifecycle findings. Do not repeat generic cleanup releases, the retained-event
index, GC experiments or the successful-path lifetime check as new fixes.
No implementation, profiling activation, forced GC, restart or resize is
justified as a proven remedy by phase timing alone.

### Evidence, documentation and preservation

Private durable directory:
 /Users/iuliandumitrascu/.codex/visualizations/2026/07/17/019f6f1d-746b-7553-b7a2-09c7ec97ff37/memory-phase-recovery-20261208-resumed.
Includes three bounded raw loaded log exports, 59 parsed phase rows,
scheduler-success and metrics screenshots, live Render identity screenshot,
homepage screenshot, public HTTP responses, report, before-image and manifest.
Residual inactive Render UI drawer text in loaded exports is not a production
build failure. The deliberate loading-state screenshot is not metric evidence.

All prior 720204 documentation bytes remain the exact prefix, before SHA-256
4383313e8483af2553560ebb95264a74c366592789d47ba77ea0e9f627953c20.
Held backend/server.py and both eligibility-test hashes remain identical to
the preceding HOLD checkpoint. Release HEAD and empty staging are preserved;
original checkout tracked diff and protected index/config hashes are unchanged.

Only the requested documentation append and local evidence artifacts were
written. No production article/database mutation, paid AI call, generation/send,
expensive database query, profiling/GC activation, implementation, service or
scheduler change, test/build, commit, push or deployment. Scheduler's normal
18:00 execution is freshly verified; no settings changed. Discretionary
development remains frozen. QA-OPS-001 remains HIGH OPEN.


## 9 December 2026 — morning memory observation: partial / Safari access HOLD

Reused the accepted 8 December incident and 59-record phase evidence. No
historical investigation was repeated. Release HEAD remains
8b85baa38ba6937f42453cb9a4377c6917eca843, detached, staging empty. Held backend
eligibility/diagnostic edits and both associated test hashes match the preceding
checkpoint unchanged.

At approximately 08:04 GMT, bounded read-only public checks returned:
homepage HTTP 200 (TTFB 0.318878 s), /api/health HTTP 200 (0.726355 s), Admin
shell HTTP 200 (0.389457 s). Health reported healthy / cheshire-news; response
Date 08:04:38 GMT, Uvicorn origin, Cloudflare DYNAMIC. Admin-shell availability
does not establish authenticated Admin access or completion of scheduled jobs.

Safari returned cgWindowNotFound using both app name and com.apple.Safari.
Inventory reports Safari running, but no accessible window; browser native
pipe unavailable. Requested Mac unlock/foreground Safari while completing
public checks. No Render logs or metrics were newly recovered.

Today's 06:00 generation start/completion, 07:30 Daily preparation/provider/
evidence-persistence/completion, current RSS/heap/container memory, process
continuity, current Render revision and remaining headroom remain UNKNOWN.
Do not substitute yesterday's 307.0 MiB evening completion or 0.30–0.35 GB
chart estimate for today's values. No recurring-growth or no-growth conclusion
can be drawn for 9 December from public availability alone.

Midday operational risk assessment is INCONCLUSIVE pending current metrics and
normal-run evidence. Retain QA-OPS-001 HIGH OPEN; HTTP 200 is not memory-safety
clearance. This checkpoint neither directs a job pause nor authorises any
schedule change, restart, resizing or replay. Smallest next step is restore
Safari access and resume the same authorised bounded observation before noon.

Private evidence directory:
 /Users/iuliandumitrascu/.codex/visualizations/2026/07/17/019f6f1d-746b-7553-b7a2-09c7ec97ff37/memory-observation-20261209.
Includes public HTTP headers/bodies, status manifest and documentation
before-image. All prior 730530 documentation bytes are preserved, before
SHA-256 da1ebc9fded72a5f5a0cfbc3b1452a1c31f22c944123184ec50b4d49540355d7.
Only this documentation append and local evidence were written. No generation,
newsletter send, paid AI call, profiling/GC activation, runtime implementation,
restart, resize, scheduler change, article/database mutation, test/build,
commit, push or deployment. Suspended scheduler-development worktrees were
not accessed. Previous evidence and the held candidate remain preserved.
QA-OPS-001 remains HIGH OPEN.



## 9 December 2026 — resumed morning memory observation complete

Resolved the Safari access HOLD without changing previous documentation.
Reused the accepted 8 December 59-marker evidence; no historical investigation
or suspended scheduler-development worktree access was repeated.

### Current production, availability and continuity

Authenticated Render Events at approximately 08:23 GMT shows the accepted Live
commit 8b85baa38ba6937f42453cb9a4377c6917eca843 and deployment
dep-dc9tqhss728c738bdt3g on service srv-d5virmm3jp1c73c9d6tg. No newer
deployment or failure/recovery event is displayed after the accepted 8 December
17:26 OOM / 17:27 recovery.

Recovered 15 existing generation markers and 14 Daily Brief markers for
9 December 06:00–08:20 GMT. All use instance label 5t8vf. A bounded startup
search from 8 December 18:00 to 9 December 08:20 returned no matching
"Started server process" rows. The single-instance chart, absence of a newer
restart event and cumulative traced peak 70.4 carried from yesterday evening
into today's morning support continuity of the replacement-process epoch.
Markers lack PID, so label alone is not the identity proof.

Fresh /api/health at approximately 08:27 GMT returned HTTP 200 and healthy /
cheshire-news (TTFB 0.269111 s). A resumed homepage check also returned 200
(TTFB 0.308063 s). Existing earlier Admin-shell 200 at 08:04 remains preserved
but is not a fresh authentication assertion. No real Admin mutations occurred.

### Chronological process-memory comparison — GMT, MiB

| Date/time | Phase | Current RSS | Traced current | Cumulative traced peak |
| --- | --- | ---: | ---: | ---: |
| 8 Dec 18:00:00.002 | Replacement-process generation start | 136.4 | 0.0 | 0.0 |
| 8 Dec 18:02:11.459 | Evening generation complete | 307.0 | 14.6 | 70.4 |
| 9 Dec 06:00:00.003 | Morning generation start | 313.5 | 20.7 | 70.4 |
| 9 Dec 06:02:33.962 | Business/Tech processing complete | 341.3 | 26.8 | 70.4 |
| 9 Dec 06:02:37.057 | Visible-pool cap complete | 384.8 | 22.8 | 70.4 |
| 9 Dec 06:02:42.962 | Morning generation complete | 388.4 | 12.8 | 70.4 |
| 9 Dec 07:30:00.002 | Daily Brief start | 388.4 | 12.9 | 70.4 |
| 9 Dec 07:30:02.070 | Subscriber materialisation complete | 389.1 | 18.7 | 70.4 |
| 9 Dec 07:30:03.523 | Candidate contexts complete | 389.1 | 21.5 | 70.4 |
| 9 Dec 07:30:03.765 | Recipient selection complete | 389.1 | 22.8 | 70.4 |
| 9 Dec 07:30:04.037 | Article selection complete | 389.1 | 22.9 | 70.4 |
| 9 Dec 07:30:04.406 | Delivery preparation complete | 389.1 | 23.9 | 70.4 |
| 9 Dec 07:30:10.940 | Provider returned | 419.1 | 32.9 | 70.4 |
| 9 Dec 07:30:10.942 | Acceptance snapshot complete | 419.1 | 33.0 | 70.4 |
| 9 Dec 07:45:23.187 | Acceptance evidence persisted | 666.3 | 20.3 | 676.7 |
| 9 Dec 07:45:23.313 | Digest result persisted | 666.3 | 20.3 | 676.7 |
| 9 Dec 07:45:23.635 | Send ledger persisted | 666.3 | 20.3 | 676.7 |
| 9 Dec 07:45:23.763 | Cursor persisted | 666.3 | 20.3 | 676.7 |
| 9 Dec 07:45:23.764 | Completion / final marker | 666.3 | 20.3 | 676.7 |

All 29 newly recovered phase rows, including existing index/feed/cleanup
boundaries and available block/GC counters, are saved in observation-data.json.
Existing _mb process/traced fields use MiB. Current RSS, RSS high-water,
traced current/cumulative peak and Render's GB-labelled container chart are
distinct measurements; do not subtract them to quantify native allocations.
Cumulative peak is not a per-phase maximum; initial replacement-process
0.0 fields represent newly started tracing, not no Python memory.

### Recurring growth, completion and evidence limits

Overnight evening completion to morning start: +6.5 MiB current RSS.
Morning generation: +74.9 MiB. Its 388.4 MiB completion baseline remained
388.4 at Daily start, with no sampled net recovery towards pre-job RSS.

Daily start to final marker: +277.9 MiB. Preparation accounted for +0.7 at
the sampled delivery boundary; provider-return interval +30.0; acceptance
snapshot to evidence-persistence completion +247.2. The last bracket lasted
912.245 seconds (07:30:10.942–07:45:23.187). Current traced allocations fell
33.0 to 20.3 MiB while RSS rose 419.1 to 666.3. Cumulative traced peak rose
70.4 to 676.7. Later result/ledger/cursor/completion checkpoints added no
sampled RSS. Provider accepted 1000; attempted/inserted evidence 1000;
ledger 1000. Acceptance is not proof of recipient delivery.

APScheduler executed-successfully records confirm morning generation completed
at 06:02:42.962 and Daily Brief returned at 07:45:23.824. The Daily final
marker is inside finally before local release; the later scheduler success
establishes actual return. No exact post-return process sample was emitted
for this review, but the later container chart remains near 0.65–0.70 GB,
rather than returning to the pre-newsletter plateau.

RSS since yesterday's evening completion: 307.0 to 666.3 (+359.3 MiB), composed
of +6.5 overnight, +74.9 morning generation, +0.0 to Daily start and +277.9
during Daily. This is recurring phase-associated growth, not allocation
ownership, proof of continuously retained identical bytes or a linear OOM
forecast. A particular library/object/allocator or concurrent request remains
unidentified.

Yesterday's equivalent persistence bracket was +88.6 MiB versus today's
+247.2. Do not call this a new regression from two unlike workloads: today's
newsletter selected five articles versus yesterday's three, with different
process high-water/reuse state and possible concurrent activity. Differences
between cumulative traced peaks are not isolated allocation totals.

### Current headroom and next scheduled workload

At approximately 08:26 GMT Render's 12-hour chart shows roughly 0.65–0.70 GB
against displayed 2 GB, leaving approximately 1.30–1.35 GB headroom (a visual
service/container estimate, not exact current process RSS). One instance is
plotted; CPU is currently low with brief approximately 0.35 CPU peaks around
normal jobs on the 1 CPU service. Latest exact process sample remains the
07:45 marker; later container readings have different accounting/times.

The supported read-only /api/scheduler-status response at approximately
08:27 GMT returned 200, scheduler_running=true and eight jobs. Next workload:
midday_article_generation, 9 December 12:00 GMT. No job was triggered.

This bounded operational risk review finds no present evidence requiring
interruption, restart, resizing or schedule changes before normal midday
generation. Headroom is substantially greater than before yesterday's OOM.
This 08:26 snapshot is not noon safety certification or a guarantee: recurring
growth remains unresolved, recent job deltas are not worst-case limits, and a
read-only existing-metric check nearer noon is prudent. No automation/monitor
or recurring job was created. Normal existing schedules remain unchanged.

### Evidence and preservation

Private durable directory:
 /Users/iuliandumitrascu/.codex/visualizations/2026/07/17/019f6f1d-746b-7553-b7a2-09c7ec97ff37/memory-observation-20261209-resumed.
Includes raw loaded matching generation/newsletter text, 29 parsed rows,
Render identity/continuity/metrics/success screenshots, current health and
scheduler responses, report, before-image and manifest. Previous HOLD,
incident, historical reconciliation and 59-marker evidence are unchanged.

All prior 733220 documentation bytes are preserved exactly, before SHA-256
55c7e49bd2a61343bc0db12a87438c87082072482cfaede14cd11838f03069f6.
Held backend/server.py and both eligibility-test SHA-256 values match the
previous checkpoint. Release HEAD remains detached at 8b85baa; staging empty.
Original checkout tracked diff and protected index/config hashes are unchanged.

No historical reinvestigation, paid AI request, new generation/newsletter
run, article/database mutation, profiling/GC activation, implementation,
restart, resize, scheduler alteration, tests, builds, commit, push or deployment.
Suspended scheduler-development worktrees were not accessed. Discretionary
development remains frozen; scheduler operationally ACTIVE, freshly verified.
QA-OPS-001 remains HIGH OPEN.

## 9 December 2026 — pre-midday memory safety check

At approximately 11:44–11:47 GMT, actual Safari Render inspection confirms
Live commit 8b85baa38ba6937f42453cb9a4377c6917eca843, deployment
dep-dc9tqhss728c738bdt3g. Latest Events remain the 8 December 17:26 OOM
and 17:27 recovery; no newer failure, recovery or deployment event appeared.

Current Render memory is approximately 0.70 GB against the displayed 2 GB
limit: roughly 35% used, 1.30 GB / 65% headroom. This is a visual chart
estimate at service level, not a new process-RSS measurement. It is broadly
unchanged from the accepted 08:26 estimate of 0.65–0.70 GB; no material
growth is established at this chart resolution. Last-hour CPU is near zero,
with small excursions below approximately 0.02 CPU on the 1 CPU limit.
The instance chart remains at one.

Bounded Last 4 hours application-log search for "Started server process"
returns No matching logs. Together with the retained morning evidence and
unchanged Events, continuity of the replacement process is supported, not
proven by a fresh PID. No new exact process RSS sample was obtained.

Fresh read-only public GETs: homepage HTTP 200 at 11:47:04 GMT,
TTFB 0.431151 seconds; /api/health HTTP 200 at 11:47:05 GMT,
TTFB 0.473912 seconds, status healthy. An initial sandbox DNS restriction
was bypassed only by authorised network access for these public reads;
it was not a website outage.

Operational assessment before the normal 12:00 generation: no present
evidence warrants intervention. Leave normal operations unchanged.
This is not a guarantee against workload peaks; previously established
recurring memory growth remains unresolved. No generation, send, restart,
resize, profiling, GC, scheduler pause, implementation or deployment occurred.
No historical investigation was repeated. The held Business/Finance runtime
and test hashes remain unchanged; staging remains empty, HEAD unchanged.

Evidence: memory-premidday-20261209 in the existing private visualization
root, including actual Render screenshots, bounded continuity search,
public HTTP responses, observation data, before-image and manifest.
All preceding 741386 documentation bytes are preserved; before SHA-256
1bb39ed837a642690bfed9e59b82bcf8b8e22354f791e9423c0267f27a422bdb.
QA-OPS-001 remains HIGH OPEN. Discretionary development remains frozen.

## 9 December 2026 — targeted newsletter evidence-persistence review

Read-only scoped source/history review completed at accepted production
8b85baa38ba6937f42453cb9a4377c6917eca843. Reused accepted December phase
measurements and pre-midday check; no new production request/query or workload.
Normal scheduled operations remain unchanged. No profiling or diagnostic ran.

Actual diffs reviewed: 9580cbd Daily chunked HTML, f6ddd7b provider evidence
foundation, f12d635 and a029936 observability/safe snapshots, 10a3c70 retained
lookup index, 0052b68 synthetic BSON/allocator harness. Current production
evidence repository differs from its October foundation only by that index.
No subsequent bulk-persistence optimisation is present in current ancestry.
4aa5bd3 resumable-correlation and b25bc92 hygiene-report allocation diagnostics
are branch-only, not production ancestors; neither is silently adopted.

Reused November sessions 01a1e607-41d7-7351-9bd3-47c4f6af0ead and
01a1e60d-9406-7630-9c8b-169a09731954. The earlier four successful-path cases
already established working-object collectability after actual return,
including positive retained-reference controls; they did not measure real
driver memory, RSS, concurrency or failure-path lifetimes. Their temporary
test source is now unavailable; retained original reports survive. Do not
repeat this test as a new diagnostic or infer all-path leak freedom.

Lifecycle: provider returns, Daily snapshots four scalar evidence fields and
accepted recipients before await; wrapper uses collection handles from the
shared long-lived Motor client; each valid acceptance is upserted with
$setOnInsert, persisted mapping read back, retained events queried and
reconciled. The unchanged serial loop performs at least 3000 database
interactions for 1000 acceptances even with no retained events, plus event
correlation/state writes where needed. Mapping readback preserves original
identity on idempotent repeats. No bulk write, per-row client, detached task
or repository-owned accumulating cross-message list was found. Per-message
to_list(1000) is a count ceiling, not a byte/wire-buffer guarantee.

Acceptance documents contain no article body/rendered HTML. Working subscriber,
context, delivery and article locals remain live during the long persistence
await. The intentional singleton state is bounded last-send strings/scalars,
not rendered-message history. Driver/BSON buffer sizes and exact December
retained-event/command counts remain UNKNOWN. Do not attribute hundreds of MiB
to small documents or a specific driver without allocation evidence.

Confirmed RSS brackets remain +88.6 MiB on 8 December and +247.2 MiB on
9 December. On the latter, current traced heap fell 33.0 to 20.3 MiB, while
the process-wide cumulative peak rose 70.4 to 676.7 MiB. No allocating stack
is recorded. Later result/ledger/cursor checkpoints showed no additional net
RSS at their boundaries, not proof of no transient allocations. Prior index
observation improved persistence from about 1070.8 to 875.59 seconds on a
different instance but left +283.6 MiB growth; it was not memory recovery.

Ranked hypotheses: (1) temporary allocation plus allocator high-water retention
or fragmentation, best-supported mechanism class, owner unknown; (2) real
driver/BSON/native/pool buffering across repeated calls; (3) process-wide
tracing bookkeeping or concurrent requests contributing to the interval;
(4) escaping application objects on paths not covered by November successful
cases. These can coexist. Current counters do not measure tracing's own memory
separately; official Python API supports an offline measurement of that cost.

Exactly one proposed next diagnostic, NOT EXECUTED and awaiting approval:
bounded Linux/glibc replay of unchanged save_acceptances using pinned real
Motor/PyMongo and a disposable local synthetic MongoDB fixture, no production
credentials/provider/scheduler/app startup. Reuse existing isolation/fixtures;
fresh and warmed repeated <=1000-row cycles, fixed small retained-event control,
after-actual-return RSS/live-snapshot/tracing-overhead/allocator measurements,
offline client-close boundary and sacrificial offline-only GC/guarded trim
controls. Matched tracing-disabled child bounds observer overhead. Parent-owned
wall/RSS caps must fail incomplete. This adds actual driver/Linux evidence,
not another fake collectability test or article-decode model. Appropriate
offline Linux/database fixture availability and provisioning cost are not
verified; do not provision without authority. A negative/failed-to-reproduce
result cannot exonerate production. No trim response does not prove live leaks.

No production correction justified yet. Bulk/reordered writes, cursor or ledger
changes, early local release, closing the shared production client, GC/trim or
resizing are not approved. Provider acceptance precedes bookkeeping; interruption
can leave partial evidence/ledger/cursor state. No send replay or cursor repair.
Offline work would use bounded CPU/RAM and engineering/setup time, with no
inherent new mail/AI charges or recurring hosting. No priced savings or runtime
benefit is established. This review introduced no provider/hosting change.

Detailed private report and evidence manifest: existing visualization root,
newsletter-persistence-review-20261209. Includes source hashes, prior-evidence
references, actual Git/ancestry reconciliation and diagnostic decision criteria.
All prior 743736 documentation bytes are preserved; before SHA-256
a8d3357f38185e94770261856cb6d769332361bc57eec36939e9dc90ba22eba3.
Held runtime/test hashes, original tracked diff and protected index/config
hashes remain unchanged. Staging empty; HEAD unchanged. No suspended
scheduler-development worktrees accessed. No implementation, tests, builds,
production database operations, AI calls, new sends/generation, restart,
resize, commit, push or deployment. QA-OPS-001 remains HIGH OPEN.

## 9 December 2026 — offline persistence diagnostic feasibility HOLD

Owner approved the bounded real-driver offline diagnostic, conditional on an
existing suitable Linux environment and disposable local MongoDB. Feasibility
checks at approximately 12:19–12:22 GMT did not pass. No diagnostic executed.

Host: Darwin 27.0.0 arm64; Python 3.13.0. Metadata-only inspection confirms
host Motor 3.3.1 and PyMongo 4.5.0, matching repository pins. No driver or
application module imported. No explicit Python version pin was found in
tracked runtime/config filenames and inspected render/build requirements.
Do not infer an exact production Python version from the host interpreter.

Docker client 29.7.2 (a7dcaa6), Docker.app and backend processes are present.
Existing desktop-linux context uses the local user Docker Unix socket;
/var/run/docker.sock points to the same socket. Read-only info failed to
complete and its own CLI process was interrupted; a subsequent bounded local
GET /_ping returned HTTP 503, body: Docker Desktop is unable to start.
No service/daemon was started, restarted or repaired. Empty info fields are
failed-probe output, not valid Linux resource measurements.

Linux kernel/server version and container/image inventory remain UNKNOWN.
No disposable local MongoDB instance could be verified available. Host
mongod/mongosh/mongo executables were not found on PATH; absence of stored
MongoDB containers/images is not established. No production/remote database
connection was made. No cloud infrastructure, containers, database, system
dependency or image was provisioned/installed. No attempt to replace the
required Linux real-driver diagnostic with the old Mac synthetic BSON model.

Zero cycles; all new RSS, traced/current/peak, tracing-overhead, database-process,
client-boundary, allocator and reconciliation measurements are unavailable.
Growth was NOT TESTED, not a negative reproduction result. Production allocation
owner remains UNKNOWN. Normal operations remain unchanged at accepted commit
8b85baa38ba6937f42453cb9a4377c6917eca843.

Smallest next step: restore availability of the existing local Linux runtime
and establish an existing safe disposable MongoDB fixture, then resume the
approved diagnostic. No runtime repair/provisioning is authorised by this
checkpoint. Evidence saved separately in newsletter-persistence-diagnostic-
20261209 under the existing private visualization root.

All preceding 749696 documentation bytes preserved; before SHA-256
f24a01eb68f929b7f7b2cafea65ecc4ee659afb75b6fc9253fd39eb31324ce37.
Held backend/test hashes and staging remain unchanged. No scheduler-development
worktrees accessed, production queries, sends, paid AI calls, profiling/GC/trim,
tests, builds, runtime correction, restart, resize, commit, push or deployment.
QA-OPS-001 remains HIGH OPEN. Diagnostic remains on feasibility HOLD.

## 9 December 2026 — local Docker availability cause and recovery HOLD

Bounded local read-only investigation establishes the retained engine failure:
30 November 16:59:26.446 GMT, linux/virtualization-framework shutdown requested
after a host VM init.log write failed with no space left on device. The guest
stopped gracefully at 17:00:06; engine state became stopped at 17:04:26.
Docker's recorded Disk full message explicitly instructs freeing host space
before starting again. Current local socket ping still returns HTTP 503,
Docker Desktop is unable to start. This explains local Docker unavailability,
not the production newsletter memory allocation owner.

Docker Desktop 4.86.0 build 236216; client 29.7.2. Local helper/backend processes
exist; no virtualization process in filtered inventory. CLI status could not
retrieve engine status and its own read-only process was interrupted. Context
desktop-linux remains the existing local Unix socket; no remote connection.
Host Data volume had 3.9 GiB free initially, later 3.7 GiB / 99% reported used.
Docker.raw is sparse: logical 245106737152 bytes, allocated 10135646208 bytes
(about 9.4 GiB), mtime 30 November 16:59:31.993 GMT. Do not treat its 228 GiB
logical extent as actual host consumption or shrink/delete it.

Guest console retains five EXT4 failed-extent-conversion warnings, error -5,
with potential-data-loss wording. This is not proof of irreversible corruption
or confirmed missing Docker data. It warrants preservation before a boot retry.
No filesystem checking/repair was run. Current settings JSON content access
remains blocked by macOS EPERM even after sandbox escalation; no privacy or
configuration permissions were changed. Logged engine type is established;
current CPU/memory settings are unverified. No diagnostics bundle generated or
uploaded; existing logs were used, avoiding extra disk pressure/disclosure.

Smallest proposed recovery: owner-approved freeing of host space using selected
non-Docker data, preserve Docker data on adequate existing backup storage given
the I/O warnings, then one separately authorised ordinary Docker Desktop start
with no resource/engine changes. Do not copy a large image onto the nearly full
volume. Backup destination capacity and sparse-file handling are not verified.
Stop on further I/O errors. No factory reset, reinstall, upgrade, prune, deletion,
disk-image shrink/relocation or automatic filesystem repair is proposed.

A future Docker start may resume existing containers. Autostart policies and
remote-connection behaviour are currently UNKNOWN; owner confirmation of
nonproduction workload safety is required before startup. If unknown, retain
HOLD. No network/configuration change is assumed or authorised.

Investigation-only authority respected: no start/restart or recovery attempted,
no resources/configuration changed. Because Docker remains inaccessible,
MongoDB inventory/version/isolation/disposable ownership cannot be verified;
diagnostic remains HOLD, zero cycles. Production allocation owner UNKNOWN.
No external infrastructure, production connection or operational change.

Private selected evidence/report/manifest: docker-availability-20261209 under
the existing visualization root. All prior 752571 documentation bytes preserved;
before SHA-256 ec90a3731d26137702e3e70a516e830e032d83392cf1fc9db8ec439c8a4c6cbb.
Held backend/test hashes remain unchanged; staging empty, HEAD 8b85baa unchanged.
No suspended scheduler worktree access, provider/AI calls, tests, builds,
commits, pushes or deployments. QA-OPS-001 remains HIGH OPEN.

## 9 December 2026 — Docker work stopped; non-Docker memory next step

Owner stopped Docker investigation and recovery. Do not resume Docker work,
alter its resources or make Docker a dependency for Cheshire Today development
or diagnostics. Existing containers, images, volumes and configuration remain
untouched. Earlier Docker recovery and Docker-dependent replay proposals are
superseded, not a continuing prerequisite. No diagnostic was completed and
no production allocation owner has been established.

Accepted non-Docker methods reviewed without rerunning them:
0052b68 August process-isolated synthetic article/PyMongo BSON harness already
demonstrated temporary traced allocation release with elevated RSS and small
later-cycle increments. Local GC made no material difference; Linux/glibc trim
was unsupported on Mac. It did not exercise actual newsletter Motor operations.
November sessions 01a1e607-41d7-7351-9bd3-47c4f6af0ead and
01a1e60d-9406-7630-9c8b-169a09731954 already showed successful-path working
objects collectible after actual return, using four small instrumented cases.
Those cases did not measure real driver buffers, native allocations or failure
paths. No repetition or recreation of these experiments is recommended now.

Existing host Python 3.13.0 has Motor 3.3.1/PyMongo 4.5.0 distribution metadata,
but matching package numbers do not make this Darwin arm64 runtime equivalent
to production. No complete real-driver local persistence replay is established
without a suitable existing nonproduction database. Mocking that database or
adding another BSON-only replay would not fill the accepted driver-memory gap.
Do not create a fake database/wire server or abandoned benchmark infrastructure.

macOS limitations: Darwin allocator differs from Linux/glibc; the existing trim
control explicitly refuses unsupported platforms. Linux /proc/smaps and
container/cgroup accounting are unavailable on Mac. Current RSS and lifetime
high-water are distinct, with platform-specific ru_maxrss units already handled
by the existing helper. Host Python, CPU architecture and native-driver/runtime
build equivalence are not verified against production. Local observations cannot
prove Linux allocator, TLS/socket/pool or container-memory behaviour.

Smallest practical recommendation, AWAITING APPROVAL, not executed: recover only
the not-yet-reviewed 9 December normal 12:00 generation start/completion memory
markers and surrounding existing Render memory/continuity evidence. Compare
same-process RSS and traced-current/peak, plus allocated blocks where present,
against the accepted 07:45 final 666.3 MiB sample and pre-midday approximately
0.70 GB service chart. Do not directly subtract unlike RSS/container measures.
No new run, instrumentation, query, installation or testing required. This is a
new observation window, not repetition of the recovered 8 December or morning
9 December investigations. If logs or continuity are missing, report UNKNOWN.

Question answered would be whether the elevated post-newsletter process
baseline persists and whether the next normal workload adds memory or reuses
existing resident capacity. This is operational evidence, NOT an allocator-
ownership diagnostic. Stable RSS can be consistent with reuse but does not
prove it; higher RSS with low traced heap cannot distinguish fragmentation,
live native allocation or tracing overhead. Existing markers do not include
allocation stacks or tracing's own memory. No production instrumentation change
is authorised. Production allocation owner remains UNKNOWN.

Only this documentation decision was appended. All preceding 756155 bytes are
preserved; before SHA-256
33465eb54b622854db9eddacb85718cc21f6673cffac184402ff7c2be9c9205d.
Held candidate, release HEAD and empty staging preserved. No Docker action,
implementation, installation, infrastructure, production request/change,
diagnostic experiment, test, build, paid AI, commit, push or deployment.
QA-OPS-001 remains HIGH OPEN. Normal scheduled operations unchanged.

## 9 December 2026 — actual midday generation memory observation

Approved existing-marker review completed through actual Safari/Render.
Recovered all 15 normal 12:00 generation phase records, not a new run.
Current Live commit 8b85baa38ba6937f42453cb9a4377c6917eca843 and deployment
dep-dc9tqhss728c738bdt3g unchanged. All phase/scheduler rows use instance 5t8vf.

Logged current RSS / traced fields below are MiB. Calculations consistently
use current_rss_mb, not the separately sampled lifetime-high-water rss_mb.

| GMT phase | Current RSS | Traced current | Traced cumulative peak |
| --- | ---: | ---: | ---: |
| 07:45:23.764 accepted newsletter final marker | 666.3 | 20.3 | 676.7 |
| 12:00:00.005 job start | 726.0 | 9.0 | 676.7 |
| 12:01:28.823 Business/Tech complete | 741.5 | 32.0 | 676.7 |
| 12:01:32.038 visible-pool cap complete | 802.0 | 32.3 | 676.7 |
| 12:01:32.083 import coroutine returned | 799.1 | 22.3 | 676.7 |
| 12:01:32.629 first cleanup read complete | 807.4 | 27.8 | 676.7 |
| 12:01:32.652 first cleanup Stage 2 complete | 807.4 | 22.3 | 676.7 |
| 12:01:37.865 second cleanup read complete | 852.8 | 22.3 | 676.7 |
| 12:01:38.113 job complete | 852.8 | 22.3 | 676.7 |

Noon run: +126.8 MiB RSS and +13.3 MiB current traced heap over 98.11 seconds.
Allocated blocks 716033 to 818279. The cumulative traced peak remains 676.7
throughout all 15 checkpoints, not a run-local peak or proof of no transient
allocation. Business/Tech-to-cap bracket added 60.5 MiB; first cleanup Stage 2
to second read added 45.4 MiB with equal sampled current heap. Bracketing does
not establish allocation ownership.

Newsletter final marker to noon start: +59.7 MiB RSS while current traced heap
fell 20.3 to 9.0. Intervening operation/allocator ownership UNKNOWN; do not
assign this post-marker increase to the newsletter. Newsletter final to noon
completion: +186.5 MiB. The elevated baseline did not return to pre-newsletter
levels and normal noon work added RSS, rather than demonstrating full reuse.

Scheduler explicitly records executed successfully at 12:01:38.114 GMT.
An unquoted plain-text Started server process query over bounded last 24 hours
returns only the known replacement startup, 8 December 17:26:58 GMT, PID 46.
No later startup was observed. Same instance label/cumulative counters plus
unchanged Events support process continuity; no fresh in-process PID query.
Events still end at the accepted 8 December 17:26 OOM / 17:27 recovery, with
no newer failure/recovery/deployment event. A positive scheduler entry was
retrieved using unquoted executed; an initially quoted multiword query did
not return it. Current conclusions do not rely on that empty quoted search.

At approximately 12:52:53 GMT, Render's last-hour service chart shows roughly
0.83–0.85 GB of displayed 2 GB, about 42% used / 58% remaining, estimated
1.15–1.17 GB headroom. Elevated plateau persists after noon completion.
CPU is currently near idle, with a brief roughly 0.48 CPU run-associated peak
against 1 CPU. One instance throughout. These are visual service-level estimates,
not a new exact process-RSS sample; no post-12:01:38 process marker was obtained.

No present exhaustion or evidence requiring intervention. Normal operations
unchanged. Persistent baseline and ordinary-workload growth remain unresolved;
no linear OOM forecast, allocator reuse proof or memory-safety certification.
Production allocation owner remains UNKNOWN. No root-cause correction justified.

Private evidence/report/manifest: memory-midday-20261209 under the existing
visualization root. Includes raw loaded matching text, all parsed rows, actual
Safari scheduler/startup/events/metric screenshots, before-image and manifest.
Prior 760195 documentation bytes remain exact; before SHA-256
6a43c6675bfb2bf723d52852c1f2a5a2f85b5c8a24052ee64ff1ac6b378f44aa.
Held backend/test hashes unchanged, staging empty, release HEAD unchanged.
No Docker work, historical reinvestigation, new experiments, profiling,
tests/builds, database queries/mutations, job triggers, paid AI, restart,
resize, scheduler changes, commit, push or deployment. No suspended scheduler
worktree access. QA-OPS-001 remains HIGH OPEN.

## 9 December 2026 — bounded memory-marker enhancement design review

Read-only design/history review complete; NO implementation approved or made.
Accepted production remains 8b85baa38ba6937f42453cb9a4377c6917eca843.
Do not repeat the general memory investigation or restore Docker as a dependency.
Production allocation owner remains UNKNOWN.

Actual relevant diffs reviewed: 42736f9 initial twelve generation phases and
normalised process high-water RSS; fd7cc82 Linux current VmRSS; 0cdc089 first
Stage 2; 6ffcede fifteen-phase/helper-return and traced/block/GC counters;
0052b68 test-only allocator/BSON/smaps/GC/trim controls; 4a2b126 Weekly markers;
f12d635/a029936 Daily markers and finer persistence boundaries; 23079cc process-
local active-operation identity. Targeted available helper/server/test history
found no equivalent deployed own-tracing-memory, cgroup, process-start-token
or completion-listener implementation/reversion. No universal never-attempted
claim: external/session evidence is incomplete. Smaps parsing is a known
test-only precedent, not a new technique or established failed Linux rollout.

Confirmed existing coverage: all three families emit high-water/current RSS and
current/process-cumulative traced peak. Generation also emits allocated blocks
and GC counts. The common sampler ALREADY computes block/GC counts for Daily
and Weekly, but those writers deliberately emit only two heap fields. Exposing
the existing four numeric fields adds no sampling calls. Process ID also already
exists in active-operation snapshots/startup logs, but not memory lines.

Missing in production markers: tracing's own storage counter, colocated PID/
process-start identity, anonymous/file/shared/swap breakdown, validated cgroup
accounting, and a whole-scheduled-callable post-return sample. Existing article
helper-return markers are already after their helper awaits; they are not outer
job return. Newsletter function_returned markers are inside finally. November's
four successful-path lifetime cases already established that distinction; do
not repeat them or merely relabel the existing final marker as after release.

Smallest proposed runtime scope, AWAITING EXPLICIT OWNER APPROVAL:
1. backend/app/article_generation_observability.py: one extra tracing-bookkeeping
counter using get_tracemalloc_memory while existing tracing is active; PID and
bounded Linux process-start token; extend the SAME bounded /proc/self/status read
for RssAnon/RssFile/RssShmem/VmSwap; emit already-computed newsletter block/GC
counts. Preserve tracing depth, state and cumulative peaks. No snapshots/reset.
2. backend/server.py: one idempotent passive EVENT_JOB_EXECUTED listener restricted
to existing generation/Daily/Weekly job IDs, with one distinctly named immediate
post-callable-return marker. No new jobs, target/cron/arg changes, delays, tasks,
polling or changes to active-operation registry/release-safety semantics.

Repository-pinned APScheduler and installed source version are both 3.11.1.
Source inspection confirms async executor awaits the callable before creating
the executed event and dispatching it. No callback was executed in this review.
New marker must mean normal callable return only, not successful publication or
delivery; business functions can catch errors internally. Exclude error/cancel
events from released-locals claims; do not retain/log event/result/traceback/task
objects. Current scheduled callables return no business payload. Immediate return
is not process idle, forced collectability or proof that no other roots survive.

Container proposal is optional best-effort v2 self-cgroup current/max plus
anon/file counters at selected start/provider/persistence/return boundaries,
not per-recipient/request. Validate current-process membership/mount scope using
bounded metadata reads; omit explicitly if unavailable, unlimited or ambiguous.
Do not assume 2 GB, read arbitrary host groups, walk ancestry or claim an exact
Render/effective ancestor limit. Defer v1/complex layouts instead of adding a
generic framework. These data are not operational clearance gates.

Initial routine scope excludes full smaps and smaps_rollup: experimental parser
exists, but mapping/page accounting is heavier than status counters. Also exclude
heap snapshots, increased trace depth, continuous profiling, forced GC, trim,
subprocesses, database/provider requests and diagnostic sample history.

Expected overhead is low but unmeasured: one scalar tracing query/PID lookup,
bounded small file reads and fixed formatting. Around sixteen additional scalar
fields including already-collected newsletter counters can be constrained below
roughly 1 KiB extra formatted data per marker. On a fully executed scheduled
weekday, 59 current markers plus four proposed return markers imply tens of KiB
extra log text, not measured memory savings. No new scheduled workloads. Exact
latency/RSS cost UNKNOWN; kernel/file I/O and logging can still impose pressure,
and fail-open exceptions cannot prevent kernel OOM or log backpressure.

Reuse tests/test_article_generation_memory_observability.py for new focused
coverage; existing newsletter and active-operation suites for preservation,
without a new benchmark framework. Proposed cases: denied/malformed/oversized/
missing Linux data, unlimited cgroups, PID changes, unsupported platforms,
tracing failure, numeric/privacy bounds, exact post-return ordering, listener
once-only/allowlist behaviour and unchanged exceptions/schedules/operations.
No tests or build were run.

Diagnostic value: distinguish tracing bookkeeping from tracked blocks; classify
resident memory; reduce continuity ambiguity; compare process and scoped-group
usage; sample after actual return. Cannot identify an allocating object/library,
separate live anonymous memory from retained freed arenas, certify quiescence or
exonerate concurrency. Sequential counters are not an atomic snapshot; macOS
cannot validate actual Linux procfs/cgroup behaviour. No root-cause fix claimed.

Private full review/manifest: memory-diagnostic-enhancement-review-20261209 under
the existing visualization root. All prior 764389 documentation bytes preserved;
before SHA-256 64767185c068863d7aa83f3476bb7704555188545fe09e0a61d2dc882cda6133.
Held candidate/test hashes unchanged, staging empty, release HEAD unchanged.
No runtime implementation, Docker, infrastructure, production request/change,
generated workload, profiling activation, restart, resize, tests, builds,
commits, pushes or deployments. QA-OPS-001 remains HIGH OPEN.

## 9 December 2026 — isolated observability-only memory diagnostic candidate

Owner-approved bounded implementation completed locally; NOT committed, pushed
or deployed. Accepted production remains 8b85baa38ba6937f42453cb9a4377c6917eca843.
No production requests or operational changes were made for this verification.
Normal scheduling remains unchanged (operationally ACTIVE as last verified).
This is diagnostic instrumentation, NOT a memory leak correction or an allocation-
owner finding. Discretionary development otherwise remains frozen.

Isolation: checked available disk before creating a detached linked worktree at
/private/tmp/ct-memory-observability-20261209, exact production parent 8b85baa.
About 21.1 MB tracked content / 22 MB checkout; 3.9 GiB available at creation,
4.9 GiB at final observation. No full clone, installation or suspended scheduler-
development worktree access. The held Business/Finance candidate remains in its
original release worktree, byte-identical across server.py, both held tests and
documentation. No held runtime/test edits were copied. All 770953 bytes of the
latest documentation (SHA-256 cec2a9049d3b4316fe00aaa33d0d6da2168412737b0a1c68d9732af0d7f03cde)
were preserved as the exact prefix before this append. Original unfinished main-
checkout binary diff, index and Git configuration hashes remain unchanged.

Exact candidate scope: backend/app/article_generation_observability.py,
backend/server.py, tests/test_article_generation_memory_observability.py and
docs/PROJECT_STATE.md. Two authorised runtime files; one reused regression module.

New allowlisted measurements: tracemalloc_memory_bytes (tracing bookkeeping, not
tracked application bytes); process_pid and Linux process_start_ticks when safely
available; existing block/GC counters now emitted for Daily/Weekly markers; Linux
current RSS, RssAnon/RssFile/RssShmem/VmSwap from one bounded status-file read.
Preserved high-water rss_mb, current_rss_mb, current traced heap and process-
cumulative heap peak meanings. No changes to preparation, trace depth/state or
peak resets. Diagnostic-preparation-not-enabled, tracing-disabled, unsupported,
partial and unavailable states are explicit; no fabricated zero heap readings.

Optional cgroup-v2 accounting validates bounded current membership/mount metadata,
checks exact direct self-PID membership, reads only fixed memory.current/max/stat
files and rechecks membership. At most two deterministic candidates, no ancestry
walk. Ambiguous, malformed, missing, unsupported or changing scope is omitted
explicitly. self_v2_finite/unlimited status denotes SELF-CGROUP accounting only;
memory.max is not asserted to be Render's effective service/ancestor limit.
No inferred headroom or hardcoded 2 GB limit. Selected boundaries only: generation
start/completion; Daily start/provider/evidence persistence; Weekly subscriber
materialisation/provider; plus the external scheduled-return observation.

One passive EVENT_JOB_EXECUTED listener, registered once per existing scheduler,
allowlists morning/midday/evening generation, Daily Brief and four Weekly batches.
scheduled_return_memory phase=scheduled_callable_returned means the scheduled
callable returned normally, including skips and internally handled failures.
It does NOT assert successful publication, provider acceptance, email delivery,
idle process or complete collectability. Existing internal function_returned and
helper-return markers remain unchanged. No retained event/result/task/traceback,
new task, polling, delayed sampling, scheduling/argument/lock/retry change.
Registration, collector and logging failures fail open. No payload, path or
exception text is added to logs; numeric/status/job output is allowlisted.

Verification: final combined directly relevant run 251 PASS, 28 existing
deprecation warnings, 2.47 seconds. Modules: article-generation memory
observability, Daily delivery, Weekly delivery and active-operation observability.
Initial 70-test and intermediate 248/250-test runs overlap final evidence, not
additional independent totals. Network connect/connect_ex/DNS disabled in the
test process; inert fixtures, no provider/database network or production startup.
New coverage includes bounded/denied/malformed/oversized Linux reads, disabled
tracing, unchanged cumulative peaks, process identity caching/PID changes, cgroup
scope/membership/unlimited/malformed accounting, privacy, independent collector
failure and actual APScheduler coroutine-return event ordering. Original exact
phase inventory and original numeric-field assertions remain covered.

Independent read-only functional review (Russell) and operational-safety review
(Lovelace) found no blocking findings. One low-severity malformed tracked cgroup
row case was corrected to reject the sample and regression-covered; no behaviour
outside diagnostics changed. Reviewers performed no edits or production actions.

Bounded local sampling/formatting measurement: macOS 27.0.1 arm64, Python 3.13.0,
100 calls per case, in-memory counting sink. Active-tracing generation median
49.896 us / p95 52.417 us versus accepted helper 39.458 / 42.167 us; 419-420 UTF-8
bytes versus 208 bytes. Daily median 50.041 us (442-443 bytes), Weekly 49.167 us
(421-422 bytes), external return 46.208 us (429 bytes). Preparation-not-enabled
generation median 5.209 us versus accepted 3.916 us. No generated article/email
workloads, full snapshots, collection, native trim or database operations.
These are tiny fresh-process Mac samples, not production-shaped measurements.
Linux procfs/cgroup I/O, production-scale tracing bookkeeping and real log-sink
cost remain UNVERIFIED; sequential readings are not atomic. Fail-open cannot
prevent kernel stalls, log backpressure or OOM. Added instrumentation allocations
can themselves affect current/peak counters. Allocation ownership remains UNKNOWN.

Private report, final hashes/manifest, regression outputs, local timing evidence
and independent review reconciliation are saved under the existing visualization
root in memory-diagnostic-enhancement-20261209. No frontend/build changes or build
run; no Docker, production profiling, AI calls, newsletter sends, database writes,
restart, resize, scheduler changes, commit, push or deployment. Candidate awaits
separate owner approval. QA-OPS-001 remains HIGH OPEN.

## QA-OPS-001 — 30 December 2026 | isolated Daily Brief diagnostic candidate

Local, uncommitted B+C candidate only, based on eb45ef0c49534e30760bf92eefce088783143090.
No production change. The 08:17:49 GMT preventive restart was separate; the
replacement settled at 6.009%. QA-OPS-001 remains HIGH OPEN. The general
development freeze continues. No allocator, batching or delivery change.

Daily-only memory markers after the first mapping upsert and readback, first
completed retained-event reconciliation and tenth completed mapping reuse the
enhanced collector. Readback completion does not imply a hit. Only a returned
mapping followed by completed reconciliation counts towards ten; existing rows
can qualify. Self-cgroup headroom is non-negative finite limit minus usage
where available, not a Render service guarantee. Traced peak is cumulative.

Aggregate Resend handler starts, exits (including errors/cancellation), opening
and current in-flight counts and maximum are scoped to the serving loop thread,
from before synchronous submission through the internal function_returned
marker. The external Daily scheduled_callable_returned event independently
samples only the instantaneous gauge. Correlate adjacent records by job, time
and process; never infer a durable receipt, upstream arrival, queue depth,
campaign membership or allocation ownership. No per-reader diagnostic state.

Isolated synthetic regression: 22 new tests passed; combined 800 passed with
the same pre-existing asymmetric decorator-comparison failure at
tests/test_active_operation_status.py:273 as the untouched baseline (778 passed).
No release, live validation or memory improvement claimed.
