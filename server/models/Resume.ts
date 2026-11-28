import mongoose, { type Document, Schema } from 'mongoose';

export interface ResumeRecordDoc extends Document {
  userId: mongoose.Types.ObjectId;
  clientId: string;
  name: string;
  domain: string;
  mode: 'resume' | 'cv';
  data: Record<string, unknown>;
  customization: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const resumeSchema = new Schema<ResumeRecordDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    clientId: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    domain: { type: String, required: true, default: 'general' },
    mode: { type: String, enum: ['resume', 'cv'], default: 'resume' },
    data: { type: Schema.Types.Mixed, required: true },
    customization: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

resumeSchema.index({ userId: 1, clientId: 1 }, { unique: true });

export const ResumeModel =
  mongoose.models.Resume || mongoose.model<ResumeRecordDoc>('Resume', resumeSchema);
