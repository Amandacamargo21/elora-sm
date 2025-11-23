import { z } from 'zod';

export const CreateAppointmentSchema = z.object({
  clientId: z.string().uuid('Invalid client ID'),
  professionalId: z.string().uuid('Invalid professional ID'),
  date: z.string().datetime('Invalid date format'),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)'),
  notes: z.string().optional()
});

export const UpdateAppointmentSchema = z.object({
  date: z.string().datetime('Invalid date format').optional(),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)').optional(),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)').optional(),
  status: z.enum(['SCHEDULED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW']).optional(),
  notes: z.string().optional()
});

export type CreateAppointmentDTO = z.infer<typeof CreateAppointmentSchema>;
export type UpdateAppointmentDTO = z.infer<typeof UpdateAppointmentSchema>;
