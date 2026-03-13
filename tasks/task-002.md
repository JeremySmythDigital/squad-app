# Task 002: React Query Setup with Supabase

## Requirement Reference
- **Spec**: All REQs benefit from centralized data fetching
- **Plan**: Components Breakdown - Services Layer

## Test Specifications (Write First)

```typescript
// tests/hooks/useQueryClient.test.ts
import { QueryClient } from '@tanstack/react-query';

describe('React Query Setup', () => {
  it('should create query client with correct defaults', () => {
    const client = new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 1000 * 60 * 5, // 5 minutes
          retry: 2,
        },
      },
    });
    expect(client.getDefaultOptions().queries?.staleTime).toBe(300000);
  });
});

// tests/api/events.test.ts
import { getEvents, createEvent } from '../src/api/events';

describe('Events API', () => {
  it('should fetch events for a team', async () => {
    const events = await getEvents('team-123');
    expect(Array.isArray(events)).toBe(true);
  });

  it('should create an event with valid data', async () => {
    const newEvent = await createEvent({
      team_id: 'team-123',
      type: 'practice',
      title: 'Spring Practice',
      start_time: new Date().toISOString(),
    });
    expect(newEvent.id).toBeDefined();
  });
});
```

## Implementation Guidance

### Step 1: Install React Query

```bash
npm install @tanstack/react-query
```

### Step 2: Create Query Client Setup

Create file: `src/lib/queryClient.ts`

```typescript
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});
```

### Step 3: Create Query Provider

Create file: `src/providers/QueryProvider.tsx`

```typescript
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../lib/queryClient';
import React from 'react';

export function QueryProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

### Step 4: Create Base API Utilities

Create file: `src/api/supabase.ts`

```typescript
import { supabase } from '../lib/supabase';
import type { Database } from '../types/database';

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];

export type InsertTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];

export type UpdateTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];

// Generic fetch helper
export async function fetchOne<T>(
  table: string,
  id: string
): Promise<T | null> {
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error(`Error fetching ${table}:`, error);
    return null;
  }
  return data as T;
}

export async function fetchMany<T>(
  table: string,
  options?: {
    filter?: Record<string, unknown>;
    order?: { column: string; ascending?: boolean };
    limit?: number;
  }
): Promise<T[]> {
  let query = supabase.from(table).select('*');

  if (options?.filter) {
    Object.entries(options.filter).forEach(([key, value]) => {
      query = query.eq(key, value);
    });
  }

  if (options?.order) {
    query = query.order(options.order.column, {
      ascending: options.order.ascending ?? true,
    });
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error(`Error fetching ${table}:`, error);
    return [];
  }
  return data as T[];
}
```

### Step 5: Create Events API

Create file: `src/api/events.ts`

```typescript
import { supabase } from '../lib/supabase';
import type { Tables, InsertTables, UpdateTables } from './supabase';
import { queryClient } from '../lib/queryClient';

type Event = Tables<'events'>;
type EventInsert = InsertTables<'events'>;
type EventUpdate = UpdateTables<'events'>;

export const eventKeys = {
  all: ['events'] as const,
  lists: () => [...eventKeys.all, 'list'] as const,
  list: (teamId: string) => [...eventKeys.lists(), teamId] as const,
  details: () => [...eventKeys.all, 'detail'] as const,
  detail: (id: string) => [...eventKeys.details(), id] as const,
};

export async function getEvents(teamId: string): Promise<Event[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('team_id', teamId)
    .order('start_time', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getEvent(eventId: string): Promise<Event | null> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId)
    .single();

  if (error) throw error;
  return data;
}

export async function createEvent(event: EventInsert): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .insert(event)
    .select()
    .single();

  if (error) throw error;

  // Invalidate relevant queries
  queryClient.invalidateQueries({ queryKey: eventKeys.list(event.team_id) });

  return data;
}

export async function updateEvent(
  eventId: string,
  updates: EventUpdate
): Promise<Event> {
  const { data, error } = await supabase
    .from('events')
    .update(updates)
    .eq('id', eventId)
    .select()
    .single();

  if (error) throw error;

  // Invalidate relevant queries
  queryClient.invalidateQueries({ queryKey: eventKeys.all });

  return data;
}

export async function deleteEvent(eventId: string, teamId: string): Promise<void> {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', eventId);

  if (error) throw error;

  // Invalidate relevant queries
  queryClient.invalidateQueries({ queryKey: eventKeys.list(teamId) });
}

