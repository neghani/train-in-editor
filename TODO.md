# Project TODO - Train-in-Editor VS Code Extension

## Overview
Track implementation progress for VS Code "Train-in-Editor" product with Programs, DS&A, Git/GitHub training capabilities.

---

## 🧩 EPIC E1 — VS Code Extension Shell

**Goal:** Learner can select a program, run lessons/problems, and see progress inside VS Code

- [x] **T1.1** Extension bootstrap (TypeScript)
  - [x] Set up TypeScript project structure
  - [x] Implement command: `learn.selectProgram`
  - [x] Implement command: `learn.startLesson`
  - [x] Implement command: `learn.runCheck`
  - [x] Implement command: `learn.askCoach`
  - [x] Implement command: `learn.startDSA`
  - [x] Implement command: `learn.submit`
  - [x] Implement command: `learn.renderDiagram`
  - [x] Implement command: `learn.importPack`
  - [x] Implement command: `learn.exportPack`
  - [x] Create view: `learn.programs`
  - [x] Create view: `learn.lessons`
  - [x] Create view: `learn.progress`
  - [x] Create view: `learn.dsa`
  - [x] Persist state in `context.globalState`
  - [x] **AC:** Commands appear, views render mock data, state persisted

- [x] **T1.2** Webview shell (React)
  - [x] Set up React build pipeline
  - [x] Create Lesson Player panel
  - [x] Create Quiz panel
  - [x] Create DS&A Runner panel
  - [x] Create References panel
  - [x] Implement message passing with `acquireVsCodeApi`
  - [x] Make theme-aware
  - [x] Ensure resize-safe layouts
  - [x] **AC:** Message passing works, theme-aware, resize-safe

- [x] **T1.3** Config
  - [x] Add setting: `learn.apiBaseUrl`
  - [x] Add setting: `learn.telemetryOptIn`
  - [x] Add setting: `learn.packPaths[]`
  - [x] Implement config read/write functionality
  - [x] Add status bar with connection state
  - [x] **AC:** Reads/writes config; status bar shows connection state

---

## 📦 EPIC E2 — Content Resource Objects (CRO)

**Goal:** Instructor can package reusable lessons/problems with checks and references

- [x] **T2.1** JSON Schemas
  - [x] Create schema: `Program`
  - [x] Create schema: `Lesson`
  - [x] Create schema: `Quiz`
  - [x] Create schema: `DSAProblem`
  - [x] Create schema: `Assessment`
  - [x] Create schema: `Reference`
  - [x] Implement AJV validation
  - [x] Add version field + semver check
  - [x] **AC:** AJV validation works; version field + semver check

- [x] **T2.2** Local registry
  - [x] Load from `.learnpack/` directory
  - [x] Load from zip files
  - [x] Index CROs by `id`
  - [x] Implement hot reload on file change
  - [x] Surface errors in output channel
  - [x] **AC:** Hot reload works; errors surfaced in output channel

- [x] **T2.3** Export/Import
  - [x] Define zip format structure
  - [x] Implement manifest.json generation
  - [x] Package `cros/*.json` files
  - [x] Package `assets/` directory
  - [x] Implement import functionality
  - [x] Implement export functionality
  - [x] Test offline round-trip
  - [x] **AC:** Round-trip import/export works offline

---

## 🌐 EPIC E3 — API Server (Auth, Content, Progress)

**Goal:** Student signs up, enrolls, and progress syncs. Instructor manages content.

- [x] **T3.1** Server scaffold (NestJS or Express+Zod)
  - [x] Initialize project
  - [x] Create health endpoint `/healthz`
  - [x] Set up OpenAPI at `/docs`
  - [x] **AC:** Health endpoint works; OpenAPI at `/docs`

- [x] **T3.2** Auth
  - [x] Implement email OTP system
  - [x] Implement JWT issuance
  - [x] Add role-based access control
  - [x] Create endpoint: `/auth/otp`
  - [x] Create endpoint: `/auth/verify`
  - [x] Implement RBAC middleware
  - [x] **AC:** `/auth/otp`, `/auth/verify` return JWT; RBAC middleware works

