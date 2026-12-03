import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const binaryCacheDir = path.resolve(__dirname, '../../.mongodb-binaries');

let memoryServer = null;
let dbStatus = {
  connected: false,
  mode: 'disconnected',
  uri: '',
};

export async function connectDatabase() {
  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 2500,
    });
    dbStatus = {
      connected: true,
      mode: 'mongodb',
      uri: env.mongodbUri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'),
    };
    console.log(`[DB] Connected to MongoDB (${dbStatus.mode})`);
    return dbStatus;
  } catch (err) {
    if (!env.useInMemoryDb) {
      throw err;
    }
    console.warn(
      `[DB] Primary MongoDB not reachable (${err.message}). Starting MongoMemoryServer for local development...`
    );
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      binary: {
        downloadDir: binaryCacheDir,
      },
    });
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    dbStatus = {
      connected: true,
      mode: 'mongodb-memory-server',
      uri: memUri,
    };
    console.log('[DB] Connected to MongoMemoryServer');
    return dbStatus;
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  dbStatus = { connected: false, mode: 'disconnected', uri: '' };
}

export function getDbStatus() {
  return {
    ...dbStatus,
    readyState: mongoose.connection.readyState,
  };
}
