import mongoose, { Schema, Document } from 'mongoose';
import { Application as IApplication } from '../types';

export interface ApplicationDocument extends IApplication, Document {}

const ApplicationSchema = new Schema<ApplicationDocument>({
  userId: { type: String, required: true },
  jobId: { type: String, required: true },
  coverLetter: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'submitted', 'rejected', 'accepted'],
    default: 'pending'
  },
  appliedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model<ApplicationDocument>('Application', ApplicationSchema);