- [x] **T3.3** Content CRUD
  - [x] Create endpoint: `/content/:id` (GET)
  - [x] Create endpoint: `/content` (POST)
  - [x] Create endpoint: `/packs/import`
  - [x] Create endpoint: `/packs/export`
  - [x] Implement schema validation
  - [x] Add versioning support
  - [x] Require ownerId for operations
  - [x] **AC:** Schema-validated; versioned; ownerId required

- [x] **T3.4** Progress + Enrollment
  - [x] Create endpoint: `/programs` (GET)
  - [x] Create endpoint: `/enroll` (POST)
  - [x] Create endpoint: `/progress/me` (GET)
  - [x] Implement progress upserts
  - [x] Server emits checkpoints
  - [x] **AC:** Progress upserts work; server emits checkpoints

- [x] **T3.5** RAG + Coach + Diagram endpoints (stubs)
  - [x] Create stub: `/rag/search`
  - [x] Create stub: `/coach/answer`
  - [x] Create stub: `/diagram/synthesize`
  - [x] Return mock data
  - [x] Add feature flags
  - [x] **AC:** Return mock data behind feature flags

- [x] **Database Setup**
  - [x] Create `users` table
  - [x] Create `cros` table
  - [x] Create `enrollments` table
  - [x] Create `submissions` table
  - [x] Create `refs` table with vector embeddings
  - [x] Set up migrations

---

## 📖✅ EPIC E4 — Lesson Runner + Knowledge Checks

**Goal:** Run step-wise lessons with checks and quizzes

- [ ] **T4.1** Actions engine
  - [ ] Implement action: `open`
  - [ ] Implement action: `insert`
  - [ ] Implement action: `run`
  - [ ] Implement action: `applyPatch`
  - [ ] Add dry-run mode
  - [ ] Add rollback of last patch
  - [ ] **AC:** Dry-run mode; rollback of last patch

- [ ] **T4.2** Checks engine
  - [ ] Implement File predicates
  - [ ] Implement AST predicates
  - [ ] Implement CLI predicates
  - [ ] Implement HTTP predicates
  - [ ] Ensure deterministic outcomes
  - [ ] Add timeouts
  - [ ] Add redacted logs
  - [ ] **AC:** Deterministic outcomes; timeouts; redacted logs

- [x] **T4.3** Quiz UI
  - [x] Implement MCQ component
  - [x] Implement short-answer component
  - [x] Add gating logic
  - [x] Show rationale after submission
  - [x] Persist quiz results
  - [x] **AC:** Shows rationale; persists result

---

## ⚙️🧠 EPIC E5 — DS&A Runner + Sandbox

**Goal:** Practice and timed assessments with verdicts and metrics

- [x] **T5.1** Sandbox executors (Docker)
  - [x] Set up Docker environment
  - [x] Create executor for TypeScript (ts-node)
  - [x] Create executor for Python
  - [x] Create executor for Java
  - [x] Implement resource caps (CPU/memory/time)
  - [x] Disable network by default
  - [x] **AC:** Resource caps work; no network by default

- [ ] **T5.2** Problem harness
  - [ ] Implement compile step
  - [ ] Run public tests (practice mode)
  - [ ] Run private tests (assessment mode)
  - [ ] Capture metrics: run time
  - [ ] Capture metrics: memory usage
  - [ ] Capture metrics: pass counts
  - [ ] **AC:** Metrics captured: run time, memory, pass counts

- [ ] **T5.3** Verdict + Hints
  - [ ] Parse compilation errors
  - [ ] Parse runtime errors
  - [ ] Map errors to hint catalog
  - [ ] Create hint catalog
  - [ ] UI shows verdict strip
  - [ ] Add "see citations" functionality
  - [ ] **AC:** UI shows verdict strip + "see citations"

---

## 🔍 EPIC E6 — Validator Service (Local)

**Goal:** Each step is objectively verifiable

- [ ] **T6.1** AST checks (ts-morph/babel)
  - [ ] Set up AST parsing library
  - [ ] Implement predicate: function exists with name
  - [ ] Implement predicate: export exists
  - [ ] Implement predicate: class exists
  - [ ] Add more common predicates
  - [ ] **AC:** Predicate "function exported named X exists" works

- [ ] **T6.2** CLI checks
  - [ ] Implement regex matching on CLI output
  - [ ] Implement threshold checks (e.g., "1+ commits")
  - [ ] Check non-zero exit codes
  - [ ] Add timeout handling
  - [ ] **AC:** Regex/threshold works; non-zero exit detection

