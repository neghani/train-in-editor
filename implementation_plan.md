perfect—let’s level this up into a **task/sub-task backlog** you can paste into a doc so Cursor/Copilot can start scaffolding right away. I’ve kept it terse, actionable, and copy-paste friendly—with IDs, acceptance criteria, and ready prompts. ✨🛠️

---

# Product: VS Code “Train-in-Editor” (Programs + DS&A + Git/GitHub)

**Goals:** selectable programs, shareable content objects (CRO), lessons + quizzes, DS&A practice/assessments, AI coach with citations, progress + cohorts, all inside VS Code + API server.

---

## EPIC E1 — VS Code Extension Shell 🧩

**User Story:** As a learner, I can select a program, run lessons/problems, and see progress inside VS Code.

**Tasks**

* **T1.1** Extension bootstrap (TypeScript)

  * Commands: `learn.selectProgram`, `learn.startLesson`, `learn.runCheck`, `learn.askCoach`, `learn.startDSA`, `learn.submit`, `learn.renderDiagram`, `learn.importPack`, `learn.exportPack`
  * Views: `learn.programs`, `learn.lessons`, `learn.progress`, `learn.dsa`
  * **AC:** commands appear, views render mock data, state persisted in `context.globalState`.
* **T1.2** Webview shell (React)

  * Panels: Lesson Player, Quiz, DS&A Runner, References
  * **AC:** message passing (`acquireVsCodeApi`), theme-aware, resize-safe.
* **T1.3** Config

  * `settings.json` keys: `learn.apiBaseUrl`, `learn.telemetryOptIn`, `learn.packPaths[]`
  * **AC:** reads/writes config; status bar shows connection state.

---

## EPIC E2 — Content Resource Objects (CRO) 📦

**User Story:** As an instructor, I can package reusable lessons/problems with checks and references.

**Tasks**

* **T2.1** JSON Schemas

  * `Program`, `Lesson`, `Quiz`, `DSAProblem`, `Assessment`, `Reference`
  * **AC:** AJV validation; version field + semver check.
* **T2.2** Local registry

  * Load from `.learnpack/` or zip; index by `id`
  * **AC:** hot reload on file change; errors surfaced in output channel.
* **T2.3** Export/Import

  * Zip format: `manifest.json`, `cros/*.json`, `assets/`
  * **AC:** round-trip import/export works offline.

**Spec (paste)**

```yaml
# cro.schema.yaml (top-level)
$schema: "https://json-schema.org/draft/2020-12/schema"
oneOf:
  - $ref: "./schemas/program.json"
  - $ref: "./schemas/lesson.json"
  - $ref: "./schemas/dsa-problem.json"
  - $ref: "./schemas/assessment.json"
  - $ref: "./schemas/reference.json"
```

---

## EPIC E3 — API Server (Auth, Content, Progress) 🌐

**User Story:** As a student, I sign up, enroll, and my progress syncs. As an instructor, I manage content.

**Tasks**

* **T3.1** Server scaffold (NestJS or Express+Zod)

  * **AC:** health endpoint `/healthz`, OpenAPI at `/docs`.
* **T3.2** Auth

  * Email OTP or SSO; JWT issuance; roles.
  * **AC:** `/auth/otp`, `/auth/verify` return JWT; RBAC middleware.
* **T3.3** Content CRUD

  * `/content/:id`, `/packs/import`, `/packs/export`
  * **AC:** schema-validated; versioned; ownerId required.
* **T3.4** Progress + Enrollment

  * `/programs`, `/enroll`, `/progress/me`
  * **AC:** progress upserts; server emits checkpoints.
* **T3.5** RAG + Coach + Diagram endpoints (stubs now)

  * `/rag/search`, `/coach/answer`, `/diagram/synthesize`
  * **AC:** return mock data behind feature flags.

**DB (paste)**

```sql
create table users(
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  role text not null check (role in ('student','instructor','admin')),
  cohort_id uuid,
  created_at timestamptz default now()
);
create table cros(
  id text primary key,
  type text not null,
  json jsonb not null,
  version text not null,
  owner_id uuid references users(id),
  created_at timestamptz default now()
);
create table enrollments(
  user_id uuid references users(id),
  program_id text,
  progress jsonb default '{}'::jsonb,
  primary key(user_id, program_id)
);
create table submissions(
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  cro_id text references cros(id),
  lang text,
  status text,
  score numeric,
  metrics jsonb,
  created_at timestamptz default now()
);
create table refs(
  source_id text primary key,
  title text, url text, license text, embedding vector(768)
);
```

---

## EPIC E4 — Lesson Runner + Knowledge Checks 📖✅

**User Story:** Run step-wise lessons with checks and quizzes.

**Tasks**

* **T4.1** Actions engine

  * `open`, `insert`, `run`, `applyPatch`
  * **AC:** dry-run mode; rollback of last patch.
* **T4.2** Checks engine

  * File/AST/CLI/HTTP predicates
  * **AC:** deterministic outcomes; timeouts; redacted logs.
* **T4.3** Quiz UI

  * MCQ, short-answer; gating
  * **AC:** shows rationale; persists result.

