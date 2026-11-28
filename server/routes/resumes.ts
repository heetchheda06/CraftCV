import { Router } from 'express';
import { z } from 'zod';
import { ResumeModel } from '../models/Resume.js';
import { requireAuth, requireDatabase, type AuthRequest } from '../middleware/auth.js';

const router = Router();

const resumePayloadSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(140),
  domain: z.string().min(1),
  mode: z.enum(['resume', 'cv']),
  data: z.record(z.string(), z.unknown()),
  customization: z.record(z.string(), z.unknown()),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

function toClientResume(doc: {
  clientId: string;
  name: string;
  domain: string;
  mode: 'resume' | 'cv';
  data: Record<string, unknown>;
  customization: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: doc.clientId,
    name: doc.name,
    domain: doc.domain,
    mode: doc.mode,
    data: doc.data,
    customization: doc.customization,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

router.use(requireDatabase, requireAuth);

// List all resumes belonging to the signed-in user
router.get('/', async (req: AuthRequest, res) => {
  try {
    const docs = await ResumeModel.find({ userId: req.userId }).sort({ updatedAt: -1 });
    res.json({ resumes: docs.map(toClientResume) });
  } catch (err) {
    console.error('[Resumes List Error]', err);
    res.status(500).json({ error: 'Failed to load resumes from cloud' });
  }
});

// Upsert a single resume (called by debounced autosave)
router.put('/:clientId', async (req: AuthRequest, res) => {
  try {
    const parsed = resumePayloadSchema.safeParse({
      ...req.body,
      id: req.params.clientId,
    });
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid resume payload' });
      return;
    }

    const payload = parsed.data;
    const saved = await ResumeModel.findOneAndUpdate(
      { userId: req.userId, clientId: payload.id },
      {
        $set: {
          name: payload.name,
          domain: payload.domain,
          mode: payload.mode,
          data: payload.data,
          customization: payload.customization,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ resume: toClientResume(saved) });
  } catch (err) {
    console.error('[Resume Upsert Error]', err);
    res.status(500).json({ error: 'Failed to save resume to cloud' });
  }
});

// Bulk sync local resumes on login/signup and return the full merged cloud list
router.post('/sync', async (req: AuthRequest, res) => {
  try {
    const listSchema = z.object({
      resumes: z.array(resumePayloadSchema).max(50),
    });
    const parsed = listSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid sync payload' });
      return;
    }

    for (const item of parsed.data.resumes) {
      const existing = await ResumeModel.findOne({
        userId: req.userId,
        clientId: item.id,
      });
      const incomingTime = item.updatedAt ? Date.parse(item.updatedAt) : 0;
      const existingTime = existing?.updatedAt ? existing.updatedAt.getTime() : 0;

      if (!existing || incomingTime >= existingTime) {
        await ResumeModel.findOneAndUpdate(
          { userId: req.userId, clientId: item.id },
          {
            $set: {
              name: item.name,
              domain: item.domain,
              mode: item.mode,
              data: item.data,
              customization: item.customization,
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
      }
    }

    const allDocs = await ResumeModel.find({ userId: req.userId }).sort({ updatedAt: -1 });
    res.json({ resumes: allDocs.map(toClientResume) });
  } catch (err) {
    console.error('[Resumes Sync Error]', err);
    res.status(500).json({ error: 'Failed to sync resumes' });
  }
});

// Delete a resume from MongoDB Atlas
router.delete('/:clientId', async (req: AuthRequest, res) => {
  try {
    await ResumeModel.deleteOne({ userId: req.userId, clientId: req.params.clientId });
    res.json({ ok: true });
  } catch (err) {
    console.error('[Resume Delete Error]', err);
    res.status(500).json({ error: 'Failed to delete resume' });
  }
});

export default router;
