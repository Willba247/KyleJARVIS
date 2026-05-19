# Changelog

## [Unreleased] — Phase 6: Polish

- **6.1 Skeleton audit**: All data-fetching components confirmed using animated shimmer `Skeleton` component (shimmer keyframe in `globals.css`, inline `animation: shimmer 2s linear infinite` style in `Skeleton.tsx`). No missing skeletons found.
- **6.2 Empty state audit**: Added distinct filtered-empty-state to `deadlines/page.tsx` — when a category filter returns no results, shows "No matching deadlines" without a CTA (previously showed the same "No deadlines yet" + Add CTA for both cases). All other empty states confirmed complete with icon + heading + description + CTA where applicable.
- **6.3 Animation audit**: Added `useReducedMotion()` to `PageTransition.tsx` — if `prefers-reduced-motion` is set, all page transitions are skipped entirely (renders plain `<div>` instead of `motion.div`). Added `layout` prop to the `staggerContainer` `motion.div` on `goals/page.tsx`. Changed `AnimatePresence` on goal list to `mode="popLayout"` so removed goals animate out correctly.
- **6.4 Mobile responsiveness**: Rewrote `src/app/(dashboard)/layout.tsx` as a client component — closes sidebar by default when `window.innerWidth < 768` on mount; wraps sidebar in `hidden md:block` so it never occupies space on mobile; adds `pb-20 md:pb-6` bottom padding to prevent content being obscured by bottom nav. Created `src/components/layout/MobileNav.tsx` — fixed bottom nav bar visible only on `< md`, shows all 6 nav items with active state highlighting.
- **6.5 Error handling**: Added inline fetch-error display to `goals/page.tsx` (query error + create mutation error). Added inline fetch-error display to `deadlines/page.tsx`. Diary page `createError` and recommendations page `generate.isError` were already wired from Phase 3/4. Calendar page `sync.isError` was already wired from Phase 5.
- **6.6 Bundle analysis**: Installed `@next/bundle-analyzer` (dev dep); wired into `next.config.mjs` behind `ANALYZE=true` env flag. Build output: largest client chunk is `/diary` at 102 kB (TipTap — not reducible without replacing editor), `/recommendations` 40 kB (react-markdown — acceptable), all other routes under 10 kB page JS. No `<img>` tags found — `next/image` not required. Added `src/app/(dashboard)/loading.tsx` as a Suspense fallback skeleton for the dashboard route segment. Build passes with zero errors.

## [Unreleased] — Phase 5: Calendar

- Add `CalendarEvent` interface to `src/types/index.ts`
- Install `googleapis` npm package
- Create `src/lib/google-calendar.ts` with `createOAuth2Client`, `getAuthClient` (reads tokens from user metadata, handles token refresh), `listUpcomingEvents`
- Create `src/app/api/auth/google/route.ts` — redirect to Google OAuth consent screen (scope: `calendar.readonly`, `access_type: offline`)
- Create `src/app/api/auth/google/callback/route.ts` — exchange auth code for tokens, store `google_access_token` and `google_refresh_token` in Supabase `raw_user_meta_data`, redirect to `/calendar`
- Create `src/app/api/calendar/sync/route.ts` — auth-gated POST; fetches next 30 days via `listUpcomingEvents`; upserts into `calendar_events` on `(user_id, google_event_id)`; returns `{ synced: number }`
- Create `src/hooks/useCalendar.ts` with `useCalendarEvents`, `useSyncCalendar`, `useIsCalendarConnected`
- Create `src/components/calendar/EventCard.tsx` — title, start/end time, location, colour dot mapped from Google `colorId`
- Create `src/components/calendar/CalendarWidget.tsx` — 7-day strip view grouping events by date; used on `/calendar` page only
- Rewrite `src/app/(dashboard)/calendar/page.tsx` — connect prompt if not authenticated, month grid / agenda toggle, Sync Now button with last-synced timestamp, skeleton, empty state
- Add `CalendarTodayWidget` to `src/app/(dashboard)/page.tsx` — today-scoped (up to 3 events, "Clear day" if none, "Connect Calendar" CTA if not connected), replacing `[phase 5]` stub

## [Unreleased] — Phase 4: AI Recommendations

- Add `RecommendationFeedback` type and `Recommendation` interface to `src/types/index.ts`
- Create `src/hooks/useRecommendations.ts` with `useRecommendations`, `useGenerateRecommendation`, `useSubmitFeedback`
- Create `src/lib/anthropic.ts` with Anthropic SDK singleton and `buildRecommendationPrompt()` helper
- Create `src/app/api/recommendations/generate/route.ts` with auth-gate, parallel context fetch, Anthropic `claude-opus-4-5` call, and DB insert; system prompt sourced verbatim from Notion
- Create `src/components/recommendations/FeedbackButtons.tsx` — positive/negative/dismissed buttons, locks after selection
- Create `src/components/recommendations/RecommendationCard.tsx` — timestamp, Markdown content via react-markdown, FeedbackButtons
- Create `src/app/(dashboard)/recommendations/page.tsx` — AnimatePresence feed, dismissed cards exit immediately, 1h cooldown on generate button via localStorage
- Update `src/app/(dashboard)/page.tsx` with `RecommendationsWidget` showing 120-char plain-text preview of latest non-dismissed recommendation

