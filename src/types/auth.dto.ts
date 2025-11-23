import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const RegisterSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['ADMIN', 'PROFESSIONAL', 'CLIENT']),
  // Professional fields (optional)
  professionalData: z.object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    cpf: z.string().regex(/^\d{11}$/, 'CPF must have 11 digits'),
    phone: z.string().min(10, 'Phone must be at least 10 characters'),
    specialization: z.string().min(3, 'Specialization is required'),
    license: z.string().min(3, 'License is required')
  }).optional(),
  // Client fields (optional)
  clientData: z.object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    cpf: z.string().regex(/^\d{11}$/, 'CPF must have 11 digits'),
    phone: z.string().min(10, 'Phone must be at least 10 characters'),
    birthDate: z.string().datetime('Invalid date format'),
    address: z.string().optional()
  }).optional()
}).refine(
  (data) => {
    if (data.role === 'PROFESSIONAL') return !!data.professionalData;
    if (data.role === 'CLIENT') return !!data.clientData;
    return true;
  },
  {
    message: 'Professional or Client data is required based on role'
  }
);

export type LoginDTO = z.infer<typeof LoginSchema>;
export type RegisterDTO = z.infer<typeof RegisterSchema>;
