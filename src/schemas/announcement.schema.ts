import { z } from 'zod';

export const announcementSchema = z.object({
  title: z
    .string()
    .min(2, 'Title must be at least 2 characters')
    .max(100, 'Title must be less than 100 characters'),
  body: z
    .string()
    .min(1, 'Announcement body is required')
    .max(5000, 'Body must be less than 5000 characters'),
  priority: z.boolean(),
});

export type AnnouncementForm = z.infer<typeof announcementSchema>;