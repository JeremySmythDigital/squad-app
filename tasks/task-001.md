# Task 001: Database Migrations & RLS Policies

## Requirement Reference
- **Spec**: REQ-001 (Authentication), REQ-002 (Team Management), REQ-003 (Roster)
- **Plan**: Database Schema section

## Test Specifications (Write First)

```typescript
// tests/database/schema.test.ts
describe('Database Schema', () => {
  it('should have profiles table with correct columns', async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, role, notification_preferences, created_at')
      .limit(1);
    expect(error).toBeNull();
  });

  it('should have teams table with invite_code unique constraint', async () => {
    const { data, error } = await supabase
      .from('teams')
      .select('id, name, sport, season, invite_code, coach_id, is_active, created_at')
      .limit(1);
    expect(error).toBeNull();
  });

  it('should have team_members junction table', async () => {
    const { data, error } = await supabase
      .from('team_members')
      .select('id, team_id, user_id, role, joined_at')
      .limit(1);
    expect(error).toBeNull();
  });

  it('should have players table with team relationship', async () => {
    const { data, error } = await supabase
      .from('players')
      .select('id, team_id, name, jersey_number, position, date_of_birth, notes, created_at')
      .limit(1);
    expect(error).toBeNull();
  });

  it('should have player_parents junction table', async () => {
    const { data, error } = await supabase
      .from('player_parents')
      .select('id, player_id, parent_id, relationship')
      .limit(1);
    expect(error).toBeNull();
  });

  it('should have events table with type constraint', async () => {
    const { data, error } = await supabase
      .from('events')
      .select('id, team_id, type, title, start_time, end_time, location, rsvp_deadline, notes, created_by, created_at')
      .limit(1);
    expect(error).toBeNull();
  });

  it('should have event_rsvps table with status constraint', async () => {
    const { data, error } = await supabase
      .from('event_rsvps')
      .select('id, event_id, user_id, player_id, status, guest_count, notes, created_at, updated_at')
      .limit(1);
    expect(error).toBeNull();
  });

  it('should have announcements table', async () => {
    const { data, error } = await supabase
      .from('announcements')
      .select('id, team_id, title, body, priority, created_by, created_at')
      .limit(1);
    expect(error).toBeNull();
  });

  it('should have practice_plans table', async () => {
    const { data, error } = await supabase
      .from('practice_plans')
      .select('id, team_id, title, description, duration_minutes, created_by, created_at')
      .limit(1);
    expect(error).toBeNull();
  });

  it('should have drills table linked to practice_plans', async () => {
    const { data, error } = await supabase
      .from('drills')
      .select('id, practice_plan_id, name, description, duration_minutes, equipment, order_index, created_at')
      .limit(1);
    expect(error).toBeNull();
  });

  it('should enforce RLS on teams table', async () => {
    // Without auth, should fail
    const { error } = await supabase
      .from('teams')
      .insert({ name: 'Test Team' });
    expect(error).not.toBeNull();
  });
});
```

## Implementation Guidance

### Step 1: Create Supabase Migration Files

Navigate to Supabase dashboard or use CLI:

```bash
# If using Supabase CLI locally
supabase init
supabase migration new initial_schema
```

### Step 2: Create Migration SQL

Create file: `supabase/migrations/20240301000000_initial_schema.sql`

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
  invite_code TEXT UNIQUE DEFAULT UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 6)),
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
  UNIQUE(event_id, user_id, COALESCE(player_id, '00000000-0000-0000-0000-000000000000'::UUID))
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

-- Create indexes
CREATE INDEX idx_team_members_team_id ON team_members(team_id);
CREATE INDEX idx_team_members_user_id ON team_members(user_id);
CREATE INDEX idx_events_team_id ON events(team_id);
CREATE INDEX idx_events_start_time ON events(start_time);
CREATE INDEX idx_event_rsvps_event_id ON event_rsvps(event_id);
CREATE INDEX idx_players_team_id ON players(team_id);
CREATE INDEX idx_announcements_team_id ON announcements(team_id);
CREATE INDEX idx_practice_plans_team_id ON practice_plans(team_id);
```

### Step 3: Create RLS Policies

Create file: `supabase/migrations/20240301000001_rls_policies.sql`

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcement_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE drills ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can only see/update their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Teams: Users can view teams they're members of
CREATE POLICY "Users can view their teams" ON teams
  FOR SELECT USING (
    id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
    OR coach_id = auth.uid()
  );

CREATE POLICY "Coach can create team" ON teams
  FOR INSERT WITH CHECK (coach_id = auth.uid());

CREATE POLICY "Coach can update team" ON teams
  FOR UPDATE USING (coach_id = auth.uid());

-- Team Members: Users can view members of their teams
CREATE POLICY "Users can view team members" ON team_members
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can join team" ON team_members
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Players: View in own teams
CREATE POLICY "Users can view players in their teams" ON players
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Coach can manage players" ON players
  FOR ALL USING (
    team_id IN (SELECT id FROM teams WHERE coach_id = auth.uid())
  );

-- Events: View in own teams
CREATE POLICY "Users can view events in their teams" ON events
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Coach can manage events" ON events
  FOR ALL USING (
    team_id IN (SELECT id FROM teams WHERE coach_id = auth.uid())
  );

-- RSVPs: Users manage own RSVPs
CREATE POLICY "Users can view RSVPs for their events" ON event_rsvps
  FOR SELECT USING (
    event_id IN (SELECT id FROM events WHERE team_id IN (
      SELECT team_id FROM team_members WHERE user_id = auth.uid()
    ))
  );

CREATE POLICY "Users can create own RSVP" ON event_rsvps
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own RSVP" ON event_rsvps
  FOR UPDATE USING (auth.uid() = user_id);

-- Announcements: View in own teams
CREATE POLICY "Users can view announcements" ON announcements
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Coach can manage announcements" ON announcements
  FOR ALL USING (
    team_id IN (SELECT id FROM teams WHERE coach_id = auth.uid())
  );

-- Announcement Reads: Track who read
CREATE POLICY "Users can view own reads" ON announcement_reads
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own read" ON announcement_reads
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Practice Plans: View in own teams
CREATE POLICY "Users can view practice plans" ON practice_plans
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Coach can manage practice plans" ON practice_plans
  FOR ALL USING (
    team_id IN (SELECT id FROM teams WHERE coach_id = auth.uid())
  );

-- Drills: Follow practice plan access
CREATE POLICY "Users can view drills" ON drills
  FOR SELECT USING (
    practice_plan_id IN (SELECT id FROM practice_plans WHERE team_id IN (
      SELECT team_id FROM team_members WHERE user_id = auth.uid()
    ))
  );
```

