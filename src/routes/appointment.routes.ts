import { Router } from 'express';
import { AppointmentController } from '../controllers/appointment.controller';
import { validate } from '../middlewares/validation.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { CreateAppointmentSchema, UpdateAppointmentSchema } from '../types/appointment.dto';

const router = Router();
const appointmentController = new AppointmentController();

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/appointments
 * @desc    Get all appointments (paginated, with filters)
 * @access  Private
 */
router.get('/', appointmentController.findAll);

/**
 * @route   GET /api/v1/appointments/:id
 * @desc    Get appointment by ID
 * @access  Private
 */
router.get('/:id', appointmentController.findById);

/**
 * @route   POST /api/v1/appointments
 * @desc    Create new appointment
 * @access  Private (Client can create for themselves, Admin for anyone)
 */
router.post('/', validate(CreateAppointmentSchema), appointmentController.create);

/**
 * @route   PUT /api/v1/appointments/:id
 * @desc    Update appointment
 * @access  Private
 */
router.put('/:id', validate(UpdateAppointmentSchema), appointmentController.update);

/**
 * @route   DELETE /api/v1/appointments/:id
 * @desc    Delete appointment
 * @access  Private (Admin only)
 */
router.delete('/:id', authorize('ADMIN'), appointmentController.delete);

/**
 * @route   PATCH /api/v1/appointments/:id/cancel
 * @desc    Cancel appointment
 * @access  Private
 */
router.patch('/:id/cancel', appointmentController.cancel);

export default router;
