import { supabase } from '../lib/supabase';
import type { Team, TeamInsert, TeamMemberWithProfile } from '../types/database';
import { queryClient } from '../lib/queryClient';
import { handleSupabaseError } from './supabase';

export interface TeamWithRole extends Team {
  role: 'coach' | 'assistant' | 'parent';
}

export const teamKeys = {
  all: ['teams'] as const,
  lists: () => [...teamKeys.all, 'list'] as const,
  list: (userId: string) => [...teamKeys.lists(), userId] as const,
  detail: (id: string) => [...teamKeys.all, 'detail', id] as const,
  members: (teamId: string) => [...teamKeys.all, 'members', teamId] as const,
};

export async function getUserTeams(userId: string): Promise<TeamWithRole[]> {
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
        billing_owner_id,
        calendar_feed_token,
        is_active,
        settings,
        created_at
      )
    `)
    .eq('user_id', userId);

  if (error) throw handleSupabaseError(error, 'fetch teams');
  if (!data) return [];

  return data.map((tm) => {
    const team = tm.teams as unknown as Team;
    return { ...team, role: tm.role };
  });
}

export async function getTeam(teamId: string): Promise<Team | null> {
  const { data, error } = await supabase
    .from('teams')
    .select('*')
    .eq('id', teamId)
    .single();

  if (error) throw handleSupabaseError(error, 'fetch team');
  return data as Team;
}

export async function createTeam(
  team: Omit<TeamInsert, 'invite_code'>,
  coachId: string
): Promise<TeamWithRole> {
  // Create team
  const { data: teamData, error: teamError } = await supabase
    .from('teams')
    .insert({ ...team, coach_id: coachId, billing_owner_id: team.billing_owner_id || coachId })
    .select()
    .single();

  if (teamError) throw handleSupabaseError(teamError, 'create team');

  // Add coach as team member
  const { error: memberError } = await supabase
    .from('team_members')
    .insert({
      team_id: teamData.id,
      user_id: coachId,
      role: 'coach',
    });

  if (memberError) throw handleSupabaseError(memberError, 'add coach to team');

  // Invalidate queries
  queryClient.invalidateQueries({ queryKey: teamKeys.all });

  return { ...teamData, role: 'coach' };
}

export async function joinTeam(
  inviteCode: string,
  userId: string
): Promise<TeamWithRole> {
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

  if (memberError) throw handleSupabaseError(memberError, 'join team');

  // Invalidate queries
  queryClient.invalidateQueries({ queryKey: teamKeys.all });

  return { ...team, role: 'parent' };
}

export async function getTeamMembers(teamId: string): Promise<TeamMemberWithProfile[]> {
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

  if (error) throw handleSupabaseError(error, 'fetch team members');
  if (!data) return [];

  return data.map((item) => ({
    id: item.id,
    team_id: item.team_id,
    user_id: item.user_id,
    role: item.role,
    joined_at: item.joined_at,
    profiles: Array.isArray(item.profiles) ? item.profiles[0] : item.profiles,
  })) as TeamMemberWithProfile[];
}

export async function leaveTeam(teamId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('team_members')
    .delete()
    .eq('team_id', teamId)
    .eq('user_id', userId);

  if (error) throw handleSupabaseError(error, 'leave team');

  queryClient.invalidateQueries({ queryKey: teamKeys.all });
}

export async function regenerateInviteCode(teamId: string): Promise<string> {
  // Generate new 6-character code
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  const { error } = await supabase
    .from('teams')
    .update({ invite_code: code })
    .eq('id', teamId);

  if (error) throw handleSupabaseError(error, 'regenerate invite code');

  return code;
}
