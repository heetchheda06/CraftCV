import mongoose from 'mongoose';

let isConnected = false;

export async function connectToDatabase(): Promise<boolean> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.warn('[FolioCV Server] MONGODB_URI not set. Auth & Cloud Sync routes will return 503 until configured in .env.');
    return false;
  }

  if (isConnected || mongoose.connection.readyState === 1) {
    isConnected = true;
    return true;
  }

  try {
    await mongoose.connect(uri);
    isConnected = true;
    console.log('[FolioCV Server] Connected to MongoDB Atlas');
    return true;
  } catch (err) {
    console.error('[FolioCV Server] MongoDB Atlas connection failed:', (err as Error).message);
    isConnected = false;
    return false;
  }
}

export function isDatabaseReady(): boolean {
  return mongoose.connection.readyState === 1;
}
