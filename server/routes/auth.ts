import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { UserModel } from '../models/User.js';
import {
  getJwtSecret,
  requireAuth,
  requireDatabase,
  type AuthRequest,
} from '../middleware/auth.js';

const router = Router();

const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID?.trim() || 'foliocv-6aabf';
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts: Record<string, string> | null = null;
let certsExpiresAt = 0;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && now < certsExpiresAt) {
    return cachedCerts;
  }

  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error('Failed to fetch Google public certificates');
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const maxAgeSec = maxAgeMatch ? parseInt(maxAgeMatch[1], 10) : 3600;

  cachedCerts = (await res.json()) as Record<string, string>;
  certsExpiresAt = now + maxAgeSec * 1000;
  return cachedCerts;
}

async function verifyFirebaseIdToken(idToken: string): Promise<{
  uid: string;
  email: string;
  name: string;
}> {
  const decodedHeader = jwt.decode(idToken, { complete: true });
  const kid = decodedHeader?.header?.kid;
  if (!kid) {
    throw new Error('Invalid Google sign-in token header');
  }

  let certs = await getFirebasePublicCerts();
  let cert = certs[kid];
  if (!cert) {
    certsExpiresAt = 0;
    certs = await getFirebasePublicCerts();
    cert = certs[kid];
  }
  if (!cert) {
    throw new Error('Matching Google signing certificate not found');
  }

  const payload = jwt.verify(idToken, cert, {
    algorithms: ['RS256'],
    audience: FIREBASE_PROJECT_ID,
    issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
  }) as jwt.JwtPayload & { email?: string; name?: string; user_id?: string };

  const email = payload.email?.trim().toLowerCase();
  const uid = payload.sub || payload.user_id;
  if (!email || !uid) {
    throw new Error('Google account did not provide a verified email');
  }

  return {
    uid,
    email,
    name: payload.name?.trim() || email.split('@')[0],
  };
}

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const googleSchema = z.object({
  idToken: z.string().min(10, 'Missing Google ID token'),
});

function signToken(userId: string): string {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: '30d' });
}

router.post('/register', requireDatabase, async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
      return;
    }

    const { name, email, password } = parsed.data;
    const existing = await UserModel.findOne({ email });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await UserModel.create({
      name,
      email,
      passwordHash,
      authProvider: 'local',
    });
    const token = signToken(String(user._id));

    res.status(201).json({
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('[Auth Register Error]', err);
    res.status(500).json({ error: 'Unable to create account right now' });
  }
});

router.post('/login', requireDatabase, async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid credentials' });
      return;
    }

    const { email, password } = parsed.data;
    const user = await UserModel.findOne({ email });
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    if (!user.passwordHash) {
      res.status(401).json({
        error: 'This account uses Google Sign-In. Please click "Continue with Google".',
      });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = signToken(String(user._id));
    res.json({
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('[Auth Login Error]', err);
    res.status(500).json({ error: 'Unable to sign in right now' });
  }
});

router.post('/google', requireDatabase, async (req, res) => {
  try {
    const parsed = googleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid Google sign-in request' });
      return;
    }

    const profile = await verifyFirebaseIdToken(parsed.data.idToken);

    let user = await UserModel.findOne({ email: profile.email });
    if (!user) {
      user = await UserModel.create({
        name: profile.name,
        email: profile.email,
        authProvider: 'google',
        googleUid: profile.uid,
      });
    } else if (!user.googleUid) {
      user.googleUid = profile.uid;
      await user.save();
    }

    const token = signToken(String(user._id));
    res.json({
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('[Auth Google Error]', err);
    res.status(401).json({
      error: (err as Error).message || 'Google sign-in verification failed',
    });
  }
});

router.get('/me', requireDatabase, requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await UserModel.findById(req.userId).select('-passwordHash');
    if (!user) {
      res.status(404).json({ error: 'Account not found' });
      return;
    }
    res.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error('[Auth Me Error]', err);
    res.status(500).json({ error: 'Unable to verify session' });
  }
});

export default router;
