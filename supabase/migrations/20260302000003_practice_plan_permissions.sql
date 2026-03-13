-- Restrict practice plan access to coaches and assistants only

DROP POLICY IF EXISTS "Users can view practice plans" ON practice_plans;
DROP POLICY IF EXISTS "Coach can manage practice plans" ON practice_plans;
DROP POLICY IF EXISTS "Users can view drills" ON drills;
DROP POLICY IF EXISTS "Coach can manage drills" ON drills;

CREATE POLICY "Coaches and assistants can view practice plans" ON practice_plans
  FOR SELECT USING (
    team_id IN (
      SELECT team_id
      FROM team_members
      WHERE user_id = auth.uid()
        AND role IN ('coach', 'assistant')
    )
  );

CREATE POLICY "Coaches and assistants can manage practice plans" ON practice_plans
  FOR ALL USING (
    team_id IN (
      SELECT team_id
      FROM team_members
      WHERE user_id = auth.uid()
        AND role IN ('coach', 'assistant')
    )
  )
  WITH CHECK (
    team_id IN (
      SELECT team_id
      FROM team_members
      WHERE user_id = auth.uid()
        AND role IN ('coach', 'assistant')
    )
  );

CREATE POLICY "Coaches and assistants can view drills" ON drills
  FOR SELECT USING (
    practice_plan_id IN (
      SELECT id
      FROM practice_plans
      WHERE team_id IN (
        SELECT team_id
        FROM team_members
        WHERE user_id = auth.uid()
          AND role IN ('coach', 'assistant')
      )
    )
  );

CREATE POLICY "Coaches and assistants can manage drills" ON drills
  FOR ALL USING (
    practice_plan_id IN (
      SELECT id
      FROM practice_plans
      WHERE team_id IN (
        SELECT team_id
        FROM team_members
        WHERE user_id = auth.uid()
          AND role IN ('coach', 'assistant')
      )
    )
  )
  WITH CHECK (
    practice_plan_id IN (
      SELECT id
      FROM practice_plans
      WHERE team_id IN (
        SELECT team_id
        FROM team_members
        WHERE user_id = auth.uid()
          AND role IN ('coach', 'assistant')
      )
    )
  );
