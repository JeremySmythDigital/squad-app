-- Add event comments for scoped event discussion

CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_by UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comments_event_id ON comments(event_id);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view comments for their team events" ON comments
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

CREATE POLICY "Users can create comments for their team events" ON comments
  FOR INSERT WITH CHECK (
    created_by = auth.uid()
    AND event_id IN (
      SELECT id
      FROM events
      WHERE team_id IN (
        SELECT team_id
        FROM team_members
        WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can delete own comments" ON comments
  FOR DELETE USING (created_by = auth.uid());

CREATE POLICY "Coaches can delete any team comment" ON comments
  FOR DELETE USING (
    event_id IN (
      SELECT events.id
      FROM events
      JOIN team_members ON team_members.team_id = events.team_id
      WHERE team_members.user_id = auth.uid()
        AND team_members.role IN ('coach', 'assistant')
    )
  );
