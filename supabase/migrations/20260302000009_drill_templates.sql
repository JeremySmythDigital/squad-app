-- Add reusable drill templates for practice planning

CREATE TABLE IF NOT EXISTS drill_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  duration_minutes INT,
  equipment TEXT[],
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_drill_templates_team_id ON drill_templates(team_id);

ALTER TABLE drill_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Coaches and assistants can view drill templates" ON drill_templates
  FOR SELECT USING (
    team_id IN (
      SELECT team_id
      FROM team_members
      WHERE user_id = auth.uid()
        AND role IN ('coach', 'assistant')
    )
  );

CREATE POLICY "Coaches and assistants can create drill templates" ON drill_templates
  FOR INSERT WITH CHECK (
    team_id IN (
      SELECT team_id
      FROM team_members
      WHERE user_id = auth.uid()
        AND role IN ('coach', 'assistant')
    )
    AND (created_by IS NULL OR created_by = auth.uid())
  );

CREATE POLICY "Coaches and assistants can update drill templates" ON drill_templates
  FOR UPDATE USING (
    team_id IN (
      SELECT team_id
      FROM team_members
      WHERE user_id = auth.uid()
        AND role IN ('coach', 'assistant')
    )
  );

CREATE POLICY "Coaches and assistants can delete drill templates" ON drill_templates
  FOR DELETE USING (
    team_id IN (
      SELECT team_id
      FROM team_members
      WHERE user_id = auth.uid()
        AND role IN ('coach', 'assistant')
    )
  );
