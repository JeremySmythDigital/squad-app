import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createPlayer,
  deletePlayer,
  getPlayers,
  linkParentToPlayer,
  playerKeys,
  unlinkParentFromPlayer,
  updatePlayer,
} from '../api/players';
import type { PlayerInsert, PlayerUpdate } from '../types/database';

export function usePlayers(teamId: string) {
  return useQuery({
    queryKey: playerKeys.list(teamId),
    queryFn: () => getPlayers(teamId),
    enabled: !!teamId,
  });
}

export function useCreatePlayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (player: PlayerInsert) => createPlayer(player),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: playerKeys.list(variables.team_id) });
    },
  });
}

export function useUpdatePlayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      playerId,
      teamId,
      updates,
    }: {
      playerId: string;
      teamId: string;
      updates: PlayerUpdate;
    }) => updatePlayer(playerId, teamId, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: playerKeys.list(variables.teamId) });
      queryClient.invalidateQueries({ queryKey: playerKeys.detail(variables.playerId) });
    },
  });
}

export function useDeletePlayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ playerId, teamId }: { playerId: string; teamId: string }) =>
      deletePlayer(playerId, teamId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: playerKeys.list(variables.teamId) });
    },
  });
}

export function useLinkPlayerParent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      teamId,
      playerId,
      parentId,
      relationship,
    }: {
      teamId: string;
      playerId: string;
      parentId: string;
      relationship: 'mother' | 'father' | 'guardian' | 'other';
    }) =>
      linkParentToPlayer(teamId, {
        player_id: playerId,
        parent_id: parentId,
        relationship,
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: playerKeys.list(variables.teamId) });
    },
  });
}

export function useUnlinkPlayerParent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      teamId,
      playerId,
      parentId,
    }: {
      teamId: string;
      playerId: string;
      parentId: string;
    }) => unlinkParentFromPlayer(teamId, playerId, parentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: playerKeys.list(variables.teamId) });
    },
  });
}
