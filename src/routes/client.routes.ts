import { Router } from 'express';
import { ClientController } from '../controllers/client.controller';
import { validate } from '../middlewares/validation.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { CreateClientSchema, UpdateClientSchema } from '../types/client.dto';

const router = Router();
const clientController = new ClientController();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/clients
 * @desc    Get all clients (paginated)
 * @access  Private (Admin and Professional)
 */
router.get('/', authorize('ADMIN', 'PROFESSIONAL'), clientController.findAll);

/**
 * @route   GET /api/v1/clients/:id
 * @desc    Get client by ID
 * @access  Private
 */
router.get('/:id', clientController.findById);

/**
 * @route   GET /api/v1/clients/user/:userId
 * @desc    Get client by user ID
 * @access  Private
 */
router.get('/user/:userId', clientController.findByUserId);

/**
 * @route   POST /api/v1/clients
 * @desc    Create new client
 * @access  Private (Admin only)
 */
router.post('/', authorize('ADMIN'), validate(CreateClientSchema), clientController.create);

/**
 * @route   PUT /api/v1/clients/:id
 * @desc    Update client
 * @access  Private (Admin or Client owner)
 */
router.put('/:id', validate(UpdateClientSchema), clientController.update);

/**
 * @route   DELETE /api/v1/clients/:id
 * @desc    Delete client
 * @access  Private (Admin only)
 */
router.delete('/:id', authorize('ADMIN'), clientController.delete);

export default router;
