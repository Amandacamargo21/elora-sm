import { Request, Response, NextFunction } from 'express';
import { AppointmentService } from '../services/appointment.service';
import { ResponseUtil } from '../utils/response.util';

const appointmentService = new AppointmentService();

export class AppointmentController {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const filters = {
        clientId: req.query.clientId as string,
        professionalId: req.query.professionalId as string,
        status: req.query.status as string,
        date: req.query.date as string
      };

      const result = await appointmentService.findAll(page, limit, filters);
      return ResponseUtil.paginated(
        res,
        result.appointments,
        result.page,
        result.limit,
        result.total,
        'Appointments retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const appointment = await appointmentService.findById(req.params.id);
      return ResponseUtil.success(res, appointment, 'Appointment retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const appointment = await appointmentService.create(req.body);
      return ResponseUtil.created(res, appointment, 'Appointment created successfully');
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const appointment = await appointmentService.update(req.params.id, req.body);
      return ResponseUtil.success(res, appointment, 'Appointment updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await appointmentService.delete(req.params.id);
      return ResponseUtil.success(res, result, 'Appointment deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async cancel(req: Request, res: Response, next: NextFunction) {
    try {
      const appointment = await appointmentService.cancel(req.params.id);
      return ResponseUtil.success(res, appointment, 'Appointment cancelled successfully');
    } catch (error) {
      next(error);
    }
  }
}
