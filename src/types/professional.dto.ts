import { z } from 'zod';

export const CreateProfessionalSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  name: z.string().min(3, 'Name must be at least 3 characters'),
  cpf: z.string().regex(/^\d{11}$/, 'CPF must have 11 digits'),
  phone: z.string().min(10, 'Phone must be at least 10 characters'),
  specialization: z.string().min(3, 'Specialization is required'),
  license: z.string().min(3, 'License is required')
});

export const UpdateProfessionalSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').optional(),
  phone: z.string().min(10, 'Phone must be at least 10 characters').optional(),
  specialization: z.string().min(3, 'Specialization is required').optional(),
  license: z.string().min(3, 'License is required').optional()
});

export type CreateProfessionalDTO = z.infer<typeof CreateProfessionalSchema>;
export type UpdateProfessionalDTO = z.infer<typeof UpdateProfessionalSchema>;
