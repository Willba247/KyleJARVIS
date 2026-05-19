# Virtual JARVIS — Anaesthetics Dashboard: Implementation Plan

> **Status**: Awaiting master approval agent re-review (v5 — 4 further issues addressed).
> **Rule**: No file outside this document is created or modified until the approval agent clears each phase.

---

## Phase 0 — Foundation

**Goal**: Scaffold the project, wire up Supabase auth, establish the design system, and render a working shell layout. Nothing feature-specific. Everything else builds on this.

### Tasks

#### 0.1 — Project Scaffold

- `npx create-next-app@14` with TypeScript, Tailwind, App Router, `src/` directory
- Install all dependencies in one pass:
  - `@supabase/supabase-js @supabase/ssr`
  - `@anthropic-ai/sdk`
  - `framer-motion`
  - `@tanstack/react-query`
  - `zustand`
  - `react-hook-form zod @hookform/resolvers`
  - `@tiptap/react @tiptap/starter-kit @tiptap/extension-placeholder`
  - `lucide-react`
  - `date-fns` _(required by CountdownTimer in Phase 2)_
  - `next-themes`
  - `geist`
- Configure `tsconfig.json`: strict mode, path aliases (`@/*` → `src/*`)
- Configure `tailwind.config.ts`: extend theme with design tokens as CSS vars

#### 0.2 — Environment

- Create `.env.local` template (committed as `.env.example`, actual secrets gitignored)
- Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `NEXT_PUBLIC_APP_URL`

#### 0.3 — Design Tokens & Global Styles

`src/app/globals.css` must include **both**:

1. All `--color-*` CSS custom properties from CLAUDE.md
2. The shimmer keyframe animation (required by Skeleton component in all later phases):

```css
@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}
```

The Skeleton component uses this keyframe for animated loading states. Without it every skeleton is a static block.

`src/lib/animation.ts`: `ease`, `fadeUp`, `scaleIn`, `staggerContainer` exports

#### 0.4 — Supabase Client Helpers

- `src/lib/supabase/client.ts` — browser client (singleton)
- `src/lib/supabase/server.ts` — server client (using `@supabase/ssr` cookies)
- `src/lib/supabase/types.ts` — placeholder (regenerated after migrations)

#### 0.5 — Database: Full Schema (8 migrations — exact structure)

> **Critical**: RLS is defined **inline** within each table's migration, not as separate passes. Migrations must be applied in the exact order below. Do not combine or reorder them.

| #   | Migration name           | Contents                                                                                    |
| --- | ------------------------ | ------------------------------------------------------------------------------------------- |
| 001 | `create_goals`           | `goals` table + inline RLS enable + policies                                                |
| 002 | `create_milestones`      | `milestones` table (FK → goals) + inline RLS                                                |
| 003 | `create_goal_resources`  | `goal_resources` table (FK → goals) + inline RLS                                            |
| 004 | `create_deadlines`       | `deadlines` table + inline RLS                                                              |
| 005 | `create_diary_entries`   | `diary_entries` table + inline RLS + `UNIQUE(user_id, date)` constraint (one entry per day) |
| 006 | `create_recommendations` | `recommendations` table + inline RLS                                                        |
| 007 | `create_calendar_events` | `calendar_events` table + inline RLS                                                        |
| 008 | `set_updated_at_trigger` | `set_updated_at()` trigger function applied to all tables that have an `updated_at` column  |

> Migration 008 is the `set_updated_at` trigger — **not** an indexes migration. Apply all indexes within their respective table migrations.

After all migrations: `npx supabase gen types typescript --project-id YOUR_ID > src/lib/supabase/types.ts`

#### 0.6 — Auth

**Manual prerequisite (cannot be automated):**

- In the Supabase dashboard → Authentication → Providers → Email: enable **Magic Links** (disable password sign-in if desired for a single-user setup)

**Code tasks:**

- `src/app/(auth)/login/page.tsx` — Supabase email magic-link login form
- `src/middleware.ts` — protect all `/(dashboard)/**` routes, redirect unauthenticated users to `/login`

**Validation test (must pass before Phase 0 is complete):**

1. Run `npm run dev`
2. Navigate to `http://localhost:3000` — confirm redirect to `/login`
3. Enter email → click Send Magic Link
4. Open email → click link
5. Confirm redirect to dashboard shell with no errors
6. Confirm `/login` redirects to `/` when already authenticated

Phase 0 has no verifiable deliverable unless this test passes end-to-end.

