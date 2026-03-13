import { supabase } from '../lib/supabase';
import type { PlayerInsert, PlayerParentInsert, PlayerUpdate, PlayerWithParents } from '../types/database';
import { queryClient } from '../lib/queryClient';
import { handleSupabaseError } from './supabase';

export const playerKeys = {
  all: ['players'] as const,
  lists: () => [...playerKeys.all, 'list'] as const,
  list: (teamId: string) => [...playerKeys.lists(), teamId] as const,
  detail: (playerId: string) => [...playerKeys.all, 'detail', playerId] as const,
};

interface PlayerParentRow {
  player_id: string;
  relationship: string | null;
  parent_id: string;
}

interface ProfileRow {
  id: string;
  full_name: string;
}

export async function getPlayers(teamId: string): Promise<PlayerWithParents[]> {
  const { data: players, error: playersError } = await supabase
    .from('players')
    .select('*')
    .eq('team_id', teamId)
    .order('name', { ascending: true });

  if (playersError) throw handleSupabaseError(playersError, 'fetch players');
  if (!players || players.length === 0) return [];

  const playerIds = players.map((player) => player.id);
  const { data: parentLinks, error: parentLinksError } = await supabase
    .from('player_parents')
    .select('player_id, relationship, parent_id')
    .in('player_id', playerIds);

  if (parentLinksError) throw handleSupabaseError(parentLinksError, 'fetch player parents');

  const parentIds = [...new Set((parentLinks || []).map((link) => link.parent_id))];
  let profilesById: Record<string, ProfileRow> = {};

  if (parentIds.length > 0) {
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', parentIds);

    if (profilesError) throw handleSupabaseError(profilesError, 'fetch parent profiles');
    profilesById = Object.fromEntries((profiles || []).map((profile) => [profile.id, profile]));
  }

  const parentsByPlayer: Record<string, PlayerWithParents['parents']> = {};
  (parentLinks as PlayerParentRow[] | null)?.forEach((link) => {
    if (!parentsByPlayer[link.player_id]) {
      parentsByPlayer[link.player_id] = [];
    }

    const profile = profilesById[link.parent_id];
    if (profile) {
      parentsByPlayer[link.player_id].push({
        id: profile.id,
        full_name: profile.full_name,
        relationship: link.relationship,
      });
    }
  });

  return players.map((player) => ({
    ...player,
    parents: parentsByPlayer[player.id] || [],
  }));
}

export async function createPlayer(player: PlayerInsert): Promise<PlayerWithParents> {
  const { data, error } = await supabase
    .from('players')
    .insert(player)
    .select()
    .single();

  if (error) throw handleSupabaseError(error, 'create player');

  queryClient.invalidateQueries({ queryKey: playerKeys.list(player.team_id) });

  return {
    ...data,
    parents: [],
  };
}

export async function updatePlayer(
  playerId: string,
  teamId: string,
  updates: PlayerUpdate
): Promise<PlayerWithParents> {
  const { data, error } = await supabase
    .from('players')
    .update(updates)
    .eq('id', playerId)
    .select()
    .single();

  if (error) throw handleSupabaseError(error, 'update player');

  queryClient.invalidateQueries({ queryKey: playerKeys.list(teamId) });
  queryClient.invalidateQueries({ queryKey: playerKeys.detail(playerId) });

  return {
    ...data,
    parents: [],
  };
}

export async function deletePlayer(playerId: string, teamId: string): Promise<void> {
  const { error } = await supabase
    .from('players')
    .delete()
    .eq('id', playerId);

  if (error) throw handleSupabaseError(error, 'delete player');

  queryClient.invalidateQueries({ queryKey: playerKeys.list(teamId) });
}

export async function linkParentToPlayer(
  teamId: string,
  link: PlayerParentInsert
): Promise<void> {
  const { error } = await supabase
    .from('player_parents')
    .insert(link);

  if (error) throw handleSupabaseError(error, 'link parent to player');

  queryClient.invalidateQueries({ queryKey: playerKeys.list(teamId) });
}

export async function unlinkParentFromPlayer(
  teamId: string,
  playerId: string,
  parentId: string
): Promise<void> {
  const { error } = await supabase
    .from('player_parents')
    .delete()
    .eq('player_id', playerId)
    .eq('parent_id', parentId);

  if (error) throw handleSupabaseError(error, 'unlink parent from player');

  queryClient.invalidateQueries({ queryKey: playerKeys.list(teamId) });
}