- [ ] **T6.3** HTTP probe
  - [ ] Implement GET requests
  - [ ] Implement POST requests
  - [ ] Add schema assertion with AJV
  - [ ] Add timeout handling
  - [ ] **AC:** GET/POST with schema assertion works

---

## 🕷️📚 EPIC E7 — Crawler + RAG (Citations)

**Goal:** AI coach answers with grounded references

- [ ] **T7.1** Allowlist crawler
  - [ ] Create allowlist of domains
  - [ ] Implement web crawler
  - [ ] Extract markdown content
  - [ ] Extract metadata
  - [ ] Extract license info
  - [ ] Respect robots.txt
  - [ ] Implement per-domain rate limits
  - [ ] **AC:** Robots.txt respected; per-domain rate limits work

- [ ] **T7.2** Chunk + Embed
  - [ ] Implement text chunking
  - [ ] Generate embeddings
  - [ ] Implement de-duplication (simhash)
  - [ ] Store as `reference` CRO
  - [ ] Store vectors in database
  - [ ] **AC:** De-dup works; stored as reference CRO + vectors

- [ ] **T7.3** RAG API
  - [ ] Implement endpoint: `/rag/search?q&track`
  - [ ] Vector similarity search
  - [ ] Filter by relevance threshold
  - [ ] Return top 3-5 chunks
  - [ ] Include metadata with results
  - [ ] Return cited sources
  - [ ] **AC:** Relevance ≥ threshold; returns 3-5 cited sources

---

## 🧠🧭 EPIC E8 — AI Coach + Diagram Synth

**Goal:** Ask "why is step failing?" or "draw my app structure"

- [ ] **T8.1** Q&A with citations
  - [ ] Integrate with RAG system
  - [ ] Generate explanations
  - [ ] Generate minimal diffs
  - [ ] Format response: `{explanation, patches[], citations[]}`
  - [ ] **AC:** Returns `{explanation, patches[], citations[]}`

- [ ] **T8.2** Patch proposal
  - [ ] Generate unified diff format
  - [ ] Implement apply functionality
  - [ ] Implement undo functionality
  - [ ] Add preflight AST validation
  - [ ] Show diff in panel
  - [ ] **AC:** Preflight AST works; shows diff in panel

- [ ] **T8.3** Diagram synth
  - [ ] Analyze repository structure
  - [ ] Generate Mermaid diagrams
  - [ ] Alternative: Generate JSON graph
  - [ ] Render in webview
  - [ ] Add copy-as-code functionality
  - [ ] **AC:** Renders in webview; copy as code works

---

## 🏁 EPIC E9 — Assessments, Leaderboards, Integrity

**Goal:** Timed assessments with fairness and cohort visibility

- [ ] **T9.1** Timed sessions
  - [ ] Create endpoint: `/assessments/start`
  - [ ] Create endpoint: `/assessments/submit`
  - [ ] Use server time as authority
  - [ ] Enforce start/endsAt times
  - [ ] Generate integrity token per run
  - [ ] **AC:** Start/endsAt enforced; integrity token per run

- [ ] **T9.2** Variant generator
  - [ ] Create parametrized DS&A templates
  - [ ] Generate variants with same complexity
  - [ ] Ensure no pattern leakage
  - [ ] Generate N variants
  - [ ] **AC:** N variants generated; no pattern leakage

- [ ] **T9.3** Leaderboard
  - [ ] Implement per-cohort leaderboards
  - [ ] Add windowed time periods
  - [ ] Make opt-in
  - [ ] Add anonymize toggle
  - [ ] **AC:** Opt-in; anonymize toggle works

---

## 📊🏅 EPIC E10 — Progress, Badges, Telemetry

**Goal:** See progress and earn badges

- [ ] **T10.1** Checkpoint model
  - [ ] Trigger on step pass
  - [ ] Trigger on quiz pass
  - [ ] Trigger on submission verdict
  - [ ] Update `progressJson` atomically
  - [ ] **AC:** `progressJson` updated atomically

- [ ] **T10.2** Badges
  - [ ] Define rule: "Git Basics" completion
  - [ ] Define rule: "DS&A 5-in-row"
  - [ ] Define rule: "Assessment ≥ 80%"
  - [ ] Record badge issuance
  - [ ] Create UI ribbons
  - [ ] **AC:** Badge issuance recorded; UI ribbons display

