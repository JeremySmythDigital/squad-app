# Implementation Plan: Squad PWA

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                         │
├─────────────────────────────────────────────────────────────────┤
│  Pages                    │  Components       │  Hooks           │
│  - AuthPage               │  - UI Library     │  - useAuth       │
│  - DashboardPage          │  - Forms          │  - useTeam       │
│  - OnboardingPage         │  - Modals         │  - useEvents     │
│  - EventsPage             │  - BottomNav      │  - useRsvp       │
│  - RosterPage             │                   │  - useOffline    │
│  - AnnouncementsPage      │                   │  - useToast      │
│  - PracticePlanPage       │                   │                  │
│  - SettingsPage          │                   │                  │
├─────────────────────────────────────────────────────────────────┤
│                      State Management                            │
│  - React Context (Auth, Team, Toast)                            │
│  - React Query for server state (caching, optimistic updates)   │
│  - LocalStorage for offline persistence                          │
├─────────────────────────────────────────────────────────────────┤
│                         Services Layer                           │
│  - supabase.ts (client)                                         │
│  - api/events.ts                                                 │
│  - api/teams.ts                                                  │
│  - api/rsvp.ts                                                   │
│  - api/announcements.ts                                          │
│  - api/offline.ts (sync queue)                                  │
├─────────────────────────────────────────────────────────────────┤
│                       Backend (Supabase)                         │
│  - PostgreSQL (tables, views, functions)                        │
│  - Auth (email verification, magic link option)                 │
│  - Realtime (subscriptions for live updates)                     │
│  - Storage (avatar images, attachments)                          │
│  - Edge Functions (calendar feed, notifications)                │
└─────────────────────────────────────────────────────────────────┘
```

## Database Schema

```sql
-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles (extended user data)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL CHECK (role IN ('coach', 'parent')),
  notification_preferences JSONB DEFAULT '{"push": true, "email": true}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Teams
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  sport TEXT,
  season TEXT,
  invite_code TEXT UNIQUE DEFAULT UPPER(SUBSTRING(MD5(RANDOM())::TEXT FROM 1 FOR 6)),
  coach_id UUID REFERENCES profiles(id),
  is_active BOOLEAN DEFAULT TRUE,
  settings JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Team Members (junction: users -> teams)
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'parent' CHECK (role IN ('coach', 'assistant', 'parent')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);

-- Players (children on team)
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  jersey_number TEXT,
  position TEXT,
  date_of_birth DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Player Parents (junction: players -> profiles)
CREATE TABLE player_parents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  relationship TEXT CHECK (relationship IN ('mother', 'father', 'guardian', 'other')),
  UNIQUE(player_id, parent_id)
);

-- Events
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('game', 'practice', 'other')),
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  location_url TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  rsvp_deadline TIMESTAMPTZ,
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RSVPs
CREATE TABLE event_rsvps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  player_id UUID REFERENCES players(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('attending', 'not_attending', 'maybe')),
  guest_count INT DEFAULT 1,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, user_id, player_id)
);

-- Announcements
CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT,
  priority BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Announcement Reads (acknowledgments)
CREATE TABLE announcement_reads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  announcement_id UUID REFERENCES announcements(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(announcement_id, user_id)
);

-- Practice Plans
CREATE TABLE practice_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  duration_minutes INT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Drills
CREATE TABLE drills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  practice_plan_id UUID REFERENCES practice_plans(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  duration_minutes INT,
  equipment TEXT[],
  order_index INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Offline Sync Queue
CREATE TABLE sync_queue (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  table_name TEXT NOT NULL,
  record_id UUID,
  action TEXT NOT NULL CHECK (action IN ('create', 'update', 'delete')),
  data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  synced_at TIMESTAMPTZ
);

-- Indexes
CREATE INDEX idx_team_members_team_id ON team_members(team_id);
CREATE INDEX idx_team_members_user_id ON team_members(user_id);
CREATE INDEX idx_events_team_id ON events(team_id);
CREATE INDEX idx_events_start_time ON events(start_time);
CREATE INDEX idx_event_rsvps_event_id ON event_rsvps(event_id);
CREATE INDEX idx_players_team_id ON players(team_id);

-- RLS Policies (Row Level Security)
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- Users can only see teams they're members of
CREATE POLICY "Users can view their teams" ON teams
  FOR SELECT USING (id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid()));

