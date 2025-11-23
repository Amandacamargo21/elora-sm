import prisma from '../config/database';
import { CreateScheduleDTO, UpdateScheduleDTO } from '../types/schedule.dto';
import { NotFoundError, ConflictError } from '../utils/error.util';

export class ScheduleService {
  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [schedules, total] = await Promise.all([
      prisma.schedule.findMany({
        skip,
        take: limit,
        include: {
          professional: {
            select: {
              id: true,
              name: true,
              specialization: true
            }
          }
        },
        orderBy: { dayOfWeek: 'asc' }
      }),
      prisma.schedule.count()
    ]);

    return { schedules, total, page, limit };
  }

  async findById(id: string) {
    const schedule = await prisma.schedule.findUnique({
      where: { id },
      include: {
        professional: {
          select: {
            id: true,
            name: true,
            specialization: true
          }
        }
      }
    });

    if (!schedule) {
      throw new NotFoundError('Schedule not found');
    }

    return schedule;
  }

  async findByProfessional(professionalId: string) {
    const schedules = await prisma.schedule.findMany({
      where: { professionalId },
      orderBy: { dayOfWeek: 'asc' }
    });

    return schedules;
  }

  async create(data: CreateScheduleDTO) {
    // Check if professional exists
    const professional = await prisma.professional.findUnique({
      where: { id: data.professionalId }
    });

    if (!professional) {
      throw new NotFoundError('Professional not found');
    }

    // Check for conflicts with existing schedules
    const conflictingSchedule = await prisma.schedule.findFirst({
      where: {
        professionalId: data.professionalId,
        dayOfWeek: data.dayOfWeek,
        active: true,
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

    if (conflictingSchedule) {
      throw new ConflictError('Schedule conflicts with existing schedule');
    }

    const schedule = await prisma.schedule.create({
      data,
      include: {
        professional: {
          select: {
            id: true,
            name: true,
            specialization: true
          }
        }
      }
    });

    return schedule;
  }

  async update(id: string, data: UpdateScheduleDTO) {
    const existingSchedule = await prisma.schedule.findUnique({
      where: { id }
    });

    if (!existingSchedule) {
      throw new NotFoundError('Schedule not found');
    }

    // Check for conflicts if times are being updated
    if (data.startTime || data.endTime || data.dayOfWeek !== undefined) {
      const startTime = data.startTime || existingSchedule.startTime;
      const endTime = data.endTime || existingSchedule.endTime;
      const dayOfWeek = data.dayOfWeek ?? existingSchedule.dayOfWeek;

      const conflictingSchedule = await prisma.schedule.findFirst({
        where: {
          id: { not: id },
          professionalId: existingSchedule.professionalId,
          dayOfWeek,
          active: true,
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

      if (conflictingSchedule) {
        throw new ConflictError('Schedule conflicts with existing schedule');
      }
    }

    const schedule = await prisma.schedule.update({
      where: { id },
      data,
      include: {
        professional: {
          select: {
            id: true,
            name: true,
            specialization: true
          }
        }
      }
    });

    return schedule;
  }

  async delete(id: string) {
    const schedule = await prisma.schedule.findUnique({
      where: { id }
    });

    if (!schedule) {
      throw new NotFoundError('Schedule not found');
    }

    await prisma.schedule.delete({
      where: { id }
    });

    return { message: 'Schedule deleted successfully' };
  }
}
