const mongoose = require('mongoose');
const env = require('./env');
const memoryStore = require('../models/memoryStore');

let isMongoConnected = false;
let usingMemoryFallback = false;

const connectDB = async () => {
  try {
    mongoose.set('strictQuery', false);
    const conn = await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 2000,
    });
    isMongoConnected = true;
    usingMemoryFallback = false;
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    isMongoConnected = false;
    usingMemoryFallback = true;
    console.warn(`[Database] MongoDB not reachable at ${env.MONGODB_URI}. Initializing high-performance in-memory database fallback.`);
  }
};

const getDBStatus = () => {
  return {
    isMongoConnected,
    usingMemoryFallback,
    ready: true,
  };
};

module.exports = {
  connectDB,
  getDBStatus,
  memoryStore,
};
