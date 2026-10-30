import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { configureWebPush } from './config/webPush.js';
import rootRouter from './routes/index.js';
import { errorHandler } from './middlewares/errorMiddleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect Database & Push Config
connectDB();
configureWebPush();

// Middlewares
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    appName: 'DailyCampus University Management System',
    timestamp: new Date().toISOString(),
    version: '2.0.0 (TypeScript 6-Domain Architecture)',
  });
});

// Mount 6-Domain API Endpoints
app.use('/api', rootRouter);

// Global Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 DailyCampus Backend Server running on http://localhost:${PORT}`);
  console.log(`📱 Health Check: http://localhost:${PORT}/api/health`);
});
