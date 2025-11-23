import { Router } from 'express';
import { ScheduleController } from '../controllers/schedule.controller';
import { validate } from '../middlewares/validation.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { CreateScheduleSchema, UpdateScheduleSchema } from '../types/schedule.dto';

const router = Router();
const scheduleController = new ScheduleController();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/schedules
 * @desc    Get all schedules (paginated)
 * @access  Private
 */
router.get('/', scheduleController.findAll);

/**
 * @route   GET /api/v1/schedules/:id
 * @desc    Get schedule by ID
 * @access  Private
 */
router.get('/:id', scheduleController.findById);

/**
 * @route   GET /api/v1/schedules/professional/:professionalId
 * @desc    Get schedules by professional ID
 * @access  Private
 */
router.get('/professional/:professionalId', scheduleController.findByProfessional);

/**
 * @route   POST /api/v1/schedules
 * @desc    Create new schedule
 * @access  Private (Admin and Professional)
 */
router.post(
  '/',
  authorize('ADMIN', 'PROFESSIONAL'),
  validate(CreateScheduleSchema),
  scheduleController.create
);

/**
 * @route   PUT /api/v1/schedules/:id
 * @desc    Update schedule
 * @access  Private (Admin and Professional)
 */
router.put(
  '/:id',
  authorize('ADMIN', 'PROFESSIONAL'),
  validate(UpdateScheduleSchema),
  scheduleController.update
);

/**
 * @route   DELETE /api/v1/schedules/:id
 * @desc    Delete schedule
 * @access  Private (Admin and Professional)
 */
router.delete('/:id', authorize('ADMIN', 'PROFESSIONAL'), scheduleController.delete);

export default router;
