import { z } from 'zod';

export const createTeamSchema = z.object({
  name: z
    .string()
    .min(2, 'Team name must be at least 2 characters')
    .max(50, 'Team name must be less than 50 characters'),
  sport: z.enum(['softball', 'baseball', 'soccer', 't-ball', 'lacrosse', 'basketball', 'other']),
  season: z.string().min(1, 'Please select a season'),
});

export const joinTeamSchema = z.object({
  inviteCode: z
    .string()
    .length(6, 'Invite code must be 6 characters')
    .toUpperCase(),
});

export const playerSchema = z.object({
  name: z
    .string()
    .min(2, 'Player name must be at least 2 characters')
    .max(50, 'Player name must be less than 50 characters'),
  jerseyNumber: z
    .string()
    .max(3, 'Jersey number must be less than 3 digits')
    .optional()
    .or(z.literal('')),
  position: z.string().optional(),
  dateOfBirth: z.string().optional(),
  notes: z.string().max(500, 'Notes must be less than 500 characters').optional(),
});

export type CreateTeamForm = z.infer<typeof createTeamSchema>;
export type JoinTeamForm = z.infer<typeof joinTeamSchema>;
export type PlayerForm = z.infer<typeof playerSchema>;