### Step 4: Create Trigger for Profile Auto-Creation

Create file: `supabase/migrations/20240301000002_auth_triggers.sql`

```sql
-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'parent')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger the function after user creation
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### Step 5: Run Migrations

```bash
# Apply migrations
supabase db push

# Or via Dashboard: SQL Editor → Paste migration → Run
```

### Step 6: Update TypeScript Types

Create file: `src/types/database.ts`

```typescript
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          avatar_url: string | null;
          role: 'coach' | 'parent';
          notification_preferences: Json;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          avatar_url?: string | null;
          role: 'coach' | 'parent';
          notification_preferences?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          avatar_url?: string | null;
          role?: 'coach' | 'parent';
          notification_preferences?: Json;
          created_at?: string;
        };
      };
      teams: {
        Row: {
          id: string;
          name: string;
          sport: string | null;
          season: string | null;
          invite_code: string | null;
          coach_id: string | null;
          is_active: boolean;
          settings: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          sport?: string | null;
          season?: string | null;
          invite_code?: string | null;
          coach_id?: string | null;
          is_active?: boolean;
          settings?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          sport?: string | null;
          season?: string | null;
          invite_code?: string | null;
          coach_id?: string | null;
          is_active?: boolean;
          settings?: Json;
          created_at?: string;
        };
      };
      team_members: {
        Row: {
          id: string;
          team_id: string;
          user_id: string;
          role: 'coach' | 'assistant' | 'parent';
          joined_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          user_id: string;
          role?: 'coach' | 'assistant' | 'parent';
          joined_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          user_id?: string;
          role?: 'coach' | 'assistant' | 'parent';
          joined_at?: string;
        };
      };
      players: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          jersey_number: string | null;
          position: string | null;
          date_of_birth: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          name: string;
          jersey_number?: string | null;
          position?: string | null;
          date_of_birth?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          name?: string;
          jersey_number?: string | null;
          position?: string | null;
          date_of_birth?: string | null;
          notes?: string | null;
          created_at?: string;
        };
      };
      events: {
        Row: {
          id: string;
          team_id: string;
          type: 'game' | 'practice' | 'other';
          title: string;
          description: string | null;
          location: string | null;
          location_url: string | null;
          start_time: string;
          end_time: string | null;
          rsvp_deadline: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          type: 'game' | 'practice' | 'other';
          title: string;
          description?: string | null;
          location?: string | null;
          location_url?: string | null;
          start_time: string;
          end_time?: string | null;
          rsvp_deadline?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          type?: 'game' | 'practice' | 'other';
          title?: string;
          description?: string | null;
          location?: string | null;
          location_url?: string | null;
          start_time?: string;
          end_time?: string | null;
          rsvp_deadline?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
      };
      event_rsvps: {
        Row: {
          id: string;
          event_id: string;
          user_id: string;
          player_id: string | null;
          status: 'attending' | 'not_attending' | 'maybe';
          guest_count: number;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          user_id: string;
          player_id?: string | null;
          status: 'attending' | 'not_attending' | 'maybe';
          guest_count?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          user_id?: string;
          player_id?: string | null;
          status?: 'attending' | 'not_attending' | 'maybe';
          guest_count?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      announcements: {
        Row: {
          id: string;
          team_id: string;
          title: string;
          body: string | null;
          priority: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          title: string;
          body?: string | null;
          priority?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          title?: string;
          body?: string | null;
          priority?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
      };
      practice_plans: {
        Row: {
          id: string;
          team_id: string;
          title: string;
          description: string | null;
          duration_minutes: number | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          title: string;
          description?: string | null;
          duration_minutes?: number | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          title?: string;
          description?: string | null;
          duration_minutes?: number | null;
          created_by?: string | null;
          created_at?: string;
        };
      };
      drills: {
        Row: {
          id: string;
          practice_plan_id: string;
          name: string;
          description: string | null;
          duration_minutes: number | null;
          equipment: string[] | null;
          order_index: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          practice_plan_id: string;
          name: string;
          description?: string | null;
          duration_minutes?: number | null;
          equipment?: string[] | null;
          order_index?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          practice_plan_id?: string;
          name?: string;
          description?: string | null;
          duration_minutes?: number | null;
          equipment?: string[] | null;
          order_index?: number | null;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
```

## Acceptance Criteria
- [ ] All database tables created successfully
- [ ] All RLS policies applied correctly
- [ ] Trigger for profile auto-creation works
- [ ] TypeScript types generated for all tables
- [ ] Tests pass for schema verification
- [ ] Supabase connection works with new schema

## Dependencies
- Requires: None (first task)
- Blocks: task-002, task-003, task-004, task-005