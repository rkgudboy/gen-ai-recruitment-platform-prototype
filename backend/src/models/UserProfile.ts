import mongoose, { Schema, Document } from 'mongoose';
import { UserProfile as IUserProfile } from '../types';

export interface UserProfileDocument extends IUserProfile, Document {}

const UserProfileSchema = new Schema<UserProfileDocument>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  skills: [{ type: String }],
  experience: [{
    company: { type: String, required: true },
    title: { type: String, required: true },
    duration: { type: String, required: true },
    description: { type: String, required: true }
  }],
  education: [{
    institution: { type: String, required: true },
    degree: { type: String, required: true },
    year: { type: String, required: true }
  }],
  summary: { type: String }
}, { timestamps: true });

export default mongoose.model<UserProfileDocument>('UserProfile', UserProfileSchema);