**Minimal CRO (paste)**

```json
{
  "id":"git-101",
  "type":"lesson",
  "title":"Git Basics",
  "steps":[
    {"id":"s1","kind":"instruction","text":"Init repo","actions":[{"type":"cmd","cmd":"git init"}]},
    {"id":"s2","kind":"task","text":"Create first commit","checks":[{"type":"cmd","cmd":"git log --oneline","expect":"1+"}]}
  ],
  "knowledgeChecks":[{"id":"q1","kind":"mcq","prompt":"HEAD points to?","choices":["staging","current commit","remote"],"answerIndex":1}],
  "references":[{"title":"Pro Git Ch1","url":"https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control"}],
  "version":"1.0.0"
}
```

---

## EPIC E5 — DS&A Runner + Sandbox ⚙️🧠

**User Story:** Practice and timed assessments with verdicts and metrics.

**Tasks**

* **T5.1** Sandbox executors (Docker)

  * Languages: TS (ts-node), Python, Java
  * **AC:** resource caps (cpu/mem/time), no net by default.
* **T5.2** Problem harness

  * Compile → run public tests (practice) → run private (assessment)
  * **AC:** metrics: run time, memory, pass counts.
* **T5.3** Verdict + Hints

  * Parse errors; map to hint catalog
  * **AC:** UI shows verdict strip + “see citations”.

**DSA CRO (paste)**

```json
{
  "id":"dsa-two-sum",
  "type":"dsa-problem",
  "title":"Two Sum (HashMap)",
  "langs":["ts","py","java"],
  "statement":"Given nums and target...",
  "io":{"input":"array<int>,int","output":"array<int>"},
  "examples":[{"in":"[2,7,11,15],9","out":"[0,1]"}],
  "tests":{"public":[{"in":"[3,3],6","out":"[0,1]"}],"private":["large n","negatives"]},
  "checker":{"type":"ioequality"},
  "rubric":[{"metric":"time","target":"O(n)"},{"metric":"space","target":"O(n)"}],
  "references":[{"title":"CLRS Hash Tables","url":"https://..."}],
  "version":"1.0.0"
}
```

---

## EPIC E6 — Validator Service (Local) 🔍

**User Story:** Each step is objectively verifiable.

**Tasks**

* **T6.1** AST checks (ts-morph/babel)

  * **AC:** predicate: “function exported named X exists”
* **T6.2** CLI checks

  * **AC:** regex/threshold (`1+` commits; non-zero exit)
* **T6.3** HTTP probe

  * **AC:** GET/POST with schema assertion (AJV)

**Check spec (paste)**

```json
{"type":"ast","path":"src/auth.ts","pattern":"export function issueRefreshToken"}
```

---

## EPIC E7 — Crawler + RAG (Citations) 🕷️📚

**User Story:** AI coach answers with grounded references.

**Tasks**

* **T7.1** Allowlist crawler

  * Extract markdown + metadata + license
  * **AC:** robots.txt respected; per-domain rate limits.
* **T7.2** Chunk + Embed

  * **AC:** de-dup (simhash), store as `reference` CRO + vectors.
* **T7.3** RAG API

  * `/rag/search?q, track` → top chunks + metadata
  * **AC:** relevance ≥ threshold; return 3–5 cited sources.

**Reference CRO (paste)**

```json
{
  "id":"ref-hashmaps-01",
  "type":"reference",
  "title":"Hash Tables — Guide",
  "url":"https://...",
  "author":"...",
  "date":"2025-01-10",
  "license":"CC-BY-4.0",
  "concepts":[{"k":"Hash function","v":"..."},{"k":"Collision handling","v":"..."}],
  "quotes":[{"q":"Separate chaining uses lists.","source":"para 5"}],
  "version":"1.0.0"
}
```

---

## EPIC E8 — AI Coach + Diagram Synth 🧠🧭

**User Story:** Ask “why is step failing?” or “draw my app structure”.

**Tasks**

* **T8.1** Q&A with citations

  * Uses RAG → answer + minimal diff
  * **AC:** returns `{explanation, patches[], citations[]}`
* **T8.2** Patch proposal

  * Unified diff; apply/undo
  * **AC:** preflight AST; show diff in panel.
* **T8.3** Diagram synth

  * Mermaid or JSON graph from repo analysis
  * **AC:** render in webview, copy as code.

**Prompts (paste)**

```
[COACH] Given failing check: <check>, files: <paths+content>, and references[],
explain the bug and propose the smallest patch. Return JSON:
{ "explanation": "...", "patches":[{"path":"...","patch":"@@ ..."}], "citations":[{"title":"...","url":"..."}] }.
```

```
[DIAGRAM] Analyze repo summary (files, imports, scripts, ports).
Return a Mermaid C4-lite diagram (fenced) with modules, data stores, externals.
```

---

## EPIC E9 — Assessments, Leaderboards, Integrity 🏁

**User Story:** Timed assessments with fairness and cohort visibility.

**Tasks**

* **T9.1** Timed sessions

  * `/assessments/start|submit`; server time authority
  * **AC:** start/endsAt enforced; integrity token per run.