#### 0.7 — Base UI Components

Create in `src/components/ui/`:

- `Button.tsx` — variants: `primary`, `ghost`, `danger`; sizes: `sm`, `md`, `lg`
- `Card.tsx` — standard surface card with hover border transition
- `Input.tsx` — with focus ring using `--color-border-focus`
- `Textarea.tsx`
- `Badge.tsx` — small pill, colour via variant prop
- `Modal.tsx` — Framer Motion `AnimatePresence` + `scaleIn` + focus trap
- `Skeleton.tsx` — animated shimmer using the keyframe from 0.3; accepts `className` for sizing
- `EmptyState.tsx` — icon + heading + description + optional CTA button

#### 0.8 — Shell Layout

- `src/app/(dashboard)/layout.tsx` — wraps all dashboard pages
- `src/components/layout/Sidebar.tsx` — nav links: Dashboard, Goals, Deadlines, Diary, Recommendations, Calendar
- `src/components/layout/TopBar.tsx` — page title + user avatar/logout
- `src/components/layout/PageHeader.tsx` — reusable heading block with title + optional action slot
- `src/components/layout/PageTransition.tsx` — Framer Motion `fadeUp` wrapper for page content
- `src/stores/ui.store.ts` — Zustand store: `sidebarOpen`, `toggleSidebar`
- `src/app/(dashboard)/page.tsx` — dashboard home. Render immediately:
  - **Greeting widget** (first element on the page): time-aware greeting — "Good morning / afternoon / evening, [first name]". First name fetched from `auth.user.user_metadata` or `auth.user.email` as fallback. No avatar. Logic: 5am–12pm = morning, 12pm–5pm = afternoon, 5pm–5am = evening.
  - Remaining widget slots stubbed as `{/* [phase N] widget slot */}` until filled in later phases

#### 0.9 — Query & Utils

- `src/app/providers.tsx` — `QueryClientProvider` + Supabase session listener
- `src/lib/utils.ts` — `cn()` classname helper, `formatDate()`, `pluralise()`
- `CHANGELOG.md` — initial entry

### Deliverables

- Running dev server with auth gate and shell layout
- Dashboard home shows time-aware greeting with user's first name
- All DB tables live in Supabase with RLS (applied inline per migration)
- Magic-link flow tested end-to-end (see 0.6 validation test)
- TypeScript compiles with zero errors

---

## Phase 1 — Goals

**Goal**: Full CRUD for goals, milestones, and resource library.

### Tasks

#### 1.1 — Types

- `src/types/index.ts`: `Goal`, `Milestone`, `GoalResource`, `GoalStatus`, `GoalTimeframe` TypeScript types

#### 1.2 — Data Hooks

- `src/hooks/useGoals.ts` — TanStack Query hooks:
  - `useGoals()` — list all goals for current user
  - `useGoal(id)` — single goal with milestones + resources
  - `useCreateGoal()`, `useUpdateGoal()`, `useDeleteGoal()` — mutations with optimistic updates
  - `useCreateMilestone()`, `useToggleMilestone()`, `useDeleteMilestone()`
  - `useCreateResource()`, `useDeleteResource()`

#### 1.3 — Goal Components

- `src/components/goals/GoalCard.tsx`:
  - Renders: title, status badge, milestone progress bar, **target date (conditional — only shown if set)**, right-arrow icon (`ChevronRight`) to navigate to the detail page
  - `whileHover={{ scale: 1.005 }}`
  - **Completed goals**: rendered with `opacity-40` and sorted to the bottom of their timeframe section (do not interleave completed goals with active ones)
- `src/components/goals/GoalForm.tsx` — React Hook Form + Zod: title, description, timeframe (short/medium/long), status, target date
- `src/components/goals/MilestoneList.tsx` — checklist with add/delete, animated reorder via Framer Motion `layout` prop
  - **Empty state**: icon + "No milestones yet" + description + "Add Milestone" CTA
- `src/components/goals/ResourceList.tsx`:
  - Renders a list of resource cards. Each card displays:
    - **Title**: rendered as an external link (`target="_blank"`) if a URL is provided, otherwise plain text
    - **Type badge**: pill using the resource type value (options: `course`, `paper`, `contact`, `tool`, `other`)
    - **Notes**: displayed below the title, truncated to 2 lines with a click-to-expand toggle
  - **No edit after creation** — there is no edit action; users delete and re-add. Do not render an edit button.
  - **Delete**: trash icon appears on card hover; clicking shows a **confirmation popover** (not a full modal) inline with the card
  - **Add form fields**: title (text, required), URL (text, optional), type (select — options: Course, Paper, Contact, Tool, Other — maps to DB values `course`, `paper`, `contact`, `tool`, `other`), notes (textarea, optional)
  - **Empty state**: icon + "No resources yet" + description + "Add Resource" CTA

