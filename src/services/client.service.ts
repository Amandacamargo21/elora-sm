import prisma from '../config/database';
import { CreateClientDTO, UpdateClientDTO } from '../types/client.dto';
import { NotFoundError, ConflictError } from '../utils/error.util';

export class ClientService {
  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [clients, total] = await Promise.all([
      prisma.client.findMany({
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
      prisma.client.count()
    ]);

    return { clients, total, page, limit };
  }

  async findById(id: string) {
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            active: true
          }
        },
        appointments: {
          include: {
            professional: {
              select: {
                id: true,
                name: true,
                specialization: true
              }
            }
          }
        }
      }
    });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    return client;
  }

  async findByUserId(userId: string) {
    const client = await prisma.client.findUnique({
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

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    return client;
  }

  async create(data: CreateClientDTO) {
    // Check if CPF already exists
    const existingCpf = await prisma.client.findUnique({
      where: { cpf: data.cpf }
    });

    if (existingCpf) {
      throw new ConflictError('CPF already registered');
    }

    const client = await prisma.client.create({
      data: {
        ...data,
        birthDate: new Date(data.birthDate)
      },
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

    return client;
  }

  async update(id: string, data: UpdateClientDTO) {
    const existingClient = await prisma.client.findUnique({
      where: { id }
    });

    if (!existingClient) {
      throw new NotFoundError('Client not found');
    }

    const updateData: any = { ...data };

    if (data.birthDate) {
      updateData.birthDate = new Date(data.birthDate);
    }

    const client = await prisma.client.update({
      where: { id },
      data: updateData,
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

    return client;
  }

  async delete(id: string) {
    const client = await prisma.client.findUnique({
      where: { id }
    });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    await prisma.client.delete({
      where: { id }
    });

    return { message: 'Client deleted successfully' };
  }
}
