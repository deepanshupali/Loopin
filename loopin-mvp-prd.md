# Loopin — MVP Product Requirements Document

**Version:** 1.0 (MVP definition)
**Status:** Draft for build
**Owner:** Solo founder / engineer
**Target build window:** ~10–14 weeks part-time

---

## 1. Problem Statement

Software teams do not miss deadlines because work is hard. They miss deadlines because work sits still.

A task waits three days for an API contract. A deploy waits a week for infra access. A feature waits on a design decision nobody realises they own. In every case the work is *technically tracked* — there's a Jira ticket — but the **waiting** is not tracked. It lives in Slack threads, standup mentions, and DMs that scroll away.

The result is a predictable failure pattern:

- The person waiting assumes they've escalated ("I mentioned it in standup").
- The person blocking doesn't know they're the bottleneck, or knows and has no queue to work from.
- The lead discovers the delay at the end of the sprint, when it's too late to reroute.

Existing tools model **work**. Nobody models **the wait**. Jira's "Blocked" status tells you a ticket is stuck; it does not tell you why, who owns unsticking it, or how long it's been sitting there. A status field has no owner, no next action, and no accountability.

## 2. Vision

**Loopin makes blocked work visible, owned, and closeable.**

Long term, Loopin becomes the execution layer above whatever trackers a company already uses — the place where cross-team dependencies surface early enough to act on, and where "what's slowing us down?" has a real answer instead of an anecdote.

The MVP earns the right to that vision by doing one thing properly: turning a blocker from a *status* into an **accountable object with two sides** — someone waiting, someone who must act.

## 3. Goals

| # | Goal | How we know we hit it |
|---|---|---|
| G1 | A blocker can be raised in under 30 seconds | Median create-time from form open to submit |
| G2 | Every blocker has exactly one party responsible for the next action | Schema-enforced; 0 blockers with no assignee |
| G3 | Anyone can see, in one screen, what is waiting on *them* | "Blocking Me" view is the default landing page |
| G4 | A lead can see all open blockers for their org ordered by how long they've been stuck | Team view sorted by age, default descending |
| G5 | The blocker's lifecycle is auditable | Every state change and comment is an immutable event |
| G6 | Ship a real, deployable multi-tenant SaaS that demonstrates strong backend fundamentals | It runs in Docker, serves multiple orgs safely, has tests |

## 4. Non-Goals

Explicit, so scope creep has to argue with a document:

- **Not a task tracker.** Loopin will not compete with Jira/Linear on planning, sprints, estimates, subtasks, or workflows.
- **Not a chat tool.** Comments exist for blocker context only, not general discussion.
- **Not a reporting product.** No dashboards, charts, or exports in MVP. Age-on-card is not a dashboard.
- **Not an automation engine.** No rules, triggers, or SLAs.
- **Not integrated.** No Jira/GitHub/Slack sync. (One nullable link field, see FR-3.)
- **Not enterprise-ready.** No SSO, SCIM, audit export, custom roles, or billing.
- **Not real-time.** No websockets, no live cursors. Page refresh is fine.

## 5. Target Users

**Primary market:** software teams of 15–150 engineers, organised into 2–8 teams, where cross-team dependencies are frequent and informal escalation has stopped scaling.

**Buyer/champion:** engineering manager or tech lead who is tired of discovering delays in retro.
**Daily user:** the individual engineer, on both sides of the wait.

Below ~10 engineers, people can just talk to each other — Loopin is overhead. Above ~150, the buyer will demand integrations we deliberately don't have yet. That's the right MVP band.

## 6. User Personas

**Priya — Senior Backend Engineer (the waiter)**
Blocked on a schema decision from the data team. Has mentioned it twice in standup. Her ticket looks "in progress" to everyone else, so nobody is worried but her. *Wants:* to escalate once, visibly, without feeling like she's nagging — and to have a record that she raised it.

