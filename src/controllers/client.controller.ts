import { Request, Response, NextFunction } from 'express';
import { ClientService } from '../services/client.service';
import { ResponseUtil } from '../utils/response.util';

const clientService = new ClientService();

export class ClientController {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await clientService.findAll(page, limit);
      return ResponseUtil.paginated(
        res,
        result.clients,
        result.page,
        result.limit,
        result.total,
        'Clients retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const client = await clientService.findById(req.params.id);
      return ResponseUtil.success(res, client, 'Client retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async findByUserId(req: Request, res: Response, next: NextFunction) {
    try {
      const client = await clientService.findByUserId(req.params.userId);
      return ResponseUtil.success(res, client, 'Client retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const client = await clientService.create(req.body);
      return ResponseUtil.created(res, client, 'Client created successfully');
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const client = await clientService.update(req.params.id, req.body);
      return ResponseUtil.success(res, client, 'Client updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await clientService.delete(req.params.id);
      return ResponseUtil.success(res, result, 'Client deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}
