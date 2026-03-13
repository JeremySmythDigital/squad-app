-- Attach practice plans to specific practice events

ALTER TABLE practice_plans
ADD COLUMN IF NOT EXISTS event_id UUID REFERENCES events(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_practice_plans_event_id_unique
ON practice_plans(event_id)
WHERE event_id IS NOT NULL;
