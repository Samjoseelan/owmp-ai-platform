const mongoose = require('mongoose');
const logger = require('../utils/logger');
const createIndexes = require('./indexes');

const connectDB = async () => {
  // Disable buffering so that operations fail fast if DB is down
  mongoose.set('bufferCommands', false);
  
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);
    // Create indexes after connection
    await createIndexes();
  } catch (error) {
    logger.error(`❌ MongoDB Error: ${error.message}`);
    logger.info('⚠️ Continuing in mock mode (DB features will be limited)');
  }
};

module.exports = connectDB;
