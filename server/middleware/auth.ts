import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { connectToDatabase, isDatabaseReady } from '../db.js';

export interface AuthRequest extends Request {
  userId?: string;
}

export function getJwtSecret(): string {
  return process.env.JWT_SECRET?.trim() || 'foliocv-dev-secret-change-in-production';
}

export async function requireDatabase(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!isDatabaseReady()) {
    await connectToDatabase();
  }
  if (!isDatabaseReady()) {
    res.status(503).json({
      error: 'Database not configured',
      message:
        'MongoDB Atlas is not connected. Verify MONGODB_URI and ensure 0.0.0.0/0 is allowed in MongoDB Atlas Network Access.',
    });
    return;
  }
  next();
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session token' });
  }
}
