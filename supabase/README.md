# Supabase Migrations

This directory contains SQL migration files for the Squad PWA database schema.

## Running Migrations

### Option 1: Supabase Dashboard (Recommended for initial setup)

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Run each migration file in order:
   - `20240301000000_initial_schema.sql` - Creates all tables
   - `20240301000001_rls_policies.sql` - Sets up row-level security
   - `20240301000002_auth_triggers.sql` - Adds auth triggers
   - `20260302000003_practice_plan_permissions.sql` - Restricts practice plans to coach/assistant roles
   - `20260302000004_event_comments.sql` - Adds event comment threads
   - `20260302000005_volunteer_slots.sql` - Adds event volunteer assignments
   - `20260302000006_practice_plan_event_links.sql` - Links practice plans to practice events
   - `20260302000007_team_members_policy_fix.sql` - Fixes recursive team member RLS
   - `20260302000008_teams_policy_fix.sql` - Fixes recursive team access RLS
   - `20260302000009_drill_templates.sql` - Adds reusable drill templates
   - `20260302000010_notifications_billing_calendar.sql` - Adds notifications, billing, secure calendar feeds, and event opponent

### Option 2: Supabase CLI

```bash
# If using Supabase CLI locally
supabase db push
```

## Migration Order

1. **initial_schema** - Creates tables: profiles, teams, team_members, players, player_parents, events, event_rsvps, announcements, announcement_reads, practice_plans, drills
2. **rls_policies** - Enables row-level security on all tables
3. **auth_triggers** - Auto-creates profile on user signup, auto-updates timestamps
4. **practice_plan_permissions** - Tightens practice plan and drill access
5. **event_comments** - Adds comments table and policies
6. **volunteer_slots** - Adds event volunteer slots and policies
7. **practice_plan_event_links** - Attaches practice plans to specific events
8. **team_members_policy_fix** - Fixes recursive team member access checks
9. **teams_policy_fix** - Fixes recursive team access checks
10. **drill_templates** - Adds reusable team drill templates
11. **notifications_billing_calendar** - Adds notifications, billing, secure calendar feeds, and event opponent

## Schema Overview

```
profiles
├── team_members (many-to-many with teams)
└── player_parents (junction to players)

teams
├── team_members (many-to-many with profiles)
├── players
│   └── player_parents
├── events
│   └── event_rsvps
│   └── comments
│   └── volunteer_slots
├── announcements
│   └── announcement_reads
└── practice_plans
    └── drills
```

## Row-Level Security

All tables have RLS enabled with the following access patterns:

- **profiles**: Users can only see/edit their own profile
- **teams**: Visible to team members; editable by coach
- **team_members**: Visible to team members; users can join teams
- **players**: Visible to team members; managed by coach
- **events**: Visible to team members; managed by coach
- **event_rsvps**: Users manage their own RSVPs
- **announcements**: Visible to team members; managed by coach
- **practice_plans**: Visible to team members; managed by coach
- **comments**: Visible to team members; users can post; coaches/assistants can moderate
- **volunteer_slots**: Visible to team members; coaches/assistants create; members claim their own slots

## TypeScript Types

TypeScript types are auto-generated in `src/types/database.ts`. Regen when schema changes.
