import mongoose, { Schema, Document } from 'mongoose';
import { Job as IJob } from '../types';

export interface JobDocument extends IJob, Document {}

const JobSchema = new Schema<JobDocument>({
  company: { type: String, required: true },
  title: { type: String, required: true },
  location: { type: String, required: true },
  type: { type: String, required: true },
  salary: { type: String, required: true },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  skills: [{ type: String }],
  posted: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model<JobDocument>('Job', JobSchema);