// Subscribe to realtime updates
export function subscribeToEvents(teamId: string, callback: () => void) {
  return supabase
    .channel(`events:${teamId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'events',
        filter: `team_id=eq.${teamId}`,
      },
      callback
    )
    .subscribe();
}
```

### Step 6: Create Teams API

Create file: `src/api/teams.ts`

```typescript
import { supabase } from '../lib/supabase';
import type { Tables, InsertTables } from './supabase';
import { queryClient } from '../lib/queryClient';

type Team = Tables<'teams'> & { role?: string };
type TeamInsert = InsertTables<'teams'>;

export const teamKeys = {
  all: ['teams'] as const,
  lists: () => [...teamKeys.all, 'list'] as const,
  detail: (id: string) => [...teamKeys.all, 'detail', id] as const,
  members: (teamId: string) => [...teamKeys.all, 'members', teamId] as const,
};

export async function getUserTeams(userId: string): Promise<Team[]> {
  const { data, error } = await supabase
    .from('team_members')
    .select(`
      role,
      teams (
        id,
        name,
        sport,
        season,
        invite_code,
        coach_id,
        is_active,
        created_at
      )
    `)
    .eq('user_id', userId);

  if (error) throw error;

  return data.map((tm) => ({
    ...tm.teams,
    role: tm.role,
  })) as Team[];
}

export async function getTeam(teamId: string): Promise<Team | null> {
  const { data, error } = await supabase
    .from('teams')
    .select('*')
    .eq('id', teamId)
    .single();

  if (error) throw error;
  return data as Team;
}

export async function createTeam(
  team: Omit<TeamInsert, 'invite_code'>,
  coachId: string
): Promise<Team> {
  // Create team
  const { data: teamData, error: teamError } = await supabase
    .from('teams')
    .insert({ ...team, coach_id: coachId })
    .select()
    .single();

  if (teamError) throw teamError;

  // Add coach as team member
  const { error: memberError } = await supabase
    .from('team_members')
    .insert({
      team_id: teamData.id,
      user_id: coachId,
      role: 'coach',
    });

  if (memberError) throw memberError;

  // Invalidate queries
  queryClient.invalidateQueries({ queryKey: teamKeys.all });

  return { ...teamData, role: 'coach' };
}

export async function joinTeam(
  inviteCode: string,
  userId: string
): Promise<Team> {
  // Find team by invite code
  const { data: team, error: teamError } = await supabase
    .from('teams')
    .select('*')
    .eq('invite_code', inviteCode.toUpperCase())
    .single();

  if (teamError) throw new Error('Invalid invite code');
  if (!team) throw new Error('Team not found');

  // Check if already a member
  const { data: existingMember } = await supabase
    .from('team_members')
    .select('id')
    .eq('team_id', team.id)
    .eq('user_id', userId)
    .single();

  if (existingMember) {
    throw new Error('Already a member of this team');
  }

  // Add as team member
  const { error: memberError } = await supabase
    .from('team_members')
    .insert({
      team_id: team.id,
      user_id: userId,
      role: 'parent',
    });

  if (memberError) throw memberError;

  // Invalidate queries
  queryClient.invalidateQueries({ queryKey: teamKeys.all });

  return { ...team, role: 'parent' };
}

export async function getTeamMembers(teamId: string) {
  const { data, error } = await supabase
    .from('team_members')
    .select(`
      id,
      team_id,
      user_id,
      role,
      joined_at,
      profiles (
        id,
        full_name,
        avatar_url,
        role
      )
    `)
    .eq('team_id', teamId)
    .order('joined_at', { ascending: true });

  if (error) throw error;
  return data;
}
```

### Step 7: Create useEvents Hook

Create file: `src/hooks/useEvents.ts`

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getEvents, getEvent, createEvent, updateEvent, deleteEvent, eventKeys } from '../api/events';
import type { Tables, InsertTables, UpdateTables } from '../api/supabase';

type Event = Tables<'events'>;
type EventInsert = InsertTables<'events'>;
type EventUpdate = UpdateTables<'events'>;

export function useEvents(teamId: string) {
  return useQuery({
    queryKey: eventKeys.list(teamId),
    queryFn: () => getEvents(teamId),
    enabled: !!teamId,
  });
}

export function useEvent(eventId: string) {
  return useQuery({
    queryKey: eventKeys.detail(eventId),
    queryFn: () => getEvent(eventId),
    enabled: !!eventId,
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (event: EventInsert) => createEvent(event),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: eventKeys.list(variables.team_id) });
    },
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ eventId, updates }: { eventId: string; updates: EventUpdate }) =>
      updateEvent(eventId, updates),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: eventKeys.list(data.team_id) });
      queryClient.invalidateQueries({ queryKey: eventKeys.detail(data.id) });
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ eventId, teamId }: { eventId: string; teamId: string }) =>
      deleteEvent(eventId, teamId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: eventKeys.list(variables.teamId) });
    },
  });
}
```

### Step 8: Update App.tsx to Include QueryProvider

```typescript
// src/App.tsx
import { QueryProvider } from './providers/QueryProvider';

function App() {
  return (
    <AuthProvider>
      <QueryProvider>
        <TeamProvider>
          <MainApp />
        </TeamProvider>
      </QueryProvider>
    </AuthProvider>
  );
}
```

## Acceptance Criteria
- [ ] React Query installed and configured
- [ ] QueryClient with sensible defaults (5 min stale time)
- [ ] Base API utilities created
- [ ] Events API with CRUD operations
- [ ] Teams API with CRUD operations
- [ ] useEvents hook implemented
- [ ] QueryProvider integrated into App.tsx
- [ ] Tests pass for query client setup

## Dependencies
- Requires: task-001 (Database schema)
- Blocks: task-003, task-004, task-005