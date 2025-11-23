import prisma from '../config/database';
import { LoginDTO, RegisterDTO } from '../types/auth.dto';
import { PasswordUtil } from '../utils/password.util';
import { JwtUtil } from '../utils/jwt.util';
import { UnauthorizedError, ConflictError, ValidationError } from '../utils/error.util';

export class AuthService {
  async login(data: LoginDTO) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: {
        professional: true,
        client: true
      }
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!user.active) {
      throw new UnauthorizedError('User account is inactive');
    }

    const isPasswordValid = await PasswordUtil.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = JwtUtil.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    const { password, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token
    };
  }

  async register(data: RegisterDTO) {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email }
    });

    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    // Hash password
    const hashedPassword = await PasswordUtil.hash(data.password);

    // Create user and related data in transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          role: data.role
        }
      });

      // Create professional if role is PROFESSIONAL
      if (data.role === 'PROFESSIONAL' && data.professionalData) {
        // Check if CPF already exists
        const existingCpf = await tx.professional.findUnique({
          where: { cpf: data.professionalData.cpf }
        });

        if (existingCpf) {
          throw new ConflictError('CPF already registered');
        }

        const professional = await tx.professional.create({
          data: {
            userId: user.id,
            name: data.professionalData.name,
            cpf: data.professionalData.cpf,
            phone: data.professionalData.phone,
            specialization: data.professionalData.specialization,
            license: data.professionalData.license
          }
        });

        return { user, professional };
      }

      // Create client if role is CLIENT
      if (data.role === 'CLIENT' && data.clientData) {
        // Check if CPF already exists
        const existingCpf = await tx.client.findUnique({
          where: { cpf: data.clientData.cpf }
        });

        if (existingCpf) {
          throw new ConflictError('CPF already registered');
        }

        const client = await tx.client.create({
          data: {
            userId: user.id,
            name: data.clientData.name,
            cpf: data.clientData.cpf,
            phone: data.clientData.phone,
            birthDate: new Date(data.clientData.birthDate),
            address: data.clientData.address
          }
        });

        return { user, client };
      }

      return { user };
    });

    const token = JwtUtil.generateToken({
      userId: result.user.id,
      email: result.user.email,
      role: result.user.role
    });

    const { password, ...userWithoutPassword } = result.user;

    return {
      user: userWithoutPassword,
      token
    };
  }
}
