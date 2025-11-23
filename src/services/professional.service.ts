import prisma from '../config/database';
import { CreateProfessionalDTO, UpdateProfessionalDTO } from '../types/professional.dto';
import { NotFoundError, ConflictError } from '../utils/error.util';

export class ProfessionalService {
  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [professionals, total] = await Promise.all([
      prisma.professional.findMany({
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              active: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.professional.count()
    ]);

    return { professionals, total, page, limit };
  }

  async findById(id: string) {
    const professional = await prisma.professional.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            active: true
          }
        },
        schedules: true,
        appointments: {
          include: {
            client: {
              select: {
                id: true,
                name: true,
                phone: true
              }
            }
          }
        }
      }
    });

    if (!professional) {
      throw new NotFoundError('Professional not found');
    }

    return professional;
  }

  async findByUserId(userId: string) {
    const professional = await prisma.professional.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            active: true
          }
        }
      }
    });

    if (!professional) {
      throw new NotFoundError('Professional not found');
    }

    return professional;
  }

  async create(data: CreateProfessionalDTO) {
    // Check if CPF already exists
    const existingCpf = await prisma.professional.findUnique({
      where: { cpf: data.cpf }
    });

    if (existingCpf) {
      throw new ConflictError('CPF already registered');
    }

    // Check if license already exists
    const existingLicense = await prisma.professional.findUnique({
      where: { license: data.license }
    });

    if (existingLicense) {
      throw new ConflictError('License already registered');
    }

    const professional = await prisma.professional.create({
      data,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            active: true
          }
        }
      }
    });

    return professional;
  }

  async update(id: string, data: UpdateProfessionalDTO) {
    const existingProfessional = await prisma.professional.findUnique({
      where: { id }
    });

    if (!existingProfessional) {
      throw new NotFoundError('Professional not found');
    }

    if (data.license && data.license !== existingProfessional.license) {
      const licenseExists = await prisma.professional.findUnique({
        where: { license: data.license }
      });

      if (licenseExists) {
        throw new ConflictError('License already registered');
      }
    }

    const professional = await prisma.professional.update({
      where: { id },
      data,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            active: true
          }
        }
      }
    });

    return professional;
  }

  async delete(id: string) {
    const professional = await prisma.professional.findUnique({
      where: { id }
    });

    if (!professional) {
      throw new NotFoundError('Professional not found');
    }

    await prisma.professional.delete({
      where: { id }
    });

    return { message: 'Professional deleted successfully' };
  }
}
