// server.js
// KaryaVaani (कार्यवाणी) — Master Full-Stack Application Server

require('dotenv').config();
const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const WebSocket = require('ws');
const geminiLiveService = require('./src/services/geminiLiveService');

const { initSchema } = require('./src/db/database');
const { errorHandler, notFoundHandler } = require('./src/middleware/errorHandler');

// Route imports
const authRoutes = require('./src/routes/authRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const conversationRoutes = require('./src/routes/conversationRoutes');
const requestRoutes = require('./src/routes/requestRoutes');
const activityRoutes = require('./src/routes/activityRoutes');
const knowledgeRoutes = require('./src/routes/knowledgeRoutes');
const voiceRoutes = require('./src/routes/voiceRoutes');

// Initialize database schema and default seeds
initSchema();

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// Security & Parsing Middleware (Configured Origin Allowlist)
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  process.env.APP_URL
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow non-browser agents, same-origin, mobile WebView (null / file://), and allowlisted origins
    if (!origin || allowedOrigins.includes(origin) || origin === 'null') {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy: Access denied for origin ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate Limiter on API Endpoints
const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 mins
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '300', 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests from this IP. Please try again after a few minutes.'
  }
});
app.use('/api', apiLimiter);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    platform: 'KaryaVaani (कार्यवाणी) 2.0',
    tagline: 'Your Voice. Your Actions.',
    timestamp: new Date().toISOString(),
    database: process.env.DB_TYPE || 'sqlite',
    aiProvider: process.env.AI_PROVIDER || 'mock'
  });
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/voice', voiceRoutes);

// Static Asset Serving
// Serves public directory, and also root folder for existing index.html
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(__dirname));

// Single Page Application Fallback
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return notFoundHandler(req, res);
  }
  const publicIndex = path.join(__dirname, 'public', 'index.html');
  const rootIndex = path.join(__dirname, 'index.html');
  const fs = require('fs');
  if (fs.existsSync(publicIndex)) {
    res.sendFile(publicIndex);
  } else {
    res.sendFile(rootIndex);
  }
});

// Centralized Error Handling
app.use(errorHandler);

// HTTP & WebSocket Server Setup
const server = http.createServer(app);
app.server = server;

// Attach Secure WebSocket Server for Gemini Multimodal Live API
const wss = new WebSocket.Server({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  try {
    const { pathname } = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    const origin = request.headers.origin;

    // Check origin against CORS allowlist (allow null for mobile WebView / local tools)
    if (origin && !allowedOrigins.includes(origin) && origin !== 'null') {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      socket.destroy();
      return;
    }

    if (pathname === '/api/voice/live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  } catch (err) {
    socket.destroy();
  }
});

wss.on('connection', (ws, req) => {
  geminiLiveService.handleConnection(ws, req);
});

// Start Server if not imported by test suite
if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`================================================================`);
    console.log(`🔮 KaryaVaani (कार्यवाणी) Universal Voice-to-Action Server`);
    console.log(`   Host: http://${HOST}:${PORT}`);
    console.log(`   URL: http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/api/health`);
    console.log(`   Gemini Live WebSocket: ws://localhost:${PORT}/api/voice/live`);
    console.log(`   API Categories: http://localhost:${PORT}/api/categories`);
    console.log(`================================================================`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Please use a different port in .env.`);
    } else {
      console.error('❌ Server error:', err.message);
    }
  });
}

module.exports = app;