**Arjun — Tech Lead / EM (the coordinator)**
Runs standup for 7 engineers and reports up on delivery risk. Spends his mornings assembling a mental picture of what's stuck from fragments. *Wants:* one screen, ordered worst-first, that tells him where to spend his political capital today.

**Meera — Platform Engineer (the blocker, unwillingly)**
Four teams depend on her. She's asked in Slack, in DMs, in a ticket comment, and in a hallway. She isn't ignoring anyone — she has no queue. *Wants:* a single list of what people need from her, so she can batch it and stop being the person who "never responds."

*Secondary, not designed for in MVP:* product managers and delivery leads who want to explain a slipped date. They'll benefit, but designing for them pulls us toward reporting.

## 7. User Stories

**Raising a blocker (Priya)**
- As an engineer, I can flag a piece of work as blocked, say why, and name who I need something from, so the wait becomes someone's problem instead of just mine.
- As an engineer, I can optionally say when I need it by, so urgency is explicit rather than implied.
- As an engineer, I can see everything I'm currently waiting on in one list, so I can chase what matters before standup.

**Receiving a blocker (Meera)**
- As an engineer, I can see every blocker assigned to me, oldest first, so I have a real queue.
- As an engineer, I can acknowledge a blocker so the person waiting knows it's been seen — this is the single cheapest anxiety-killer in the product.
- As an engineer, I can reassign a blocker with a comment when it isn't mine, so the loop keeps moving instead of dying on my plate.
- As an engineer, I can resolve a blocker with a note about what unblocked it.

**Coordinating (Arjun)**
- As a lead, I can see all open blockers in my org, filterable by team, sorted by days blocked, so I can find the oldest and most damaging ones.
- As a lead, I can see which blockers have never been acknowledged, because unacknowledged is worse than unresolved.
- As a lead, I can open a blocker and read its full history, so I know what's already been tried.

**Setup (Arjun)**
- As a lead, I can create an org, create teams, and invite people by email.
- As a lead, I can add or remove members and change their role.

## 8. MVP Scope

Five capabilities. Nothing else.

**S1 — Accounts & tenancy.** Email/password auth, org creation, invite-by-email, org membership with roles.
**S2 — Teams.** Flat, named groups of members. Used for routing and filtering only.
**S3 — Work items.** Deliberately thin stubs — a title, an owner, a team, a status, an optional external link. They exist so blockers have something to attach to.
**S4 — Blockers.** The product. Reason, category, assignee (person, team, or external party), optional needed-by date, and a short lifecycle.
**S5 — Three views.** *Blocking Me*, *I'm Waiting On*, *Team Blockers*.

### Key scope decisions, with reasoning

**Do we need work items at all?**
Considered: let a blocker just carry a free-text "what's blocked" string. Simpler by one table. Rejected — you lose the ability to answer "what work is currently at risk," and two people blocked on the same thing produce two unrelated strings. A work item with five columns is the cheapest thing that makes blockers aggregatable. But it stays thin: no descriptions, no subtasks, no estimates, no sprints.

**`BLOCKED` is not a work item status.**
Statuses are `TODO`, `IN_PROGRESS`, `DONE`. Blocked-ness is *derived* from "has ≥1 open blocker." Storing it as a status creates two sources of truth and a class of sync bugs you'd be debugging for weeks. This is the single most important modelling decision in the document.

**Blockers can be assigned to a team, not just a person.**
Tempting to simplify to users-only. Rejected: "I'm waiting on Platform, I don't know who" is the exact real-world case, and forcing the waiter to guess a name recreates the friction Loopin exists to remove. Cost is one nullable FK plus a `CHECK` constraint that exactly one of `assignee_user_id` / `assignee_team_id` / `external_party` is set.

**No priority field.**
Priority is self-reported and inflates to "high" within two weeks. **Age** is objective and free (derived from `created_at`). Optional `needed_by` date covers genuine deadline pressure in one nullable column. Skip priority.

