import mongoose, { type Document, Schema } from 'mongoose';

export interface UserDoc extends Document {
  name: string;
  email: string;
  passwordHash?: string;
  authProvider: 'local' | 'google';
  googleUid?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDoc>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: false },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    googleUid: { type: String, required: false },
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model<UserDoc>('User', userSchema);
