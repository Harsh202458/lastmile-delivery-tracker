import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import authRoutes from './modules/auth/auth.routes';
import zoneRoutes from './modules/zones/zone.routes';
import rateCardRoutes from './modules/ratecards/ratecard.routes';
import agentRoutes from './modules/agents/agent.routes';
import orderRoutes from './modules/orders/order.routes';
import trackingRoutes from './modules/tracking/tracking.routes';
import rescheduleRoutes from './modules/reschedule/reschedule.routes';
import adminRoutes from './modules/admin/admin.routes';
import { errorHandler } from './middleware/error.middleware';

dotenv.config();

const app = express();

// Middlewares
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Last-Mile Delivery Tracker API',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/zones', zoneRoutes);
app.use('/api/ratecards', rateCardRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/reschedules', rescheduleRoutes);
app.use('/api/admin', adminRoutes);

// Error Handler
app.use(errorHandler);

export default app;