#### 1.4 — Pages

- `src/app/(dashboard)/goals/page.tsx`:
  - Goal list **grouped by timeframe** (Short-term / Medium-term / Long-term)
  - Each section header displays the goal count: e.g. `"Short-term (3)"` — count reflects active goals in that group only
  - Within each group: active goals first, completed goals last at reduced opacity
  - Goal list mounts with `staggerContainer` + `fadeUp` stagger animation using `staggerChildren: 0.05`
  - Skeleton loader; **empty state** (icon + "No goals yet" + "Start by adding your first goal" + "New Goal" CTA); "New Goal" button opening modal
- `src/app/(dashboard)/goals/[id]/page.tsx`:
  - Header with goal title, edit/delete actions
  - **Description block**: full goal description text rendered below the header and above the tabs (not inside a tab)
  - **Two tabs**: `Milestones` and `Resources` — use a tab-switching UI pattern (not stacked sections)
  - Milestones tab: `MilestoneList` with its empty state
  - Resources tab: `ResourceList` with its empty state
  - If a deadline is linked to this goal (added in Phase 2), display a small **"Upcoming deadline" callout above the tabs** (not inside a tab). This callout is wired in Phase 2 — stub the slot in Phase 1 as `{/* deadline callout slot */}`

#### 1.5 — Dashboard Widget

- Add goals summary widget to `src/app/(dashboard)/page.tsx`: count by status, 3 most recent goals

### Deliverables

- Create, view, edit, delete goals
- Completed goals muted and bottom-sorted within their group
- Stagger animation on goal list mount
- Add/check-off/delete milestones (with empty state)
- Add/delete resources (with empty state)
- Dashboard shows goal summary

---

## Phase 2 — Deadlines

**Goal**: Deadline tracker with live countdowns, category filtering, and goal linkage. UI is a **sortable table**, not cards.

### Tasks

#### 2.1 — Types

- `src/types/index.ts`: `Deadline`, `DeadlineStatus`, `DeadlineCategory` types
- `DeadlineCategory` enum: `exam | hospital_application | research | course | other`

#### 2.2 — Data Hooks

- `src/hooks/useDeadlines.ts`:
  - `useDeadlines()`, `useDeadline(id)`
  - `useCreateDeadline()`, `useUpdateDeadline()`, `useDeleteDeadline()`

#### 2.3 — Deadline Components

**`src/components/deadlines/CountdownTimer.tsx`**

Colour thresholds (based on days remaining):

- `> 30 days` → `--color-success` (green)
- `7–30 days` → `--color-warning` (amber)
- `< 7 days` → `--color-danger` (red)
- `0 days` → display `"Today"` in red
- `-1 days` → display `"Yesterday"` in muted red
- `< -1 days` → display `"X days ago"` greyed out

**`src/components/deadlines/DeadlineForm.tsx`**

Implemented with **React Hook Form + Zod** (matching GoalForm). Zod schema must enforce:

- `title`: string, required, non-empty
- `date`: string (ISO date), required
- `category`: enum of `('exam', 'hospital_application', 'research', 'course', 'other')`, required

Fields (matching the `deadlines` DB schema exactly — columns: `id`, `user_id`, `title`, `date`, `category`, `status`, `notes`, `linked_goal_id`, `created_at`, `updated_at`):

- Title (text, required)
- Category (select, required): Exam, Hospital Application, Research, Course, Other
- Date (date picker, required — **date only**, no time component)
- Linked Goal (**searchable combobox** of active goals, optional — not a plain `<select>`; filter goal options as the user types)
- Notes (textarea, optional)

> **No priority field** — the `deadlines` table has no `priority` column. Do not add one to the form or to migration 004.

#### 2.4 — Page: Sortable Table Layout

`src/app/(dashboard)/deadlines/page.tsx`:

The deadlines page renders a **sortable table**, not a card grid. Columns:

| Column         | Notes                                   |
| -------------- | --------------------------------------- |
| Title          | Text                                    |
| Category       | Icon + label (see category icons below) |
| Date           | Formatted with `date-fns`               |
| Days Remaining | `CountdownTimer` component              |
| Status         | Inline toggle (see below)               |
| Linked Goal    | Goal name, or em-dash if none           |

