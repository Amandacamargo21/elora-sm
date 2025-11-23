import { Router } from 'express';
import { ProfessionalController } from '../controllers/professional.controller';
import { validate } from '../middlewares/validation.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { CreateProfessionalSchema, UpdateProfessionalSchema } from '../types/professional.dto';

const router = Router();
const professionalController = new ProfessionalController();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/professionals
 * @desc    Get all professionals (paginated)
 * @access  Private
 */
router.get('/', professionalController.findAll);

/**
 * @route   GET /api/v1/professionals/:id
 * @desc    Get professional by ID
 * @access  Private
 */
router.get('/:id', professionalController.findById);

/**
 * @route   GET /api/v1/professionals/user/:userId
 * @desc    Get professional by user ID
 * @access  Private
 */
router.get('/user/:userId', professionalController.findByUserId);

/**
 * @route   POST /api/v1/professionals
 * @desc    Create new professional
 * @access  Private (Admin only)
 */
router.post(
  '/',
  authorize('ADMIN'),
  validate(CreateProfessionalSchema),
  professionalController.create
);

/**
 * @route   PUT /api/v1/professionals/:id
 * @desc    Update professional
 * @access  Private (Admin or Professional owner)
 */
router.put('/:id', validate(UpdateProfessionalSchema), professionalController.update);

/**
 * @route   DELETE /api/v1/professionals/:id
 * @desc    Delete professional
 * @access  Private (Admin only)
 */
router.delete('/:id', authorize('ADMIN'), professionalController.delete);

export default router;
