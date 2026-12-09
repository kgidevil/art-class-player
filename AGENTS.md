# ART CLASS PLAYER — Development Instructions

## Mission
Build an offline-first art education image timer/player optimized for iPad + classroom projector. Instructor primary workflow: import local reference images, set interval, start automatic full-screen slideshow, pause/extend/skip without losing progress.

## Guardrails
- User interface in Korean; large accessible buttons, readable timer and uncluttered projected image.
- Target iPad Safari, installed PWA, and desktop Chrome/Edge. Progressive enhancement required.
- Do not claim iPad testing without real device results.
- Keep original photos and class/session data local; never commit user images or records to public GitHub.
- Preserve image aspect ratio by default; never crop a subject unexpectedly.
- Offline after first successful install, including app shell; never assume persistent browser storage.
- Use timestamp/deadline-based timer, and deliberately handle background/tab suspension.
- Do not promise separate projector output in PWA; mirror mode first, investigate native shell later.
- Keep implementation incrementally testable. Document any unverified platform behavior.
- No paid cloud APIs or accounts necessary for the core player.
- Avoid adding any copyrighted image material as starter assets.

## Tech
React + TypeScript + Vite PWA, GitHub Pages project base `/art-class-player/`. IndexedDB for imported photos; localStorage for settings and session checkpoints. Avoid network dependencies during runtime.

## Workflow
- ART 0A: docs, architecture and scaffold; validate types/build where execution is available.
- ART 1A: import photos, timed playback, projector-friendly view, pause/next/extend.
- ART 1B: offline/PWA persistence and Windows browser testing. iPad hardware validation deferred to final QA.
- Deploy Pages only after Windows and build tests pass. Never claim deployment until verified.
- Keep changes small, test, and report limitations.

## Curated content policy
Maintain public/content/catalog.json as versioned content. Stable unique IDs; retain credits, source, license and category for each item. Inspect file-level license and visual suitability before publishing; never scrape unreviewed search results or imply personality/model releases. Keep personal uploads private. Prioritize clear fully clothed full-body pose photographs and varied landscapes. Do not claim continuous automatic publishing until scheduled workflow and delivery have been verified.

## ART 2C publication
Use content/approved.json for visually inspected candidates only. Do not bypass live verification when publishing scheduled additions. Preserve existing IDs and entries, avoid near duplicates visually, note framing limitations, report failures and actual published count. Read docs/ART-2C.md. Do not force-push or alter unrelated app files.

## Release gate
Do not mark v1.0.0 final before actual deployment and physical iPad/Pencil/HDMI/3-hour tests. Do not clear site data to repair cache; backup first. Restore only validated backup with explicit replacement approval. Preserve original bytes, keep private backups out of GitHub.

## ART COLLAB — common rules (2026-11-30)
This section is the single source of current collaboration policy for GPT/Codex and Gemini/Antigravity. Earlier Workflow and release notes describe historical stages; they do not authorize integration or deployment. Detailed procedures live in [PROTOCOL](docs/collaboration/PROTOCOL.md); current evidence in [PROJECT_STATE](docs/collaboration/PROJECT_STATE.md). Agent-specific entry files refer here and must not redefine these rules.