**Status column — inline toggle (not a badge):**

The DB `status` enum is `('upcoming', 'submitted', 'completed', 'missed')`. Clicking the status cell cycles through states without opening a modal:

- `upcoming` → `submitted` → `completed` (forward cycle on click)
- A separate "Mark as missed" action (e.g. right-click context or overflow menu on the row)

Display logic for the status cell:

- `upcoming` + `date >= today` → green `"Upcoming"` badge
- `upcoming` + `date < today` → red `"Overdue"` badge (**computed display only** — "overdue" is not a DB value; the row's stored status remains `'upcoming'` until the user cycles it)
- `submitted` → amber `"Submitted"` badge
- `completed` → muted `"Completed"` badge
- `missed` → red/muted `"Missed"` badge

**Category icons** (Lucide React):

- Exam → `GraduationCap`
- Hospital Application → `Building2`
- Research → `FlaskConical`
- Course → `BookOpen`
- Other → `Calendar`

**Filter bar** above the table (not inline with the table header):

- Pill/tab filters: `All` | `Exam` | `Hospital Application` | `Research` | `Course` | `Other`
- Active filter highlighted with accent colour; inactive pills are ghost style
- Filtering is client-side (no refetch)

Table is sortable by clicking column headers (client-side sort). Default sort: Date ascending.

Row actions: Edit (opens `DeadlineForm` in modal) and Delete (confirm dialog). Status is updated inline — no modal needed for status changes.

Skeleton: table skeleton with 5 placeholder rows. Empty state: icon + "No deadlines" + "Add your first deadline" + CTA.

#### 2.5 — Goal Detail Page: Upcoming Deadline Callout

Update `src/app/(dashboard)/goals/[id]/page.tsx` (built in Phase 1):

- Query deadlines linked to this goal (`linked_goal_id = goal.id`, status not `'completed'` or `'missed'`, soonest first)
- If any exist: render a small **"Upcoming deadline" callout** above the Milestones/Resources tabs. Show: deadline title, formatted date, `CountdownTimer`
- If none: render nothing (remove the Phase 1 stub comment)
- This is a targeted update to an existing page — do not rebuild the whole page

#### 2.6 — Dashboard Widget

- "Next 3 deadlines" widget on `src/app/(dashboard)/page.tsx` — shows title, category icon, countdown

### Deliverables

- Full deadline CRUD (no priority field)
- Sortable table with category column, category filter bar, category icons
- Inline status toggle cycling upcoming → submitted → completed; "missed" via overflow action
- Status display: computed "Overdue" badge when status=upcoming + date<today (not a DB value)
- All four DB status values displayed correctly: upcoming, submitted, completed, missed
- Live countdown with correct thresholds (>30 green, 7-30 amber, <7 red, "Today", "Yesterday")
- Date field is date-only (no time)
- Deadlines linkable to goals
- Goal detail page updated with "Upcoming deadline" callout above tabs
- Dashboard shows next 3 deadlines

---

## Phase 3 — Diary

**Goal**: Rich-text daily diary with mood tracking, tagging, and auto-draft. UI is a **split-pane layout**, not modals.

### Tasks

#### 3.1 — Types

- `src/types/index.ts`: `DiaryEntry`, `MoodLevel` (1–5 numeric), `DiaryTag` types

#### 3.2 — Data Hooks

- `src/hooks/useDiary.ts`:
  - `useDiaryEntries()` — paginated, newest first
  - `useDiaryEntry(id)`
  - `useCreateDiaryEntry()` — **must check for an existing entry for today before inserting**; if one exists, surface an error or navigate to the existing entry instead of creating a duplicate
  - `useUpdateDiaryEntry()`, `useDeleteDiaryEntry()`

> **One entry per day constraint**: migration 005 (`create_diary_entries`) must include `UNIQUE(user_id, date)`. This is the DB-level enforcement. The application hook is the application-layer guard. Both are required.

#### 3.3 — Diary Components

**`src/components/diary/MoodPicker.tsx`**

- 5-step icon/emoji selector: 1 = exhausted → 5 = excellent
- Animated selection (scale + colour transition)

**`src/components/diary/TagInput.tsx`**

- Freeform tag input with keyboard-driven interaction (Enter to add, Backspace to remove last)
- Autocomplete from existing user tags
- **Default seed suggestions** shown on fresh account (no prior tags): `procedural`, `academic`, `personal`, `rotation`, `research`

**`src/components/diary/DiaryEditor.tsx`**

TipTap editor with:

- Placeholder text
- Toolbar buttons (in this order): **Bold**, **Italic**, **Bullet list**, **Numbered list**, **Heading 2**
- **DB auto-save**: debounced 2 seconds after last keystroke — saves to Supabase
- **localStorage auto-draft**: separate from DB save — writes draft to `localStorage` every 30 seconds to protect against accidental navigation/refresh. On mount, if a draft exists for the current entry (keyed by entry ID or "new"), offer to restore it.
- On explicit Save button click:
  1. Save to DB immediately
  2. Clear localStorage draft for this entry
  3. **Fire-and-forget** `POST /api/recommendations/generate` — do not await, do not block the UI, do not show a loading state for it

**`src/components/diary/DiaryEntryCard.tsx`**

- Date, mood icon, tag pills, text preview (**first 60 characters of plain text** — strip TipTap HTML/JSON before truncating), highlights when selected in the list pane

#### 3.4 — Page: Split-Pane Layout

`src/app/(dashboard)/diary/page.tsx`:

**Layout**: fixed split pane — no modals.

- **Left pane**: `280px` fixed width, scrollable list of `DiaryEntryCard` components, newest first, with a "New Entry" button at the top
- **Right pane**: fills remaining space — renders `DiaryEditor` + `MoodPicker` + `TagInput` + Save button for the selected/new entry
- Clicking an entry card in the left pane loads it into the right editor pane
- Clicking "New Entry" clears the editor and starts a blank entry
- On mobile (`< md`): collapse to single-pane with back navigation

Skeleton: left pane shows 5 skeleton cards; right pane shows a skeleton editor block.
Empty state (no entries, nothing selected): right pane shows icon + "Select an entry or start a new one."

#### 3.5 — Dashboard Widget

- "Last diary entry" widget: mood icon + text preview + date
- **"Write today's entry →" button**: a subtle styled link (ghost style, not a full button) that navigates to `/diary`. Displayed below the last-entry widget. Requires no data fetch — it is a static navigation element. If a diary entry for today already exists, the link text changes to "Continue today's entry →".

### Deliverables

- Split-pane diary UI (not modal-based)
- TipTap editor with Bold, Italic, Bullet list, **Numbered list**, Heading 2
- One-entry-per-day enforced at DB level (`UNIQUE(user_id, date)` in migration 005) and application level
- DB auto-save (2s debounce)
- localStorage auto-draft every 30s with restore-on-mount offer
- Entry preview shows first 60 characters of plain text (not line-clamped)
- Default tag seeds: procedural, academic, personal, rotation, research
- Save triggers fire-and-forget recommendation generation
- Dashboard shows latest entry

---

## Phase 4 — AI Recommendations

**Goal**: Claude-powered recommendation engine that synthesises diary + goals + deadlines + prior feedback.

### Tasks

#### 4.1 — Types

- `src/types/index.ts`: `Recommendation`, `RecommendationFeedback` types

#### 4.2 — Data Hooks

- `src/hooks/useRecommendations.ts`:
  - `useRecommendations()` — list, newest first
  - `useGenerateRecommendation()` — mutation that hits API route
  - `useSubmitFeedback()` — mutation to record feedback; values are `'positive'`, `'negative'`, or `'dismissed'` (matching the DB enum — not "helpful/not-helpful")

#### 4.3 — Anthropic Helper

`src/lib/anthropic.ts`:

- Anthropic SDK client singleton
- `buildRecommendationPrompt(context)` assembles the context object below into a structured user message
- Context object shape:
  ```ts
  {
    diaryEntries:    last 14 diary entries (not 7)
    activeGoals:     all goals with status !== 'completed'
    upcomingDeadlines: deadlines due within 60 days
    priorFeedback:   last 5 rated recommendations { content, feedback: 'positive' | 'negative' | 'dismissed' }
  }
  ```

#### 4.4 — System Prompt

> **Agent instruction**: Before writing any code in Phase 4, retrieve the exact system prompt text from the Notion "Feature Spec → AI Recommendations" page. Use it verbatim. Do **not** write a substitute prompt from scratch, and do **not** use the summary characteristics below as a replacement — they are context only.

Summary characteristics (for reference — the Notion page is authoritative):

- **Persona**: personal career advisor for an Australian anaesthetics-track medical student
- **Tone**: specific and evidence-based, not generic ("your rotation notes mention airways three times this week" not "consider doing research")
- **Prior feedback rule**: never repeat recommendations rated `'negative'` or `'dismissed'`; build on `'positive'`-rated ones
- **Output format**: defined in the Notion spec — do not infer or substitute a format here

#### 4.5 — API Route

`src/app/api/recommendations/generate/route.ts`:

- Auth-gate: verify Supabase session (reject unauthenticated requests)
- Fetch context: last **14** diary entries, all active goals, upcoming deadlines, **last 5 rated recommendations** (for prior feedback)
- Call `buildRecommendationPrompt()` → Anthropic `messages.create()` with the system prompt from 4.4
- Stream the response for perceived performance (`streamText` or SDK streaming)
- On completion: parse and save full recommendation text to `recommendations` table
- Return streamed JSON or completion JSON

#### 4.6 — Recommendation Components

- `src/components/recommendations/RecommendationCard.tsx`:
  - Renders recommendation content as **Markdown** — use `react-markdown` (add to dependencies in Phase 4) to parse and render the AI output. Do not render raw text with literal asterisks/hashes.
  - Shows generation timestamp
  - Renders `FeedbackButtons`
- `src/components/recommendations/FeedbackButtons.tsx` — three actions: thumbs up (`'positive'`), thumbs down (`'negative'`), dismiss (`'dismissed'`); persists to DB via `useSubmitFeedback()` using DB enum values; disables all three buttons after any selection

#### 4.7 — Page

- `src/app/(dashboard)/recommendations/page.tsx`:
  - Feed of past recommendations wrapped in `AnimatePresence`; each card uses `fadeUp` variant
  - **Dismissed cards**: when a card is rated `'dismissed'`, it **collapses and exits** the feed immediately using the `AnimatePresence` exit animation — it does not remain visible in the list. Filter dismissed items from the rendered list client-side after feedback is submitted.
  - "Generate New" button with loading state; rate-limit: disable for 1h after last generation (client-side); skeleton; empty state

#### 4.8 — Dashboard Widget

- Latest recommendation preview on `src/app/(dashboard)/page.tsx`

### Deliverables

- AI recommendations generated from 14 diary entries + goals + deadlines + 5 prior feedback items
- Prior feedback uses correct DB enum: `'positive'`, `'negative'`, `'dismissed'` (not helpful/not-helpful)
- `RecommendationFeedback` TypeScript type matches DB enum exactly
- System prompt sourced verbatim from Notion Feature Spec — not inferred from plan
- Recommendation content rendered as Markdown (via `react-markdown`)
- Dismissed cards collapse with exit animation and are removed from the visible feed
- Feedback captured per recommendation (three states: positive, negative, dismissed)

---

## Phase 5 — Calendar

**Goal**: Google Calendar OAuth integration, read-only event sync, calendar page.

### Tasks

#### 5.0 — Manual Prerequisite (agent must pause here)

Before writing any code, the following Google Cloud steps must be completed manually:

1. Create (or select) a Google Cloud project
2. Enable the **Google Calendar API**
3. Create **OAuth 2.0 credentials** (Web Application type)
4. Add authorised redirect URI: `http://localhost:3000/api/auth/google/callback`
5. Copy `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` into `.env.local`

**Agent instruction**: Check for the presence of `GOOGLE_CLIENT_ID` in the environment before proceeding. If absent, stop and request credentials from the user.

#### 5.1 — Types

- `src/types/index.ts`: `CalendarEvent` type

#### 5.2 — Google OAuth Routes

- `src/app/api/auth/google/route.ts` — redirect to Google OAuth consent screen (scope: `https://www.googleapis.com/auth/calendar.readonly`)
- `src/app/api/auth/google/callback/route.ts` — exchange authorisation code for access + refresh tokens; store **in Supabase user metadata** (`auth.users.raw_user_meta_data`); redirect to `/calendar`

> **Token storage decision**: tokens are stored in Supabase user metadata — not in a separate table column. The `calendar_events` table stores synced event data only. The callback route, sync route, and token refresh logic must all read/write from `raw_user_meta_data`.

#### 5.3 — Calendar Sync

- `src/lib/google-calendar.ts`:
  - `getAuthClient(userId)` — reads tokens from user metadata, constructs OAuth2 client, handles token refresh and writes updated token back to metadata
  - `listUpcomingEvents(auth, days: number)` — calls Calendar API v3 events.list
- `src/app/api/calendar/sync/route.ts` — auth-gated; fetch next 30 days; upsert into `calendar_events`; return `{ synced: number }`

#### 5.4 — Data Hooks

- `src/hooks/useCalendar.ts`:
  - `useCalendarEvents(dateRange)` — query from local `calendar_events` table
  - `useSyncCalendar()` — mutation calling sync route
  - `useIsCalendarConnected()` — checks user metadata for presence of Google tokens

#### 5.5 — Calendar Components

- `src/components/calendar/EventCard.tsx` — title, time (formatted with `date-fns`), location, colour dot from calendar colour
- `src/components/calendar/CalendarWidget.tsx` — 7-day strip view

#### 5.6 — Page

- `src/app/(dashboard)/calendar/page.tsx`:
  - If Google Calendar not connected: full-page empty state with "Connect Google Calendar" CTA
  - If connected: month grid or agenda list toggle; "Sync Now" button; last synced timestamp; skeleton; empty state (no events)

#### 5.7 — Dashboard Widget

- **Dashboard calendar widget** — a lightweight today-scoped component (distinct from `CalendarWidget`):
  - Widget header or footer includes a **"View all →" link** navigating to `/calendar`
  - Shows up to **3 upcoming events for today only**
  - If no events today: display `"Clear day"` in muted text
  - Do **not** use the full `CalendarWidget` (7-day strip) here — that component is for the `/calendar` page only
  - If Google Calendar not connected: show a compact "Connect Calendar" CTA

### Deliverables

- Google OAuth connect (tokens stored in user metadata)
- Token refresh handled transparently
- Events synced to Supabase `calendar_events`
- Calendar page with connect prompt, month/agenda view, sync button
- Dashboard widget shows up to 3 events for today; "Clear day" if none

---

## Phase 6 — Polish

**Goal**: Production-ready: animations, skeletons, empty states, mobile layout, performance, Vercel deploy.

### Tasks

#### 6.1 — Skeleton Audit

- Walk every data-fetching component; confirm skeleton loader uses animated shimmer (not static block)
- Add any missing skeletons

#### 6.2 — Empty State Audit

- Walk every list/feed; confirm empty state has icon + heading + description + CTA where applicable
- Add any missing empty states

#### 6.3 — Animation Audit

- Confirm all mount/unmount elements use `AnimatePresence` + `exit` variants
- Confirm all lists use `layout` prop
- Add `prefers-reduced-motion` media query check — all animations must respect it (use `useReducedMotion()` from Framer Motion)

#### 6.4 — Mobile Responsiveness

- Sidebar collapses to bottom nav or hamburger on `< md`
- Deadline table scrolls horizontally on mobile; cards/grids reflow to single column
- Diary split-pane collapses to single-pane with back navigation on `< md`
- TipTap editor toolbar usable on touch

#### 6.5 — Error Handling & Edge Cases

- API route errors return structured `{ error: string }` JSON with appropriate HTTP status codes
- TanStack Query `onError` handlers show toast or inline error message
- Expired Google tokens → re-auth prompt (not a silent failure)
- Anthropic API errors shown inline on recommendations page

#### 6.6 — Performance & Bundle Analysis

- Run `npx @next/bundle-analyzer` — identify and eliminate unnecessary large client-side chunks
- All server components use `loading.tsx` Suspense boundaries
- Images use `next/image`
- **Lighthouse targets** (must pass before Phase 6 is complete):
  - LCP < 2.5s
  - CLS < 0.1
  - Performance score ≥ 90

#### 6.7 — Vercel Deploy

- Push to GitHub repo
- Connect repo in Vercel dashboard
- Set all env vars in Vercel project settings
- Update `NEXT_PUBLIC_APP_URL` to production URL
- Update `GOOGLE_REDIRECT_URI` to production callback URL in both Google Cloud Console and Vercel env vars
- Confirm build passes with zero errors

#### 6.8 — Post-Deploy Smoke Test

Full user journey — must complete without errors:

1. Visit production URL → redirected to login
2. Send magic link → receive email → click link → land on dashboard
3. Create a goal with one milestone and one resource
4. Create a deadline linked to that goal
5. Write a diary entry with mood (3/5), two tags, formatted text → save
6. Confirm recommendation generation was triggered (check recommendations page)
7. Generate a recommendation manually; rate it positive
8. Connect Google Calendar; run sync; confirm events appear
9. Log out → confirm redirect to login

#### 6.9 — Final CHANGELOG Review

- Ensure every phase's changes are recorded in `CHANGELOG.md`

### Deliverables

- Zero TypeScript errors, zero ESLint errors
- Lighthouse: LCP < 2.5s, CLS < 0.1, Performance ≥ 90
- Bundle analysis completed, large chunks addressed
- Fully responsive on mobile
- Deployed at production URL
- Smoke test passed end-to-end
- `CHANGELOG.md` complete

---

## Approval Gate Summary

| Phase | Description                                                            | Status                     |
| ----- | ---------------------------------------------------------------------- | -------------------------- |
| 0     | Foundation (scaffold, DB, auth, UI primitives, shell + greeting)       | ⏳ Awaiting re-review (v5) |
| 1     | Goals (CRUD + milestones + resources)                                  | ⏳ Awaiting re-review (v5) |
| 2     | Deadlines (sortable table + filter bar + countdown)                    | ⏳ Awaiting re-review (v5) |
| 3     | Diary (split-pane + TipTap + auto-draft + recommendation trigger)      | ✅ Approved (v3)           |
| 4     | AI Recommendations (14-entry context + prior feedback + system prompt) | ✅ Approved (v4)           |
| 5     | Calendar (Google OAuth + user-metadata tokens + sync)                  | ⏳ Awaiting re-review (v5) |
| 6     | Polish (Lighthouse targets + bundle analysis + smoke test)             | ✅ Approved (v2)           |

> No code will be written for a phase until its row is marked **Approved** by the master approval agent.

---

## Changelog

| Version | Changes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| v1      | Initial plan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| v2      | 28 issues corrected per master approval agent review: added date-fns, shimmer keyframe, correct 8-migration structure with inline RLS and set_updated_at trigger, auth end-to-end test, stagger animation task, completed goal opacity/sort behaviour, milestone and resource empty states, deadlines rewritten as sortable table with category filter bar and correct icons, countdown thresholds fixed (>30/7-30/<7 + Today/Yesterday), date-only field, diary rewritten as split-pane layout, numbered list in TipTap toolbar, localStorage auto-draft, fire-and-forget recommendation trigger on diary save, default tag seeds, diary context window corrected to 14 entries, prior feedback added to AI context, system prompt sourced from Notion, Google Cloud setup manual prerequisite added, token storage decided as user metadata, Lighthouse thresholds added, bundle analysis task added, post-deploy smoke test added                               |
| v3      | 12 further issues corrected: Phase 1 — section headers show goal count, GoalCard adds conditional target date + ChevronRight nav, goal detail page uses explicit tab UI, resources have no-edit rule + popover delete confirmation; Phase 2 — priority field removed (not in DB schema), inline status toggle added (click-to-cycle upcoming→submitted→completed, overflow for missed), status badge values corrected (overdue is computed display state not DB value, submitted and missed added), deadline callout on goal detail page tasked as Phase 2 update; Phase 3 — UNIQUE(user_id, date) added to migration 005 + app-layer guard in useCreateDiaryEntry, entry preview corrected to 60 plain-text characters; Phase 4 — system prompt section rewritten to unambiguously defer to Notion verbatim (local format description removed), all feedback terminology corrected to 'positive'/'negative'/'dismissed' throughout types/hooks/components/context |
| v4      | 8 further issues corrected: Phase 0 — greeting widget added to dashboard home stub (time-aware greeting + first name from auth metadata, no avatar); Phase 1 — ResourceCard display behaviour specified (title as external link, type badge, 2-line notes with expand toggle), resource type options listed (course/paper/contact/tool/other matching DB constraint); Phase 2 — DeadlineForm specified as React Hook Form + Zod with required field validation; Phase 3 — "Write today's entry →" ghost link added to dashboard, changes to "Continue today's entry →" if today already has an entry; Phase 4 — react-markdown added to dependencies, RecommendationCard renders Markdown not raw text, dismissed cards exit with AnimatePresence and are removed from feed; Phase 5 — dashboard calendar widget corrected to today-scoped (3 events max, "Clear day" if none) distinct from the /calendar page CalendarWidget 7-day strip                         |
| v5      | 4 further issues corrected: Phase 0 — migration 005 row updated to include UNIQUE(user_id, date) constraint so it is applied when the migration runs in Phase 0 (not deferred to Phase 3); Phase 1 — goal detail page description block specified (full description rendered between header and tabs); Phase 2 — Linked Goal field changed from plain select to searchable combobox (filtered as user types, per Notion spec); Phase 5 — dashboard today-widget header/footer "View all →" link to /calendar added                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
