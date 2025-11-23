import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import professionalRoutes from './professional.routes';
import clientRoutes from './client.routes';
import scheduleRoutes from './schedule.routes';
import appointmentRoutes from './appointment.routes';

const router = Router();

// API routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/professionals', professionalRoutes);
router.use('/clients', clientRoutes);
router.use('/schedules', scheduleRoutes);
router.use('/appointments', appointmentRoutes);

export default router;