## [Unreleased] — Phase 3: Diary

- Add `DiaryEntry`, `MoodLevel`, `DiaryTag` types to `src/types/index.ts`
- Create `src/hooks/useDiary.ts` with `useDiaryEntries`, `useDiaryEntry`, `useCreateDiaryEntry` (with today-duplicate guard), `useUpdateDiaryEntry`, `useDeleteDiaryEntry`
- Create `src/components/diary/MoodPicker.tsx` — 5-step emoji selector with scale + colour animation; exports `moodEmoji` helper
- Create `src/components/diary/TagInput.tsx` — keyboard-driven tag input (Enter to add, Backspace to remove) with autocomplete and default seed tags
- Create `src/components/diary/DiaryEditor.tsx` — TipTap editor with Bold/Italic/BulletList/OrderedList/Heading2 toolbar, 2s DB auto-save debounce, 30s localStorage draft with restore offer, Save button fires fire-and-forget recommendation generation
- Create `src/components/diary/DiaryEntryCard.tsx` — date, mood emoji, 60-char plain-text preview, tag pills, selected highlight
- Create `src/app/(dashboard)/diary/page.tsx` — split-pane layout (280px left / fill right), mobile single-pane with back nav, MoodPicker + TagInput + DiaryEditor in right pane, delete confirm modal
- Update `src/app/(dashboard)/page.tsx` with Diary widget showing latest entry preview and "Write/Continue today's entry →" link

## [Unreleased] — Phase 2: Deadlines

- Add `DeadlineStatus`, `DeadlineCategory`, and `Deadline` types to `src/types/index.ts`
- Create `src/hooks/useDeadlines.ts` with full CRUD hooks and optimistic updates for create/update
- Create `src/components/deadlines/CountdownTimer.tsx` with colour-coded day-remaining logic using date-fns
- Create `src/components/deadlines/DeadlineForm.tsx` with Zod validation, category select, date input, and searchable goal combobox
- Create `src/app/(dashboard)/deadlines/page.tsx` with category filter bar, sortable table, inline status toggle, overflow menu, and delete confirm modal
- Update `src/app/(dashboard)/goals/[id]/page.tsx` to show upcoming linked deadline callout above tabs
- Update `src/app/(dashboard)/page.tsx` with Upcoming Deadlines widget showing next 3 upcoming deadlines

## [Unreleased] — Phase 1: Goals

- Add `Goal`, `Milestone`, `GoalResource`, `GoalWithDetails` types and status/timeframe/resource enums to `src/types/index.ts`
- Create `src/hooks/useGoals.ts` with full CRUD hooks for goals, milestones, and resources using TanStack Query
- Create `src/components/goals/GoalCard.tsx` with status badge, milestone progress bar, and hover animation
- Create `src/components/goals/GoalForm.tsx` with React Hook Form + Zod validation for create/edit
- Create `src/components/goals/MilestoneList.tsx` with inline add, checkbox toggle, delete on hover, and empty state
- Create `src/components/goals/ResourceList.tsx` with type badge, notes expand, popover delete, and empty state
- Create `src/app/(dashboard)/goals/page.tsx` grouped by timeframe with stagger animation, skeleton, and empty state
- Create `src/app/(dashboard)/goals/[id]/page.tsx` with milestones/resources tabs, edit/delete modals
- Add Goals summary widget to `src/app/(dashboard)/page.tsx` showing active/done/paused counts and recent goals
- Downgrade `@supabase/supabase-js` to `2.49.8` to fix `SupabaseClient` generic type compatibility

## [Unreleased] — Phase 0: Foundation

- Scaffold Next.js 14 project with TypeScript strict mode, Tailwind CSS v3, App Router, `src/` directory
- Install all project dependencies (Supabase, Anthropic SDK, Framer Motion, TanStack Query, Zustand, React Hook Form, Zod, TipTap, Lucide React, date-fns, next-themes, Geist)
- Configure `tsconfig.json` with strict mode and `@/*` path alias
- Configure `tailwind.config.ts` with design token CSS variable references
- Add all `--color-*` CSS custom properties and `@keyframes shimmer` to `globals.css`
- Create `src/lib/animation.ts` with `ease`, `fadeUp`, `scaleIn`, `staggerContainer` exports
- Create Supabase browser/server client helpers and placeholder type definitions
- Create `src/lib/utils.ts` with `cn()`, `formatDate()`, `pluralise()`
- Create 8 Supabase migration files (goals, milestones, goal_resources, deadlines, diary_entries, recommendations, calendar_events, set_updated_at trigger) with inline RLS
- Create magic-link login page at `/login`
- Create `src/middleware.ts` protecting all dashboard routes
- Create base UI component library: Button, Card, Input, Textarea, Badge, Modal, Skeleton, EmptyState
- Create shell layout: Sidebar (with nav), TopBar (with logout), PageHeader, PageTransition
- Create Zustand UI store with `sidebarOpen` / `toggleSidebar`
- Create dashboard home page with time-aware greeting widget (morning/afternoon/evening + first name)
- Create stub pages for all dashboard routes (goals, deadlines, diary, recommendations, calendar)
- Create `src/app/providers.tsx` with TanStack Query client and Supabase auth state listener
- Create root `src/app/layout.tsx` with Geist fonts and Providers wrapper
