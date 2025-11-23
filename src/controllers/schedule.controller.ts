import { Request, Response, NextFunction } from 'express';
import { ScheduleService } from '../services/schedule.service';
import { ResponseUtil } from '../utils/response.util';

const scheduleService = new ScheduleService();

export class ScheduleController {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await scheduleService.findAll(page, limit);
      return ResponseUtil.paginated(
        res,
        result.schedules,
        result.page,
        result.limit,
        result.total,
        'Schedules retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const schedule = await scheduleService.findById(req.params.id);
      return ResponseUtil.success(res, schedule, 'Schedule retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async findByProfessional(req: Request, res: Response, next: NextFunction) {
    try {
      const schedules = await scheduleService.findByProfessional(req.params.professionalId);
      return ResponseUtil.success(res, schedules, 'Schedules retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const schedule = await scheduleService.create(req.body);
      return ResponseUtil.created(res, schedule, 'Schedule created successfully');
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const schedule = await scheduleService.update(req.params.id, req.body);
      return ResponseUtil.success(res, schedule, 'Schedule updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await scheduleService.delete(req.params.id);
      return ResponseUtil.success(res, result, 'Schedule deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}