- **C01 — Preserve the baseline.** Preserve ART 5F functionality/design, the iPad-first PWA and existing code style. Prioritize long-class reliability. No broad refactor, formatting sweep or performance-candidate implementation in ART COLLAB 0B.
- **C02 — Read and refresh first.** Before each task, inspect local status, fetch remote main, record its full SHA, and read this file, README, ROADMAP, relevant development records and all six collaboration documents. If fetch fails, label the base stale; do not claim it is current.
- **C03 — Identify the work.** Record task ID, author AI, independent reviewer AI, task status, branch, base/head SHA, workspace, allowed files, reason and expected checks in the task/Issue record before editing.
- **C04 — Isolate execution.** Use a dedicated task branch and separate Worktree/workspace for each writer. Never share an active work directory or check out another writer's branch. The main worktree is for safe synchronization, not feature edits.
- **C05 — One writer per file.** Claim files before editing using the coordination process in PROTOCOL. Overlapping claims, including shared collaboration documents, must be serialized or explicitly handed off. A branch alone is not a file lock.
- **C06 — Preserve local data.** Inspect tracked/staged/untracked files before synchronization. Back up potentially colliding untracked files outside the repository and record SHA-256. Only fast-forward main when tracked files are clean and untracked files cannot collide; stop on divergence or unexpected changes. Never use destructive reset/clean or force push. Follow the observed remote lockfile policy; do not arbitrarily delete, commit or ignore package-lock.json. Keep private photos, class records and backups out of GitHub.
- **C07 — Report evidence.** Record modified files, reasons, commands, environment, exit codes, results and limitations. Distinguish observed facts, user-reported facts, hypotheses and unverified candidates. Historical PASS is not a new PASS.
- **C08 — Tests gate integration.** Run the applicable checks in TEST_MATRIX and the existing CI for the reviewed head. Failed checks block integration; skipped, blocked or unexecuted checks are not PASS. Investigate failures in scope; record out-of-scope failures without silently weakening tests.
- **C09 — Independent cross-review.** GPT/Codex changes require Gemini/Antigravity review; Gemini/Antigravity changes require GPT/Codex review. Record reviewer identity, exact reviewed SHA, findings and resolution. Self-review is not independent review. Material changes after review require renewed review. See C13 for routine content-only operations.
- **C10 — User device verification.** User verifies affected behavior on the physical iPad/Pencil/HDMI setup before accepting app changes. Record device/OS/build/scenarios/results. Browser viewport or synthetic-input tests do not satisfy device checks. For documents-only work, record the absence of runtime changes; a device-test applicability decision belongs to the user and does not close outstanding release gates.
- **C11 — Approval and release.** Push only the task branch and create a review PR within the authorized task. Do not push/merge main, enable auto-merge, deploy, dispatch a publishing workflow or create a final release without explicit user authorization for the concrete action and reviewed head. Current main CI can deploy Pages on merge: integration authorization must explicitly cover that deployment before merging under the current workflow. C13 is the standing authorization exception for content-only operations.
- **C12 — Close the handoff.** Before stopping, update HANDOFF and the task record with exact evidence, unresolved risks, file ownership/release and next steps. Keep the PR unmerged while required independent review, applicable device verification or user approval is pending, subject to C13 and explicit user-approved exceptions. Reports are evidence, not new policy.

- **C13 — Routine content supply (owner decision, 2026-12-09).** The user grants standing authorization to generate, curate, optimize, register, and publish public educational reference assets within the requested/scheduled content scope. Content-only changes (reviewed new assets, append-only approval queue metadata, and publisher-generated catalog additions; no app, workflow, dependency, security, or schema change) do not require a separate Gemini review, individual user approval, device test, or manual app release for every batch. The AI may perform visual and provenance review, record the standing authorization as the approval basis, and publish via the existing validated workflow. Preserve license/source accuracy, privacy, file integrity, duplicate and decode checks, stable IDs and existing records. Never publish private photos, records, secrets, unreviewed or rights-uncertain material. Use isolated content-only branches and validated merges or the existing publisher's verified catalog-only commit; no force push or validation bypass. Verify the compatible client has been successfully deployed before first generated pack publication, retain older clients' cached references, and record first real iPad validation as pending until observed. Failed checks stop publication. Report actual published count/version and failures; no assumption of delivery or scheduled image generation. Code changes and changes to verification rules retain C01–C12 unless the user expressly grants a scoped exception. Standing authority is revocable.

The current lockfile observation, CI behavior and release status are recorded in PROJECT_STATE, not inferred as permanent policy. Rule changes are made here first and explained in DECISIONS.
