import { Request, Response, NextFunction } from 'express';
import { ProfessionalService } from '../services/professional.service';
import { ResponseUtil } from '../utils/response.util';

const professionalService = new ProfessionalService();

export class ProfessionalController {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await professionalService.findAll(page, limit);
      return ResponseUtil.paginated(
        res,
        result.professionals,
        result.page,
        result.limit,
        result.total,
        'Professionals retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const professional = await professionalService.findById(req.params.id);
      return ResponseUtil.success(res, professional, 'Professional retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async findByUserId(req: Request, res: Response, next: NextFunction) {
    try {
      const professional = await professionalService.findByUserId(req.params.userId);
      return ResponseUtil.success(res, professional, 'Professional retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const professional = await professionalService.create(req.body);
      return ResponseUtil.created(res, professional, 'Professional created successfully');
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const professional = await professionalService.update(req.params.id, req.body);
      return ResponseUtil.success(res, professional, 'Professional updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await professionalService.delete(req.params.id);
      return ResponseUtil.success(res, result, 'Professional deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}
