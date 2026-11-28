import mongoose from 'mongoose';

let isConnected = false;
let lastDbError: string | null = null;

export async function connectToDatabase(): Promise<boolean> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    lastDbError = 'MONGODB_URI environment variable is not set.';
    console.warn('[CraftCV Server] MONGODB_URI not set. Auth & Cloud Sync routes will return 503 until configured in .env.');
    return false;
  }

  if (isConnected || mongoose.connection.readyState === 1) {
    isConnected = true;
    lastDbError = null;
    return true;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    isConnected = true;
    lastDbError = null;
    console.log('[CraftCV Server] Connected to MongoDB Atlas');
    return true;
  } catch (err) {
    const msg = (err as Error).message || 'Unknown MongoDB error';
    lastDbError = msg;
    console.error('[CraftCV Server] MongoDB Atlas connection failed:', msg);
    isConnected = false;
    return false;
  }
}

export function isDatabaseReady(): boolean {
  return mongoose.connection.readyState === 1;
}

export function getLastDatabaseError(): string | null {
  return lastDbError;
}
