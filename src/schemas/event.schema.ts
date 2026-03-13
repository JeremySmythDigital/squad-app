import { z } from 'zod';

export const eventSchema = z.object({
  title: z
    .string()
    .min(2, 'Title must be at least 2 characters')
    .max(100, 'Title must be less than 100 characters'),
  type: z.enum(['game', 'practice', 'other']),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().optional(),
  location: z.string().optional(),
  locationUrl: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  opponent: z.string().max(100, 'Opponent must be less than 100 characters').optional(),
  notes: z.string().max(1000, 'Notes must be less than 1000 characters').optional(),
  rsvpDeadline: z.string().optional(),
});

export type EventForm = z.infer<typeof eventSchema>;
