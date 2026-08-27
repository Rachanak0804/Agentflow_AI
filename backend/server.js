const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');

const env = require('./src/config/env');
const { connectDB } = require('./src/config/db');
const { initSocket } = require('./src/config/socket');
const errorHandler = require('./src/middleware/errorHandler');

// Route imports
const healthRoutes = require('./src/routes/healthRoutes');
const authRoutes = require('./src/routes/authRoutes');
const workflowRoutes = require('./src/routes/workflowRoutes');
const executionRoutes = require('./src/routes/executionRoutes');
const integrationRoutes = require('./src/routes/integrationRoutes');
const notificationRoutes = require('./src/routes/notificationRoutes');

const app = express();
const server = http.createServer(app);

// Initialize WebSockets
initSocket(server, env.CLIENT_URL);

// Connect to Database (with in-memory fallback)
connectDB();

// Global Middleware Pipeline
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(compression());
app.use(morgan('dev'));
app.use(cors({
  origin: [env.CLIENT_URL, 'http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Mount API Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/notifications', notificationRoutes);

// Root Catch-All
app.get('/', (req, res) => {
  res.json({
    name: 'Agentflow_AI Orchestration API',
    status: 'online',
    version: '1.0.0',
    documentation: '/api/health',
  });
});

// Centralized Error Handler
app.use(errorHandler);

// Start Server
const PORT = env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 Agentflow_AI Backend API running on port ${PORT}`);
  console.log(`📡 WebSocket server active on port ${PORT}`);
  console.log(`🔒 Environment: ${env.NODE_ENV}`);
  console.log(`=================================================`);
});

// Graceful Shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Process terminated.');
  });
});
