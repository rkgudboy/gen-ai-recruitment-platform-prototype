import mongoose, { Document, Schema } from 'mongoose';

export interface IJobMatchCache extends Document {
  email: string;
  jobId: string;
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  summary: string;
  cachedAt: Date;
}

const JobMatchCacheSchema = new Schema<IJobMatchCache>(
  {
    email: {
      type: String,
      required: true,
      index: true,
    },
    jobId: {
      type: String,
      required: true,
      index: true,
    },
    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    matchingSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    summary: {
      type: String,
      required: true,
    },
    cachedAt: {
      type: Date,
      default: Date.now,
      expires: 86400, // TTL index: 24 hours (86400 seconds)
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast lookups
JobMatchCacheSchema.index({ email: 1, jobId: 1 }, { unique: true });

export default mongoose.model<IJobMatchCache>('JobMatchCache', JobMatchCacheSchema);
