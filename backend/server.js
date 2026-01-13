// Wrap everything in an async function to handle the await properly
(async () => {
  const express = require('express');
  const cors = require('cors');
  const helmet = require('helmet');
  const rateLimit = require('express-rate-limit');
  require('dotenv').config();

  const db = require('./config/database');
  const errorHandler = require('./middleware/errorHandler');

  // Import routes
  const authRoutes = require('./routes/auth');
  const customerRoutes = require('./routes/customers');
  const prescriptionRoutes = require('./routes/prescriptions');
  const invoiceRoutes = require('./routes/invoices');
  const productRoutes = require('./routes/products');
  const settingsRoutes = require('./routes/settings');
  const branchRoutes = require('./routes/branches');
  const serviceRoutes = require('./routes/services');

  const app = express();
  const PORT = process.env.PORT || 3020;

  // Trust proxy for accurate IP detection when behind reverse proxy
  // Use a more secure configuration
  app.set('trust proxy', 1); // Trust only the first proxy

  // Security middleware
  app.use(helmet());
  // Configure CORS to allow multiple origins
  const corsOptions = {
    origin: '*', // Default for safety, will be overriden below
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  };

  if (process.env.NODE_ENV === 'development') {
    // In development, be more permissive
    corsOptions.origin = true; // Reflect origin
  } else {
    // In production, only allow production origin
    corsOptions.origin = process.env.FRONTEND_URL || 'https://eye2eye.webby.one';
  }

  app.use(cors(corsOptions));

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000 // limit each IP to 1000 requests per windowMs
  });
  app.use(limiter);

  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Test database connection
  try {
    await db.execute('SELECT 1');
    console.log('Connected to MySQL database');
  } catch (err) {
    console.error('Database connection failed:', err);
    process.exit(1);
  }

  // Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/customers', customerRoutes);
  app.use('/api/prescriptions', prescriptionRoutes);
  app.use('/api/invoices', invoiceRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/branches', branchRoutes);
  app.use('/api/services', serviceRoutes);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.status(200).json({
      success: true,
      status: 'OK',
      message: 'Eye2Eye Backend API is running',
      timestamp: new Date().toISOString()
    });
  });

  // Error handling middleware
  app.use(errorHandler);

  // Start server
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api`);
  });
})();