- [ ] **T10.3** Telemetry (opt-in)
  - [ ] Capture event: `lesson_started`
  - [ ] Capture event: `check_failed`
  - [ ] Capture event: `hint_viewed`
  - [ ] Capture event: `dsa_submit`
  - [ ] Ensure PII-free
  - [ ] Implement batch upload
  - [ ] **AC:** PII-free; batch upload works

---

## 🔐 EPIC E11 — Security & Privacy

**Goal:** Secure and private learning environment

- [ ] **T11.1** Secrets scrubbing
  - [ ] Scrub secrets in logs
  - [ ] Scrub secrets in RAG
  - [ ] Create redaction patterns
  - [ ] Test with e2e scenarios

- [ ] **T11.2** Sandbox security
  - [ ] Disable network by default for assessments
  - [ ] Test network isolation
  - [ ] Add override for practice mode if needed

- [ ] **T11.3** License guard
  - [ ] Block non-compliant sources
  - [ ] Crawler drops non-allowlisted content
  - [ ] Display license info in UI
  - [ ] **AC:** E2e test triggers redactions; crawler drops non-allowlisted

---

## 🧰 EPIC E12 — DevEx & Packaging

**Goal:** Developer experience and sample content

- [x] **T12.1** Monorepo structure
  - [x] Set up monorepo tooling (pnpm/turbo/nx)
  - [x] Create `/apps/vscode-ext`
  - [x] Create `/apps/api-server`
  - [x] Create `/apps/sandbox-exec`
  - [x] Create `/packages/schemas`
  - [x] Create `/packages/validator`
  - [x] Create `/packages/rag-client`
  - [x] Create `/packages/ui-webview`
  - [x] Create `/packs` directory

- [ ] **T12.2** CI (lint, build, test, package)
  - [ ] Set up linting
  - [ ] Set up build pipeline
  - [ ] Set up test runner
  - [ ] Set up packaging
  - [ ] Configure CI/CD (GitHub Actions or similar)

- [x] **T12.3** Sample packs
  - [x] Create pack: "Git 101"
  - [x] Create pack: "GitHub Flow"
  - [x] Create pack: DS&A problem 1 (Two Sum)
  - [ ] Create pack: DS&A problem 2
  - [ ] Create pack: DS&A problem 3

---

## 🚀 Sprint-0 Setup (Week 1)

**Goal:** Foundation for development

- [x] Set up repository
- [x] Configure monorepo tooling (pnpm/turbo or nx)
- [x] Extension scaffold + webview shell
- [x] API server scaffold + auth
- [x] Schemas + validator package
- [x] Sample pack: `git-101`
- [x] Sample pack: `github-flow`
- [x] Sample pack: `dsa-two-sum`

---

## Definition of Done Checklist ✅

- [ ] All CROs validate against schema
- [ ] Offline packs run end-to-end (no API) for lessons + DS&A practice
- [ ] Assessments enforce timer and private tests
- [ ] AI coach responses always include 1-3 citations
- [ ] Security: secrets redacted
- [ ] Security: sandbox no-net in assessments
- [ ] Telemetry opt-in; disabling stops all emits

---

## Progress Summary

**Completed:** 3/12 EPICs (E1, E2, E3)  
**In Progress:** 0/12 EPICs  
**Pending:** 9/12 EPICs

### Completed EPICs:
- ✅ **E1 - VS Code Extension Shell** - Full implementation with commands, views, and webview
- ✅ **E2 - Content Resource Objects (CRO)** - Complete with local registry, hot reload, and import/export
- ✅ **E3 - API Server** - Complete backend with auth, content, progress, and database

### Key Achievements:
- VS Code extension with 12 commands and 4 views
- React webview components with theme support
- Complete API server with Express, Prisma, and PostgreSQL
- CRO validation system with AJV
- Local registry with hot reload and file watching
- Import/export functionality for content packs
- Docker containers for sandbox execution
- Sample content packs (Git 101, GitHub Flow, Two Sum)
- Monorepo structure with Turbo.js  

---

## Notes

- Update progress regularly
- Mark tasks as completed when acceptance criteria are met
- Add additional sub-tasks as needed during implementation
- Reference `implementation_plan.md` for detailed specifications