* **T9.2** Variant generator

  * Parametrized DS&A variants (same complexity)
  * **AC:** N variants, no pattern leakage.
* **T9.3** Leaderboard

  * Per cohort, windowed
  * **AC:** opt-in, anonymize toggle.

---

## EPIC E10 — Progress, Badges, Telemetry 📊🏅

**User Story:** See progress and earn badges.

**Tasks**

* **T10.1** Checkpoint model

  * On step pass, quiz pass, submission verdict
  * **AC:** `progressJson` updated atomically.
* **T10.2** Badges

  * Rules: Git Basics, DS&A 5-in-row, Assessment ≥ 80%
  * **AC:** badge issuance recorded; UI ribbons.
* **T10.3** Telemetry (opt-in)

  * Events: `lesson_started`, `check_failed`, `hint_viewed`, `dsa_submit`
  * **AC:** PII-free, batch upload.

---

## EPIC E11 — Security & Privacy 🔐

**Tasks**

* **T11.1** Secrets scrubbing in logs & RAG
* **T11.2** Sandbox no-net by default (assessments)
* **T11.3** License guard: block non-compliant sources

**AC:** Dedicated e2e test triggers redactions; crawler drops non-allowlisted.

---

## EPIC E12 — DevEx & Packaging 🧰

**Tasks**

* **T12.1** Monorepo structure
* **T12.2** CI (lint, build, test, package)
* **T12.3** Sample packs (Git 101, GitHub Flow, 3 DS&A)

**Folder layout (paste)**

```
/learn-monorepo
  /apps
    /vscode-ext
    /api-server
    /sandbox-exec
  /packages
    /schemas
    /validator
    /rag-client
    /ui-webview
  /packs
    /fullstack-essentials
      manifest.json
      cros/*.json
```

---

## Ready API Contract (copy) 🌐

```http
POST /auth/otp               -> {email} => {ok}
POST /auth/verify            -> {email, code} => {jwt}
GET  /programs               -> [program]
POST /enroll                 -> {programId}
GET  /content/:id            -> CRO
POST /content                -> CRO (validate)
POST /packs/import           -> multipart zip
GET  /packs/export?id=...    -> zip
GET  /rag/search?q&track     -> {hits:[{title,url,chunkId,score}]}
POST /coach/answer           -> {question,croId,repoState} => {explanation,patches,citations}
POST /diagram/synthesize     -> {repoSummary} => {mermaid:string}
POST /dsa/submit             -> {croId,lang,source} => {verdict,metrics,hints}
POST /assessments/start      -> {assessmentId} => {runId,endsAt}
POST /assessments/submit     -> {runId,answers?} => {score,breakdown}
GET  /progress/me            -> {programId, transcript}
GET  /leaderboard?cohort&win -> {rows}
```

---

## VS Code Commands & Context Keys ⚙️

```json
{
  "commands": [
    "learn.selectProgram","learn.startLesson","learn.runCheck","learn.nextStep",
    "learn.askCoach","learn.applyPatch","learn.startDSA","learn.runSample",
    "learn.submit","learn.renderDiagram","learn.importPack","learn.exportPack"
  ],
  "contexts": [
    "learn.hasProgram","learn.inLesson","learn.canSubmit","learn.inAssessment"
  ]
}
```

---

## Definition of Done (DoD) ✅

* All CROs validate against schema.
* Offline packs run end-to-end (no API) for lessons + DS&A practice.
* Assessments enforce timer and private tests.
* AI coach responses always include 1–3 citations.
* Security: secrets redacted, sandbox no-net in assessments.
* Telemetry opt-in; disabling stops all emits.

---

## Prompt Kit (drop-in) ✍️

**Normalize Tutorial → CRO**

```
You are an instructor-engineer. Convert the provided material into a CRO JSON for <STACK>.
Include steps (instruction/task), machine-verifiable checks, 3 knowledge checks,
and references with titles/urls. Pin versions and OS variants. Return valid JSON only.
```

**Generate DS&A Problem**

```
Create a dsa-problem CRO on <concept> at <difficulty>.
Include statement, constraints, 1 public example, private edge cases, rubric targets.
Add starter code for TS/PY/Java. Cite any inspirations in references[].
```

**Checks from Goal**

```
Given goal "<goal>" and repo summary, emit JSON "checks":[CLI/AST/HTTP] that
unambiguously verify completion. Prefer small, deterministic predicates.
```

**Coach with Citations**

```
Given failing check <check>, code snippets, and rag hits (title,url,chunk),
explain root cause and propose the smallest unified diff. Return {explanation,patches[],citations[]}.
```

**Diagram Synth**

```
Analyze files/imports/scripts/ports and output a Mermaid C4-lite diagram (fenced code).
```

---

## Sprint-0 Setup (1 week) 🚀

* Repo + monorepo tooling (pnpm/turbo or nx)
* Extension scaffold + webview shell
* API server scaffold + auth
* Schemas + validator package
* Sample pack: `git-101`, `github-flow`, `dsa-two-sum`

---

If you want, I can **generate the extension + server skeletons and sample CROs** using this spec next. 😊