-- Coaches can manage team settings
CREATE POLICY "Coaches can manage teams" ON teams
  FOR ALL USING (coach_id = auth.uid() OR
    id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid() AND role = 'coach'));
```

## Components Breakdown

### 1. Core Infrastructure (Tasks 001-005)
- Database migrations
- React Query setup
- Offline sync engine
- Toast/notification system
- Form validation setup

### 2. Authentication & Onboarding (Tasks 006-010)
- Email verification flow
- Magic link option
- Multi-team support UI
- Team switching
- Team creation/joining

### 3. Roster Management (Tasks 011-014)
- Player CRUD
- Parent linking
- Roster display/filter
- Jersey number management

### 4. Events & RSVP (Tasks 015-020)
- Event CRUD
- RSVP system
- RSVP counts display
- Event detail view
- Calendar feed generation

### 5. Announcements (Tasks 021-023)
- Announcement CRUD
- Read receipts
- Pinned priority

### 6. Practice Plans (Tasks 024-026)
- Plan builder
- Drill library
- Plan attachment to events

### 7. Offline & PWA (Tasks 027-030)
- Service worker caching
- Offline data sync
- Push notifications
- Install prompt

## Testing Strategy

### Unit Tests
- All hooks with mocked Supabase
- Utility functions
- Form validation
- Offline sync logic

### Integration Tests
- Auth flow (signup, verify, login, logout)
- Team creation/joining
- Event creation with RSVP
- Role-based permissions

### E2E Tests (Critical Paths)
1. New user signup → email verify → create team
2. Join team via invite code → view roster → RSVP to event
3. Create event → send announcement → view read receipts
4. Offline → create RSVP → sync when online

### Coverage Target: 80%+

## Implementation Order

```
Phase 2A: Infrastructure (Week 1)
├── 001: Database migrations & RLS policies
├── 002: React Query setup with Supabase
├── 003: Toast notification system
├── 004: Form validation (react-hook-form + zod)
└── 005: Offline sync architecture

Phase 2B: Auth & Teams (Week 2)
├── 006: Email verification flow
├── 007: Magic link authentication
├── 008: Multi-team context & switching
├── 009: Team creation backend integration
└── 010: Team joining via invite code

Phase 2C: Roster (Week 3)
├── 011: Player entity & API
├── 012: Player-parent linking
├── 013: Roster UI with real data
└── 014: Jersey number & position management

Phase 3: Events & RSVP (Weeks 4-5)
├── 015: Event entity & API
├── 016: Event creation form
├── 017: RSVP system backend
├── 018: RSVP UI & guest counts
├── 019: Event list with RSVP counts
└── 020: iCal/calendar feed

Phase 4: Announcements (Week 6)
├── 021: Announcement CRUD
├── 022: Read receipts
└── 023: Push notification for new announcements

Phase 5: Practice Plans (Week 7)
├── 024: Practice plan builder
├── 025: Drill library
└── 026: Attach plans to events

Phase 6: Offline & Notifications (Week 8)
├── 027: Service worker caching strategy
├── 028: Offline write queue
├── 029: Background sync
└── 030: Push notification setup
```

## Dependencies

### External Libraries
```json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.98.0",
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "react-router-dom": "^7.13.1",
    "vite-plugin-pwa": "^1.2.0",
    "@tanstack/react-query": "^5.0.0",
    "react-hook-form": "^7.50.0",
    "zod": "^3.22.0",
    "@hookform/resolvers": "^3.3.0",
    "date-fns": "^3.0.0",
    "lucide-react": "^0.300.0"
  }
}
```

### Supabase Services Required
- PostgreSQL database
- Auth service (email + magic link)
- Realtime subscriptions
- Storage (avatars)
- Edge Functions (calendar, notifications)

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Offline sync conflicts | Use timestamps, last-write-wins with user notification |
| Invite code collisions | Check uniqueness, retry with new code if collision |
| Push notification permission denied | Graceful fallback to in-app notifications |
| Email deliverability | Use Supabase's managed email service, configure SPF/DKIM |
| Large team performance | Pagination on all lists, virtualized lists for 100+ members |

## Success Gate

Before moving to Phase 3, verify:
- [ ] All Phase 2 tests passing
- [ ] Auth flow works end-to-end with email verification
- [ ] User can create/join multiple teams
- [ ] Roster CRUD works with offline sync
- [ ] Build passes with no TypeScript errors
- [ ] PWA installs and works offline for viewing