# Squad PWA - Progressive Web App for Youth Sports Teams

## Overview

Squad is a Progressive Web App designed for recreational youth sports teams. It replaces chaotic group texts with a structured team hub where coaches and parents can coordinate games, practices, RSVPs, announcements, and payments—all in one place.

---

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Realtime)
- **Routing**: react-router-dom v7
- **PWA**: vite-plugin-pwa for offline support

### Design System

- **Primary Color**: Forest green (#1a6b3c)
- **Accent Color**: Amber (#f59e0b)
- **Background**: Warm off-white (#fdfaf6)
- **Typography**: Fraunces (headings), DM Sans (body)
- **Layout**: Mobile-first with bottom navigation

---

## Requirements

### REQ-001: User Authentication
**Priority:** High
**Status:** Implemented
**Description:** Users can register, login, and manage their accounts via Supabase Auth.

**Acceptance Criteria:**
- [x] Email/password signup with role selection (coach/parent)
- [x] Email/password login
- [x] Session persistence via Supabase
- [x] Profile creation in `profiles` table
- [ ] Password reset functionality
- [ ] Email verification flow

**Dependencies:** None

**Implementation Notes:**
- `AuthProvider` context in `src/hooks/useAuth.ts`
- `LoginForm.tsx` and `SignupForm.tsx` components
- Auto-creates profile record on signup

---

### REQ-002: Team Management
**Priority:** High
**Status:** Implemented
**Description:** Coaches can create teams; parents can join via invite code.

**Acceptance Criteria:**
- [x] Create new team with name, sport, season
- [x] Generate unique invite codes
- [x] Join existing team via invite code
- [ ] Switch between multiple teams
- [ ] Team settings (edit name, sport, season)
- [ ] Archive/delete team functionality

**Dependencies:** REQ-001

**Implementation Notes:**
- `TeamProvider` context in `src/hooks/useTeam.ts`
- `teams` and `team_members` tables in Supabase
- Onboarding wizard is 3-step flow

---

### REQ-003: Player Roster
**Priority:** High
**Status:** Draft (UI exists, no backend integration)
**Description:** Manage team roster with players and their associated parents/guardians.

**Acceptance Criteria:**
- [ ] Add players (name, jersey number, position)
- [ ] Link players to parent/guardian accounts
- [ ] Edit player information
- [ ] Remove players from roster
- [ ] View roster with filter/sort options
- [ ] Player attendance tracking

**Dependencies:** REQ-002

**Implementation Notes:**
- Mock data in `RosterPage.tsx`
- Need `players` table with parent associations
- Jersey number display implemented in UI

---

### REQ-004: Events & Scheduling
**Priority:** High
**Status:** Draft (UI exists, no backend integration)
**Description:** Create and manage games, practices, and other team events.

**Acceptance Criteria:**
- [ ] Create events (type: game/practice/other)
- [ ] Set date, time, location, and notes
- [ ] Edit/delete events (coach only)
- [ ] View events list with filtering (all/upcoming/past)
- [ ] Event detail page with full information
- [ ] Calendar integration (export to Google/Apple)

**Dependencies:** REQ-002

**Implementation Notes:**
- Mock data in `EventsPage.tsx`
- Filter tabs implemented (all/upcoming/past)
- Need `events` table with team association
- Location should support structured address

---

### REQ-005: RSVP System
**Priority:** High
**Status:** Not started
**Description:** Allow parents to RSVP for events with attendance status.

**Acceptance Criteria:**
- [ ] RSVP options: Attending / Not Attending / Maybe
- [ ] Add number of guests/children attending
- [ ] Add notes with RSVP (e.g., "arriving late")
- [ ] View RSVP count on event cards
- [ ] View RSVP list for coaches
- [ ] RSVP deadline reminders
- [ ] Bulk RSVP for multiple family members

**Dependencies:** REQ-003, REQ-004

**Database Schema:**
```sql
event_rsvps (
  id uuid PRIMARY KEY,
  event_id uuid REFERENCES events,
  user_id uuid REFERENCES profiles,
  status text CHECK (status IN ('attending', 'not_attending', 'maybe')),
  guest_count int DEFAULT 1,
  notes text,
  created_at timestamp,
  updated_at timestamp
)
```

---

### REQ-006: Announcements
**Priority:** Medium
**Status:** Draft (UI exists, no backend integration)
**Description:** Coaches can post announcements; parents can view and acknowledge.

**Acceptance Criteria:**
- [ ] Create announcement (title, body, priority)
- [ ] Pin important announcements
- [ ] View announcement list (chronological)
- [ ] Announcement detail view
- [ ] Acknowledge/read receipts
- [ ] Push notification on new announcement

**Dependencies:** REQ-002

**Implementation Notes:**
- Mock data in `AnnouncementsPage.tsx`
- Need `announcements` table
- Read receipts via `announcement_reads` junction

---

### REQ-007: Practice Plans
**Priority:** Medium
**Status:** Draft (UI exists, no backend integration)
**Description:** Coaches can create and share structured practice plans.

**Acceptance Criteria:**
- [ ] Create practice plan template
- [ ] Add drills with duration, description, equipment
- [ ] Organize plans by category (warmup, skills, scrimmage)
- [ ] Duplicate/edit existing plans
- [ ] Share plan with team
- [ ] Attach to specific event (practice)

**Dependencies:** REQ-002, REQ-004

**Implementation Notes:**
- Mock data in `PracticePlanPage.tsx`
- Need `practice_plans` and `drills` tables
- Consider drill library for reuse

---

### REQ-008: Calendar Sync
**Priority:** Medium
**Status:** Not started
**Description:** Export team events to external calendars (Google, Apple, Outlook).

**Acceptance Criteria:**
- [ ] Generate iCal/ICS feed URL per team
- [ ] Subscribe to team calendar in Google Calendar
- [ ] Subscribe in Apple Calendar
- [ ] Subscribe in Outlook
- [ ] Events automatically update in synced calendars
- [ ] Include RSVP status in calendar event

**Dependencies:** REQ-004

**Implementation Notes:**
- Create `.ics` endpoint for calendar feed
- Use RRule for recurring events
- Supabase Edge Function for calendar generation

---

### REQ-009: Push Notifications
**Priority:** Medium
**Status:** Not started
**Description:** Send push notifications for important team updates.

**Acceptance Criteria:**
- [ ] Subscribe to push notifications
- [ ] New event notification
- [ ] Event reminder (configurable: 1 day, 1 hour before)
- [ ] New announcement notification
- [ ] RSVP deadline reminder
- [ ] Custom notification from coach

**Dependencies:** REQ-002

**Implementation Notes:**
- Use Web Push API with VAPID keys
- Store push subscriptions in `push_subscriptions` table
- Supabase Edge Function for sending notifications

---

### REQ-010: Payments (Stripe Integration)
**Priority:** Low
**Status:** Not started
**Description:** Collect seasonal team fees via Stripe.

**Acceptance Criteria:**
- [ ] Coach sets team fee amount
- [ ] Parent pays via Stripe Checkout
- [ ] Track payment status per family
- [ ] Send payment reminders
- [ ] Payment history/receipts
- [ ] Prorated fees for mid-season joiners

**Dependencies:** REQ-002

**Implementation Notes:**
- `PaymentSuccessPage.tsx` exists as placeholder
- Stripe Checkout for one-time payments
- Webhook for payment confirmation
- Store in `payments` table

---

## Database Schema Overview

```sql
-- Users (managed by Supabase Auth)
auth.users

-- Profiles
profiles (
  id uuid PRIMARY KEY REFERENCES auth.users,
  full_name text,
  avatar_url text,
  role text CHECK (role IN ('coach', 'parent')),
  created_at timestamp
)

-- Teams
teams (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  sport text,
  season text,
  invite_code text UNIQUE,
  coach_id uuid REFERENCES profiles,
  stripe_payment_id text,
  is_active boolean DEFAULT true,
  created_at timestamp
)

-- Team Members (junction)
team_members (
  id uuid PRIMARY KEY,
  team_id uuid REFERENCES teams,
  user_id uuid REFERENCES profiles,
  role text DEFAULT 'parent',
  joined_at timestamp
)

-- Events
events (
  id uuid PRIMARY KEY,
  team_id uuid REFERENCES teams,
  type text CHECK (type IN ('game', 'practice', 'other')),
  title text NOT NULL,
  description text,
  location text,
  start_time timestamp,
  end_time timestamp,
  created_by uuid REFERENCES profiles,
  created_at timestamp
)

-- Players (children)
players (
  id uuid PRIMARY KEY,
  team_id uuid REFERENCES teams,
  name text NOT NULL,
  jersey_number text,
  position text,
  created_at timestamp
)

-- Player Parents (junction)
player_parents (
  id uuid PRIMARY KEY,
  player_id uuid REFERENCES players,
  parent_id uuid REFERENCES profiles,
  relationship text
)

-- RSVPs
event_rsvps (
  id uuid PRIMARY KEY,
  event_id uuid REFERENCES events,
  user_id uuid REFERENCES profiles,
  status text,
  guest_count int,
  notes text,
  created_at timestamp
)

-- Announcements
announcements (
  id uuid PRIMARY KEY,
  team_id uuid REFERENCES teams,
  title text NOT NULL,
  body text,
  priority boolean DEFAULT false,
  created_by uuid REFERENCES profiles,
  created_at timestamp
)

-- Practice Plans
practice_plans (
  id uuid PRIMARY KEY,
  team_id uuid REFERENCES teams,
  title text NOT NULL,
  description text,
  duration_minutes int,
  created_by uuid REFERENCES profiles,
  created_at timestamp
)

-- Drills
drills (
  id uuid PRIMARY KEY,
  practice_plan_id uuid REFERENCES practice_plans,
  name text NOT NULL,
  description text,
  duration_minutes int,
  equipment text[],
  order_index int
)
```

---

## Implementation Phases

### Phase 1: Foundation (Current - In Progress)
- [x] Project setup (Vite + React + TypeScript + Tailwind)
- [x] Supabase client configuration
- [x] Auth context and hooks
- [x] Team context and hooks
- [x] UI component library (Button, Card, Badge)
- [x] Routing with ProtectedRoute
- [x] Bottom navigation layout
- [x] Page scaffolds (Dashboard, Events, Roster, etc.)
- [ ] **Fix TypeScript compilation errors**

### Phase 2: Teams & Roster
- [ ] Complete onboarding wizard backend integration
- [ ] Implement team creation in Supabase
- [ ] Implement team joining via invite code
- [ ] Build roster management (CRUD for players)
- [ ] Link parents to players

### Phase 3: Events & RSVP
- [ ] Backend integration for events CRUD
- [ ] RSVP system implementation
- [ ] Event detail page with RSVP functionality
- [ ] RSVP count display on event cards

### Phase 4: Announcements
- [ ] Announcements CRUD
- [ ] Read receipts
- [ ] Pinned announcements

### Phase 5: Practice Plans
- [ ] Practice plan builder
- [ ] Drill library
- [ ] Attach plans to events

### Phase 6: Calendar Sync
- [ ] iCal feed generation
- [ ] Subscribe URLs for calendars

### Phase 7: Push Notifications
- [ ] Web Push setup
- [ ] Event reminders
- [ ] Announcement notifications

### Phase 8: Payments
- [ ] Stripe integration
- [ ] Payment tracking
- [ ] Receipt generation

---

## Known Issues

### ~~TypeScript Compilation Errors~~ ✅ RESOLVED
**Status:** Fixed
**Description:** TypeScript compilation failed with JSX-related errors in `useAuth.ts` and `useTeam.ts` files.

**Root Cause:** Files containing JSX had `.ts` extension instead of `.tsx`. TypeScript requires `.tsx` extension for files containing JSX syntax.

**Resolution:**
1. Renamed `useAuth.ts` → `useAuth.tsx`
2. Renamed `useTeam.ts` → `useTeam.tsx`
3. Added `"types": ["vite/client"]` to tsconfig.json for `import.meta.env` support
4. Fixed Supabase query type assertions in `useTeam.tsx`
5. Fixed Badge variant typing in `EventsPage.tsx`

**Build Status:** Compiles cleanly with `npm run build`

---

## File Structure

```
squad-app/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── SignupForm.tsx
│   │   │   └── index.ts
│   │   ├── layout/
│   │   │   └── BottomNav.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Badge.tsx
│   │       ├── ui.ts
│   │       └── index.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useTeam.ts
│   │   └── useTeamRoute.ts
│   ├── lib/
│   │   └── supabase.ts
│   ├── pages/
│   │   ├── AuthPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── OnboardingPage.tsx
│   │   ├── EventsPage.tsx
│   │   ├── EventDetailPage.tsx
│   │   ├── AnnouncementsPage.tsx
│   │   ├── RosterPage.tsx
│   │   ├── PracticePlanPage.tsx
│   │   ├── SettingsPage.tsx
│   │   └── PaymentSuccessPage.tsx
│   ├── routes/
│   │   └── ProtectedRoute.tsx
│   ├── App.tsx
│   └── main.tsx
├── public/
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── tsconfig.json
```

---

## Environment Variables

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

---

## Success Metrics

1. **User Adoption**: Coaches invite their teams within first week
2. **Engagement**: Parents RSVP to >80% of events
3. **Retention**: Teams return for subsequent seasons
4. **Efficiency**: Reduce "what time is practice?" texts by 90%