**Reassign instead of "decline."**
No `DISPUTED` state. If it isn't yours, you reassign it with a required comment. Same outcome, one less state, and the blocker never stops having an owner.

**One events table for everything.**
Comments, status transitions, and reassignments are all rows in `blocker_events`. This gives comments, audit trail, and activity feed from one table, and gives you a natural seam for the event-driven work later.

**Blocker lifecycle — 4 states:**

```
OPEN ──ack──> ACKNOWLEDGED ──resolve──> RESOLVED
  │                  │
  └──────────────────┴──cancel──> CANCELLED
```

`RESOLVED` requires a resolution note. `CANCELLED` is for "no longer needed / raised in error." Resolving from `OPEN` directly is allowed (fast wins shouldn't require ceremony).

## 9. Out of Scope for MVP

Notifications and email digests · Slack app · Jira/GitHub/Linear sync · analytics or dashboards · CSV export · AI features of any kind · automation rules, SLAs, escalation policies · file attachments · @-mentions · custom fields · saved filters/views · mobile app · real-time updates · billing/subscriptions · SSO/SAML/SCIM · custom roles · webhooks/public API · full-text search across the org.

Every one of these has a home in §15.

### One recommended exception, flagged honestly

Zero notifications means the loop only closes if people voluntarily open the app. That is a real product risk, not a scope preference. The cheapest possible mitigation is **one transactional email when a blocker is assigned to you**, containing the reason and a deep link — roughly a day of work with a transactional email provider, no digest logic, no preferences, no scheduling.

Recommendation: build it, but only after §8 is complete and working. If you'd rather hold the line on the constraint, ship without it and treat it as v1.1 item #1 — just be aware that early usage numbers will understate the product.

## 10. Functional Requirements

### FR-1 — Authentication & Accounts
- Email + password registration with hashed credentials (argon2id or bcrypt).
- Session via short-lived JWT access token + refresh token; refresh tokens revocable server-side.
- A user may belong to multiple orgs; every request is scoped to exactly one active org.
- Invite flow: admin invites an email → single-use tokenised link → invitee registers or joins existing account → membership created. Invites expire in 7 days.
- Password reset out of scope for MVP *if* you're the only tenant; required before any external user. Cheapest version: tokenised email link.

### FR-2 — Organisations, Teams & RBAC
- An org is the tenant boundary. Every domain row carries `org_id`.
- **Two roles: `ADMIN` and `MEMBER`.** A third (`OWNER`) buys nothing without billing or org deletion. Implement permission checks as a single guard reading a capability map, so adding a role later is a config change, not a refactor.
  - `ADMIN`: manage members, roles, teams; everything a MEMBER can do.
  - `MEMBER`: full CRUD on work items and blockers within their org.
- Teams are flat: name + members. No nesting, no team-level permissions, no team leads.
- **Tenancy enforcement:** shared schema, `org_id` on every table, enforced at the data-access layer via a mandatory scoped-query helper — never by trusting the caller to add a `WHERE`. Add a test that fails if any repository method omits the scope. Postgres RLS is a strong stretch goal and an excellent learning exercise, but it is a second line of defence, not the first.

### FR-3 — Work Items
- Fields: `title` (required), `description` (optional, plain text), `owner_user_id` (nullable), `team_id` (nullable), `status` (`TODO` | `IN_PROGRESS` | `DONE`), `external_url` (nullable).
- `external_url` is one nullable text column that lets users paste the Jira/Linear/GitHub link. It delivers most of the practical value of an integration for none of the cost, and it's how you avoid re-entering context. High-value/low-effort — include it.
- List work items with filters: team, owner, status, blocked (derived).
- Deleting a work item cascades to its blockers. Soft-delete not needed in MVP.

### FR-4 — Blockers (core)
- Created against exactly one work item.
- Fields: `reason` (required, text), `category` (enum), `assignee` (exactly one of user / team / external party name), `needed_by` (nullable date), `status`, `raised_by_user_id`, timestamps for `created_at`, `acknowledged_at`, `resolved_at`.
- `category` enum, deliberately short: `DEPENDENCY`, `DECISION`, `ACCESS`, `REVIEW`, `EXTERNAL`, `OTHER`. Six values, chosen because they're the ones that imply *different actions*. Resist adding more.
- Actions: create, acknowledge, comment, reassign (comment required), resolve (resolution note required), cancel.
- Derived on read: `days_blocked` = now − `created_at` for open blockers, `resolved_at` − `created_at` for closed. Computed, never stored.
- A work item may have multiple open blockers.

### FR-5 — Blocker Events
- Append-only. Types: `CREATED`, `ACKNOWLEDGED`, `COMMENTED`, `REASSIGNED`, `RESOLVED`, `CANCELLED`.
- Each row: `blocker_id`, `actor_user_id`, `type`, `payload` (jsonb), `created_at`.
- Never updated or deleted. Rendered as the blocker's timeline.
- Writing the event and mutating the blocker happen in one transaction.

### FR-6 — The Three Views
1. **Blocking Me** *(default landing page)* — open + acknowledged blockers assigned to me directly, or to a team I'm in. Sorted by `days_blocked` desc. Unacknowledged items visually distinct.
2. **I'm Waiting On** — blockers I raised, still open. Shows whether each has been acknowledged, and by whom.
3. **Team Blockers** — all open blockers in the org, filterable by team, category, and assignee; sortable by age or `needed_by`. This is Arjun's standup screen.

Each view is a filtered query over one table. No new concepts, no saved views, no bookmarking.

### FR-7 — Non-functional
- REST/JSON API, versioned under `/v1`.
- p95 API latency < 300ms on a seeded dataset of ~50k blockers.
- Whole stack runs via `docker compose up`: API, Postgres, and later Redis.
- Structured JSON logging with a request ID; every log line carries `org_id` and `user_id`.
- Migrations are versioned and forward-only.
- Integration tests over a real Postgres for the tenancy guard, the RBAC guard, and the blocker state machine. Those three are where correctness bugs would actually hurt.

## 11. User Flows

**Flow A — Raise a blocker (target: <30s)**
Work item → *Flag as blocked* → modal: reason (free text) · category (six chips) · who you need something from (single searchable picker mixing people, teams, and "external…") · optional needed-by → Submit → blocker appears in the raiser's *I'm Waiting On* and the assignee's *Blocking Me*.

The single combined picker matters. Making the user first choose "person or team?" and then search adds a decision and a click to the most important interaction in the product.

**Flow B — Clear your queue (Meera)**
Log in → *Blocking Me*, oldest first → open a blocker → read reason + linked work item + timeline → *Acknowledge* (one click, no form) → do the work → *Resolve* with a note. Or *Reassign* with a comment if it belongs to someone else.

**Flow C — Standup (Arjun)**
*Team Blockers* → filter to his team → sorted by age → the top three are the agenda. Unacknowledged badge tells him where to push hardest.

**Flow D — Onboarding a new org**
Register → create org (name) → create first team → invite 3–5 teammates by email → create a work item → flag it blocked. The last two steps should be nudged in the empty state; an org with zero blockers has learned nothing about the product.

**Flow E — Reassignment**
Meera opens a blocker that's really the data team's → *Reassign* → picker + required comment ("this is Kafka topic ownership, → Data") → event logged, assignee changes, `acknowledged_at` resets to null. It appears in the new assignee's queue with its **original** `created_at`, so reassignment can't launder away age. That detail is the difference between an accountability tool and a hot-potato tool.

## 12. Data Model (high level)

Nine tables. Every domain table carries `org_id`.

| Table | Key fields | Notes |
|---|---|---|
| `organizations` | id, name, slug | Tenant root |
| `users` | id, email (unique), password_hash, name | Global, org-agnostic |
| `org_memberships` | org_id, user_id, role | Unique (org_id, user_id) |
| `teams` | id, org_id, name | Flat |
| `team_memberships` | team_id, user_id | Unique (team_id, user_id) |
| `work_items` | id, org_id, title, description, owner_user_id?, team_id?, status, external_url? | Thin by design |
| `blockers` | id, org_id, work_item_id, raised_by_user_id, reason, category, assignee_user_id?, assignee_team_id?, external_party?, needed_by?, status, created_at, acknowledged_at?, resolved_at?, resolution_note? | The product |
| `blocker_events` | id, org_id, blocker_id, actor_user_id, type, payload jsonb, created_at | Append-only |
| `invites` | id, org_id, email, role, token_hash, expires_at, accepted_at? | Single-use |

**Constraints worth writing down:**
- `blockers`: `CHECK` that exactly one of `assignee_user_id`, `assignee_team_id`, `external_party` is non-null.
- `blockers`: `CHECK` that `status = 'RESOLVED'` implies `resolved_at IS NOT NULL AND resolution_note IS NOT NULL`.
- Partial index on `blockers (org_id, assignee_user_id) WHERE status IN ('OPEN','ACKNOWLEDGED')` — the *Blocking Me* query is the hottest path in the app.
- Composite index on `blockers (org_id, status, created_at)` for the team view.
- Every FK is composite with `org_id` where practical, so a cross-tenant reference is impossible at the database level rather than merely unlikely.

**Deliberately absent:** labels, custom fields, attachments, watchers, saved filters, soft-delete columns, `is_blocked` flag.

## 13. Success Metrics

**Activation (does anyone start?)**
- % of new orgs that create ≥1 blocker within 7 days. *Target: 60%.*
- % of new orgs that invite ≥2 members. *Target: 70%.*

**Core loop health (does the loop close?)**
- % of blockers acknowledged within 48h. *Target: 70%.* This is the headline metric — it measures whether the assignee side of the product works at all.
- Median time to acknowledge. *Target: <24h.*
- Median time to resolve. *Directional; watch the trend, not the number.*
- % of blockers resolved (vs. abandoned/stale >30 days). *Target: >80%.*

**Engagement**
- Blockers created per active user per week. *Target: ≥1.* Below that, Loopin is a tool people remember only during a crisis, which is not a business.
- Weekly return rate for users with ≥1 assigned blocker.

**Counter-metrics (are we lying to ourselves?)**
- % of blockers resolved with **zero** events between creation and resolution. High means people are ticking a box, not running a loop.
- % of blockers with an assignee who never logs in. Means the wrong half of the team is onboarded.
- Ratio of blockers to work items. If it approaches 1:1, "blocked" has lost meaning and users are logging tasks.

## 14. Risks

| Risk | Severity | Mitigation |
|---|---|---|
| **Yet another place to update.** Loopin lives beside Jira; dual entry kills adoption. | High | Ruthless thinness of work items; `external_url` instead of re-entry; sub-30s blocker creation as a hard product constraint, measured. |
| **No notifications means the loop never closes.** | High | *Blocking Me* as landing page; the single assignment email in §9 as the recommended exception; digest is v1.1 priority #1. |
| **Half-onboarded org.** If the blocking team isn't in Loopin, blockers go into a void. | High | Empty-state nudge to invite; team-level assignment so you can route without knowing names; per-org "% assignees active" metric to spot it. |
| **Blockers become a passive-aggressive weapon** — logging blockers to build a case against a colleague. | Medium | Required reason and resolution note keep it factual; reassignment preserves original age so nobody's punished for a mis-route; ADMIN-visible timeline makes bad-faith use obvious. Watch for it in early users. |
| **Solo-dev scope creep**, especially toward the fun parts (AI, events, Redis). | Medium | This document's §4 and §9. Nothing ships that isn't in §8 until §8 is fully done and deployed. |
| **Blocker taxonomy drifts** as users ask for more categories. | Low | Six categories, chosen because they imply different actions. Add a seventh only when two existing ones demonstrably get the same treatment. |
| **Multi-tenancy leak.** The one bug that ends the product. | High | Scoped-query helper as the only data path, composite FKs, a test that asserts no repository method skips scoping, RLS as a later second layer. |

## 15. Future Versions

**v1.1 — Close the loop (highest ROI after MVP)**
Assignment email · daily/weekly digest of what's blocking you · notification preferences · stale-blocker nudge at 7 days · password reset if not already done.

**v1.2 — Meet users where they are**
Slack app: raise a blocker via slash command, acknowledge from a message action, morning DM of your queue. Slack is where the escalation currently happens, so this is the single biggest adoption unlock — and the right reward for having modelled the domain properly first.

**v1.3 — Integrations**
Jira and Linear two-way link (import work items, push blocked state back) · GitHub PR-as-blocker for review waits · public REST API + webhooks.

**v2.0 — Insight**
Time-blocked by team, category, and quarter · blocker aging cohorts · which team is most-blocked-on and most-blocking · delivery-risk view · CSV/Sheets export. Note: this is where the *retention* case lives for leads, but it needs 3–6 months of real data to be anything but noise. Building it earlier means shipping empty charts.

**v2.1 — Scale & platform work**
Redis for caching hot queues and rate limiting · outbox pattern + background workers for emails and integration sync · full event-sourced blocker history · Postgres RLS · read replicas.

**v2.2 — Enterprise**
SSO/SAML, SCIM provisioning, custom roles and granular permissions, audit log export, data residency, SLAs and escalation policies, automation rules.

**v3.0 — AI**
Only once there's a corpus worth learning from: suggest the likely owner from historical routing patterns · detect duplicate/related blockers · summarise a long blocker timeline for a lead · predict which open blockers will breach their needed-by date · draft the escalation message. Each of these is a thin layer over data the MVP schema already produces — which is the point of getting the model right now.

---

## Appendix A — Suggested build order

Sequenced so that something is demoable early and the risky parts land while you still have appetite.

1. **Foundation** — Docker Compose, NestJS skeleton, Postgres, migrations, Kysely setup, structured logging, health check.
2. **Auth** — register, login, refresh, hashing, guards. Tests.
3. **Tenancy & RBAC** — orgs, memberships, roles, the scoped-query helper, the test that enforces it. *Do not move on until this is airtight.*
4. **Teams & invites.**
5. **Work items** — thin CRUD.
6. **Blockers + events** — the state machine, transactional writes, the constraints. The heart of the product.
7. **The three views** — queries, indexes, verify against seeded data.
8. **Thin UI** — enough to use it for real. Server-rendered or a minimal SPA; do not spend three weeks here.
9. **Deploy** and use it yourself for two weeks on your own real work.
10. **Then, and only then:** the assignment email, Redis, the outbox pattern.

## Appendix B — How the MVP maps to your learning goals

| Goal | Where it shows up |
|---|---|
| System design | Tenant boundary, read paths for the three views, index strategy |
| Backend architecture | NestJS modules per domain, service/repository split, transactional boundaries |
| PostgreSQL & SQL | Constraints, partial and composite indexes, derived vs. stored state, query tuning at 50k rows |
| Kysely | Typed query building, the scoped-query abstraction |
| Auth & authz | Password hashing, refresh-token rotation, capability-map guards |
| Multi-tenancy | Shared-schema `org_id` discipline; RLS in v2.1 |
| RBAC | Two roles designed for a third |
| APIs | Versioned REST, DTO validation, consistent error shape, pagination |
| Event-driven architecture | `blocker_events` as the seam; real outbox + workers in v2.1 |
| Docker | Full local stack from one command |
| Redis / AI | v2.1 / v3.0 — earned, not bolted on |

The discipline worth keeping: the MVP is small enough that you'll actually finish it, and modelled well enough that Slack, integrations, analytics, and AI all become additions rather than rewrites. That's the thing that will make this look like senior work.
