import prisma from '../config/database';
import { CreateAppointmentDTO, UpdateAppointmentDTO } from '../types/appointment.dto';
import { NotFoundError, ConflictError, ValidationError } from '../utils/error.util';

export class AppointmentService {
  async findAll(page: number = 1, limit: number = 10, filters?: any) {
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filters?.clientId) {
      where.clientId = filters.clientId;
    }

    if (filters?.professionalId) {
      where.professionalId = filters.professionalId;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.date) {
      where.date = {
        gte: new Date(filters.date),
        lt: new Date(new Date(filters.date).getTime() + 24 * 60 * 60 * 1000)
      };
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        skip,
        take: limit,
        where,
        include: {
          client: {
            select: {
              id: true,
              name: true,
              phone: true
            }
          },
          professional: {
            select: {
              id: true,
              name: true,
              specialization: true
            }
          }
        },
        orderBy: { date: 'desc' }
      }),
      prisma.appointment.count({ where })
    ]);

    return { appointments, total, page, limit };
  }

  async findById(id: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            phone: true,
            cpf: true
          }
        },
        professional: {
          select: {
            id: true,
            name: true,
            specialization: true,
            license: true
          }
        }
      }
    });

    if (!appointment) {
      throw new NotFoundError('Appointment not found');
    }

    return appointment;
  }

  async create(data: CreateAppointmentDTO) {
    // Verify client exists
    const client = await prisma.client.findUnique({
      where: { id: data.clientId }
    });

    if (!client) {
      throw new NotFoundError('Client not found');
    }

    // Verify professional exists
    const professional = await prisma.professional.findUnique({
      where: { id: data.professionalId }
    });

    if (!professional) {
      throw new NotFoundError('Professional not found');
    }

    const appointmentDate = new Date(data.date);
    const dayOfWeek = appointmentDate.getDay();

    // Check if professional has schedule for this day and time
    const schedule = await prisma.schedule.findFirst({
      where: {
        professionalId: data.professionalId,
        dayOfWeek,
        active: true,
        startTime: { lte: data.startTime },
        endTime: { gte: data.endTime }
      }
    });

    if (!schedule) {
      throw new ValidationError('Professional is not available at this time');
    }

    // Check for conflicting appointments
    const conflictingAppointment = await prisma.appointment.findFirst({
      where: {
        professionalId: data.professionalId,
        date: appointmentDate,
        status: { notIn: ['CANCELLED', 'NO_SHOW'] },
        OR: [
          {
            AND: [
              { startTime: { lte: data.startTime } },
              { endTime: { gt: data.startTime } }
            ]
          },
          {
            AND: [
              { startTime: { lt: data.endTime } },
              { endTime: { gte: data.endTime } }
            ]
          },
          {
            AND: [
              { startTime: { gte: data.startTime } },
              { endTime: { lte: data.endTime } }
            ]
          }
        ]
      }
    });

    if (conflictingAppointment) {
      throw new ConflictError('This time slot is already booked');
    }

    const appointment = await prisma.appointment.create({
      data: {
        ...data,
        date: appointmentDate
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            phone: true
          }
        },
        professional: {
          select: {
            id: true,
            name: true,
            specialization: true
          }
        }
      }
    });

    return appointment;
  }

  async update(id: string, data: UpdateAppointmentDTO) {
    const existingAppointment = await prisma.appointment.findUnique({
      where: { id }
    });

    if (!existingAppointment) {
      throw new NotFoundError('Appointment not found');
    }

    // If updating date or time, check for conflicts
    if (data.date || data.startTime || data.endTime) {
      const appointmentDate = data.date ? new Date(data.date) : existingAppointment.date;
      const startTime = data.startTime || existingAppointment.startTime;
      const endTime = data.endTime || existingAppointment.endTime;

      const conflictingAppointment = await prisma.appointment.findFirst({
        where: {
          id: { not: id },
          professionalId: existingAppointment.professionalId,
          date: appointmentDate,
          status: { notIn: ['CANCELLED', 'NO_SHOW'] },
          OR: [
            {
              AND: [
                { startTime: { lte: startTime } },
                { endTime: { gt: startTime } }
              ]
            },
            {
              AND: [
                { startTime: { lt: endTime } },
                { endTime: { gte: endTime } }
              ]
            },
            {
              AND: [
                { startTime: { gte: startTime } },
                { endTime: { lte: endTime } }
              ]
            }
          ]
        }
      });

      if (conflictingAppointment) {
        throw new ConflictError('This time slot is already booked');
      }
    }

    const updateData: any = { ...data };

    if (data.date) {
      updateData.date = new Date(data.date);
    }

    const appointment = await prisma.appointment.update({
      where: { id },
      data: updateData,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            phone: true
          }
        },
        professional: {
          select: {
            id: true,
            name: true,
            specialization: true
          }
        }
      }
    });

    return appointment;
  }

  async delete(id: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id }
    });

    if (!appointment) {
      throw new NotFoundError('Appointment not found');
    }

    await prisma.appointment.delete({
      where: { id }
    });

    return { message: 'Appointment deleted successfully' };
  }

  async cancel(id: string) {
    const appointment = await prisma.appointment.findUnique({
      where: { id }
    });

    if (!appointment) {
      throw new NotFoundError('Appointment not found');
    }

    if (appointment.status === 'CANCELLED') {
      throw new ValidationError('Appointment is already cancelled');
    }

    if (appointment.status === 'COMPLETED') {
      throw new ValidationError('Cannot cancel a completed appointment');
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            phone: true
          }
        },
        professional: {
          select: {
            id: true,
            name: true,
            specialization: true
          }
        }
      }
    });

    return updated;
  }
}
