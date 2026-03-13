-- Squad PWA Row Level Security Policies
-- Run this after initial_schema.sql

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

CREATE POLICY "Coach can remove members" ON team_members
  FOR DELETE USING (
    team_id IN (SELECT id FROM teams WHERE coach_id = auth.uid())
  );

-- Players: View players in teams you're a member of
CREATE POLICY "Users can view players in their teams" ON players
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Coach can manage players" ON players
  FOR ALL USING (
    team_id IN (SELECT id FROM teams WHERE coach_id = auth.uid())
  );

-- Player Parents: View your own links
CREATE POLICY "Users can view own player links" ON player_parents
  FOR SELECT USING (
    parent_id = auth.uid()
    OR player_id IN (SELECT id FROM players WHERE team_id IN (
      SELECT team_id FROM team_members WHERE user_id = auth.uid()
    ))
  );

CREATE POLICY "Users can link to players" ON player_parents
  FOR INSERT WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Users can delete own links" ON player_parents
  FOR DELETE USING (parent_id = auth.uid());

-- Events: View events in your teams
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

CREATE POLICY "Users can delete own RSVP" ON event_rsvps
  FOR DELETE USING (auth.uid() = user_id);

-- Announcements: View announcements in your teams
CREATE POLICY "Users can view announcements" ON announcements
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM team_members WHERE user_id = auth.uid())
  );

CREATE POLICY "Coach can manage announcements" ON announcements
  FOR ALL USING (
    team_id IN (SELECT id FROM teams WHERE coach_id = auth.uid())
  );

-- Announcement Reads: Track who read
CREATE POLICY "Users can view reads for own teams" ON announcement_reads
  FOR SELECT USING (
    announcement_id IN (SELECT id FROM announcements WHERE team_id IN (
      SELECT team_id FROM team_members WHERE user_id = auth.uid()
    ))
  );

CREATE POLICY "Users can create own read" ON announcement_reads
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Practice Plans: View plans in your teams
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

CREATE POLICY "Coach can manage drills" ON drills
  FOR ALL USING (
    practice_plan_id IN (SELECT id FROM practice_plans WHERE team_id IN (
      SELECT id FROM teams WHERE coach_id = auth.uid()
    ))
  );