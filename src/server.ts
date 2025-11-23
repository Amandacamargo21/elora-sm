import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import routes from './routes';
import { errorHandler, notFound } from './middlewares/error.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const API_PREFIX = process.env.API_PREFIX || '/api/v1';

// Middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging in development
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Clínica Backend API is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Clínica Backend API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      health: '/health',
      api: API_PREFIX,
      docs: {
        auth: `${API_PREFIX}/auth`,
        users: `${API_PREFIX}/users`,
        professionals: `${API_PREFIX}/professionals`,
        clients: `${API_PREFIX}/clients`,
        schedules: `${API_PREFIX}/schedules`,
        appointments: `${API_PREFIX}/appointments`
      }
    }
  });
});

// API v1 routes
app.use(API_PREFIX, routes);

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   🏥 Clínica Backend API               ║
╠════════════════════════════════════════╣
║   Environment: ${process.env.NODE_ENV || 'development'.padEnd(21)}║
║   Port: ${PORT.toString().padEnd(31)}║
║   API: ${API_PREFIX.padEnd(32)}║
╚════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received. Shutting down gracefully...');
  process.exit(0);
});

export default app;
