import mongoose, { Schema, Document } from 'mongoose';

export interface IResumeHistory extends Document {
  email: string;
  fileName: string;
  uploadedAt: Date;
  profileSnapshot: {
    name: string;
    email: string;
    phone?: string;
    skills: string[];
    experience: Array<{
      company: string;
      title: string;
      duration: string;
      description: string;
    }>;
    education: Array<{
      institution: string;
      degree: string;
      year: string;
    }>;
    summary?: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ResumeHistorySchema: Schema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true // Index for fast lookups by email
    },
    fileName: {
      type: String,
      required: true
    },
    uploadedAt: {
      type: Date,
      required: true,
      default: Date.now
    },
    profileSnapshot: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: String,
      skills: [String],
      experience: [
        {
          company: String,
          title: String,
          duration: String,
          description: String
        }
      ],
      education: [
        {
          institution: String,
          degree: String,
          year: String
        }
      ],
      summary: String
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Index to efficiently find active resume for a user
ResumeHistorySchema.index({ email: 1, isActive: 1 });

export default mongoose.model<IResumeHistory>('ResumeHistory', ResumeHistorySchema);
