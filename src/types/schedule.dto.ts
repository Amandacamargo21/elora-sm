import { z } from 'zod';

export const CreateScheduleSchema = z.object({
  professionalId: z.string().uuid('Invalid professional ID'),
  dayOfWeek: z.number().min(0).max(6, 'Day of week must be between 0-6'),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)'),
  active: z.boolean().optional()
});

export const UpdateScheduleSchema = z.object({
  dayOfWeek: z.number().min(0).max(6, 'Day of week must be between 0-6').optional(),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)').optional(),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)').optional(),
  active: z.boolean().optional()
});

export type CreateScheduleDTO = z.infer<typeof CreateScheduleSchema>;
export type UpdateScheduleDTO = z.infer<typeof UpdateScheduleSchema>;
