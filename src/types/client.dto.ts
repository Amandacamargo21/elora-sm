import { z } from 'zod';

export const CreateClientSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  name: z.string().min(3, 'Name must be at least 3 characters'),
  cpf: z.string().regex(/^\d{11}$/, 'CPF must have 11 digits'),
  phone: z.string().min(10, 'Phone must be at least 10 characters'),
  birthDate: z.string().datetime('Invalid date format'),
  address: z.string().optional()
});

export const UpdateClientSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').optional(),
  phone: z.string().min(10, 'Phone must be at least 10 characters').optional(),
  birthDate: z.string().datetime('Invalid date format').optional(),
  address: z.string().optional()
});

export type CreateClientDTO = z.infer<typeof CreateClientSchema>;
export type UpdateClientDTO = z.infer<typeof UpdateClientSchema>;
