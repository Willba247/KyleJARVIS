# Anaesthetics Dashboard — CLAUDE.md

## Project Overview

A personal career-tracking dashboard for a 5th-year Australian medical student
targeting anaesthetics aS there long-term career. Single-user, privately deployed. No inter-user connections required.

Core modules:

- Goal tracker (short / medium / long term) with milestones and resource library
- Application deadline tracker with countdown timers and goal linkage
- Daily diary with mood tracking, tags, and rich text (TipTap)
- AI recommendation engine (Anthropic Claude API) fed by diary + goals + deadlines
- Google Calendar integration (read-only)

## Tech Stack

- **Framework**: Next.js 14, App Router, TypeScript strict mode
- **Styling**: Tailwind CSS v3 with custom design tokens
- **Animation**: Framer Motion v11
- **Database**: Supabase (PostgreSQL, Auth, RLS)
- **AI**: Anthropic Claude API (`@anthropic-ai/sdk`)
- **Calendar**: Google Calendar API v3
- **Server state**: TanStack Query (React Query)
- **Client state**: Zustand
- **Forms**: React Hook Form + Zod
- **Rich text**: TipTap
- **Icons**: Lucide React
- **Fonts**: Geist Sans + Geist Mono
- **Deployment**: Vercel

## Design System

The UI is dark and immersive. References: Linear.app + Notion. Premium instrument
feel — not a typical web tool.

### Colour tokens (CSS custom properties in `globals.css`)

--color-bg: #0c0c0e;

--color-surface: #141416;

--color-surface-raised: #1c1c1f;

--color-border: rgba(255,255,255,0.06);

--color-border-hover: rgba(255,255,255,0.12);

--color-border-focus: rgba(6,182,212,0.4);

--color-text-primary: #f1f1f3;

--color-text-secondary: #8b8b9a;

--color-text-muted: #4a4a5a;

--color-accent: #06b6d4;

--color-accent-hover: #22d3ee;

--color-accent-subtle: rgba(6,182,212,0.1);

--color-success: #22c55e;

--color-warning: #f59e0b;

--color-danger: #ef4444;

```

### Animation (defined in `src/lib/animation.ts`)

```

export const ease = [0.25, 0.46, 0.45, 0.94] as const

export const fadeUp = {

hidden: { opacity: 0, y: 8 },

visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease } },

exit: { opacity: 0, y: -4, transition: { duration: 0.2, ease } },

}

export const scaleIn = {

hidden: { opacity: 0, scale: 0.96 },

visible: { opacity: 1, scale: 1, transition: { duration: 0.25, ease } },

exit: { opacity: 0, scale: 0.96, transition: { duration: 0.15, ease } },

}

export const staggerContainer = {

visible: { transition: { staggerChildren: 0.05 } },

}

```

Always use `AnimatePresence` for elements that mount/unmount. Always provide `exit`
variants. Never exceed 400ms for UI interactions. Check `prefers-reduced-motion`.

### Component rules

- Cards: `bg-surface border border-border rounded-xl p-5 hover:border-border-hover`
- Buttons: three variants only — primary (accent fill), ghost (transparent), danger (text-danger)
- Inputs: `bg-surface border border-border focus:border-border-focus focus:ring-1`
- All clickable cards: `whileHover={{ scale: 1.005 }}`
- All lists: use `layout` prop for automatic reorder animation
- Every data-fetching component must have a skeleton loader
- Every empty state must have: icon + heading + description + optional CTA button

## Project Structure

```

src/

├── app/

│ ├── (auth)/login/page.tsx

│ ├── (dashboard)/

│ │ ├── layout.tsx

│ │ ├── page.tsx

│ │ ├── goals/page.tsx

│ │ ├── goals/[id]/page.tsx

│ │ ├── deadlines/page.tsx

│ │ ├── diary/page.tsx

│ │ ├── recommendations/page.tsx

│ │ └── calendar/page.tsx

│ └── api/

│ ├── recommendations/generate/route.ts

│ ├── auth/google/route.ts

│ ├── auth/google/callback/route.ts

│ └── calendar/sync/route.ts

├── components/

│ ├── ui/ # Button, Card, Input, Badge, Modal, Skeleton

│ ├── goals/ # GoalCard, GoalForm, MilestoneList, ResourceList

│ ├── deadlines/ # DeadlineCard, DeadlineForm, CountdownTimer

│ ├── diary/ # DiaryEditor, DiaryEntryCard, MoodPicker, TagInput

│ ├── recommendations/# RecommendationCard, FeedbackButtons

│ ├── calendar/ # CalendarWidget, EventCard

│ └── layout/ # Sidebar, TopBar, PageHeader, PageTransition

├── lib/

│ ├── supabase/client.ts

│ ├── supabase/server.ts

│ ├── supabase/types.ts # generated — do not edit manually

│ ├── anthropic.ts

│ ├── animation.ts

│ ├── google-calendar.ts

│ └── utils.ts

├── hooks/

│ ├── useGoals.ts

│ ├── useDeadlines.ts

│ ├── useDiary.ts

│ ├── useRecommendations.ts

│ └── useCalendar.ts

├── stores/

│ └── [ui.store](http://ui.store).ts

└── types/

└── index.ts

```

## Database

Supabase PostgreSQL. 8 migrations. All tables have RLS enabled.
See Notion build plan for full SQL: `3. Database Schema`

Tables: `goals`, `milestones`, `goal_resources`, `deadlines`, `diary_entries`,
`recommendations`, `calendar_events`

After any schema change: `npx supabase gen types typescript --project-id YOUR_ID > src/lib/supabase/types.ts`

## Environment Variables

```

NEXT_PUBLIC_SUPABASE_URL=

NEXT_PUBLIC_SUPABASE_ANON_KEY=

SUPABASE_SERVICE_ROLE_KEY=

ANTHROPIC_API_KEY=

GOOGLE_CLIENT_ID=

GOOGLE_CLIENT_SECRET=

GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback

NEXT_PUBLIC_APP_URL=http://localhost:3000

## Build Order

1. **Phase 0** — Foundation: project setup, Supabase, auth, design tokens, base UI, shell layout
2. **Phase 1** — Goals: goal CRUD + milestones + resource library
3. **Phase 2** — Deadlines: countdown tracker + goal linkage + dashboard widget
4. **Phase 3** — Diary: TipTap editor + mood + tags + entry list
5. **Phase 4** — AI Recommendations: Anthropic API route + recommendation feed + feedback loop
6. **Phase 5** — Calendar: Google OAuth + sync + calendar page + dashboard widget
7. **Phase 6** — Polish: page transitions, skeleton audit, empty states, mobile, Vercel deploy

## Code Style

- TypeScript strict mode. No `any`. Explicit return types on all functions.
- Lean codebase. No unnecessary abstractions. If a component is used once, it can live in its page file until it needs to be reused.
- Prefer server components for data fetching where possible. Use client components only when you need interactivity or browser APIs.
- One component per file. Named exports only (no default exports except for pages/layouts).
- Keep API routes thin: validation with Zod, logic in `lib/` helpers.
- Maintain a `CHANGELOG.md` at the root. Add a one-line entry for every meaningful change.
- Comment only non-obvious logic. Don’t comment what the code already says.
