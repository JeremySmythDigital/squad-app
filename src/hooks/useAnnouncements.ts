import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  markAnnouncementRead,
  getAnnouncementReads,
  announcementKeys,
} from '../api/announcements';
import type { AnnouncementInsert, AnnouncementUpdate } from '../types/database';

export function useAnnouncements(teamId: string, userId?: string) {
  return useQuery({
    queryKey: announcementKeys.list(teamId),
    queryFn: () => getAnnouncements(teamId, userId),
    enabled: !!teamId,
  });
}

export function useAnnouncement(announcementId: string, userId?: string) {
  return useQuery({
    queryKey: announcementKeys.detail(announcementId),
    queryFn: () => getAnnouncement(announcementId, userId),
    enabled: !!announcementId,
  });
}

export function useAnnouncementReads(announcementId: string) {
  return useQuery({
    queryKey: announcementKeys.reads(announcementId),
    queryFn: () => getAnnouncementReads(announcementId),
    enabled: !!announcementId,
  });
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (announcement: AnnouncementInsert) => createAnnouncement(announcement),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: announcementKeys.list(variables.team_id) });
    },
  });
}

export function useUpdateAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      announcementId,
      teamId,
      updates,
    }: {
      announcementId: string;
      teamId: string;
      updates: AnnouncementUpdate;
    }) => updateAnnouncement(announcementId, teamId, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: announcementKeys.list(variables.teamId) });
      queryClient.invalidateQueries({ queryKey: announcementKeys.detail(variables.announcementId) });
    },
  });
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ announcementId, teamId }: { announcementId: string; teamId: string }) =>
      deleteAnnouncement(announcementId, teamId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: announcementKeys.list(variables.teamId) });
    },
  });
}

export function useMarkAnnouncementRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ announcementId, userId }: { announcementId: string; userId: string }) =>
      markAnnouncementRead(announcementId, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: announcementKeys.detail(variables.announcementId) });
      queryClient.invalidateQueries({ queryKey: announcementKeys.reads(variables.announcementId) });
    },
  });
}