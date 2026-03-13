-- Add volunteer slots for event assignments

CREATE TABLE IF NOT EXISTS volunteer_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_volunteer_slots_event_id ON volunteer_slots(event_id);

ALTER TABLE volunteer_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view volunteer slots for their team events" ON volunteer_slots
  FOR SELECT USING (
    event_id IN (
      SELECT id
      FROM events
      WHERE team_id IN (
        SELECT team_id
        FROM team_members
        WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Coaches and assistants can create volunteer slots" ON volunteer_slots
  FOR INSERT WITH CHECK (
    event_id IN (
      SELECT events.id
      FROM events
      JOIN team_members ON team_members.team_id = events.team_id
      WHERE team_members.user_id = auth.uid()
        AND team_members.role IN ('coach', 'assistant')
    )
  );

CREATE POLICY "Users can sign themselves up for volunteer slots" ON volunteer_slots
  FOR UPDATE USING (
    event_id IN (
      SELECT id
      FROM events
      WHERE team_id IN (
        SELECT team_id
        FROM team_members
        WHERE user_id = auth.uid()
      )
    )
  )
  WITH CHECK (
    assigned_to IS NULL
    OR assigned_to = auth.uid()
  );

CREATE POLICY "Coaches and assistants can update volunteer slots" ON volunteer_slots
  FOR UPDATE USING (
    event_id IN (
      SELECT events.id
      FROM events
      JOIN team_members ON team_members.team_id = events.team_id
      WHERE team_members.user_id = auth.uid()
        AND team_members.role IN ('coach', 'assistant')
    )
  );

CREATE POLICY "Coaches and assistants can delete volunteer slots" ON volunteer_slots
  FOR DELETE USING (
    event_id IN (
      SELECT events.id
      FROM events
      JOIN team_members ON team_members.team_id = events.team_id
      WHERE team_members.user_id = auth.uid()
        AND team_members.role IN ('coach', 'assistant')
    )
  );
