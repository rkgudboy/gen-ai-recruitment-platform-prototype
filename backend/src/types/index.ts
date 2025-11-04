export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  skills: string[];
  experience: {
    company: string;
    title: string;
    duration: string;
    description: string;
  }[];
  education: {
    institution: string;
    degree: string;
    year: string;
  }[];
  summary?: string;
}

export interface Job {
  _id?: string;
  company: string;
  title: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  requirements: string[];
  skills: string[];
  posted: Date;
}

export interface JobMatch {
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  summary: string;
}

export interface Application {
  userId: string;
  jobId: string;
  coverLetter: string;
  status: 'pending' | 'submitted' | 'rejected' | 'accepted';
  appliedAt: Date;
}

export interface ResumeHistory {
  _id?: string;
  email: string;
  fileName: string;
  uploadedAt: Date;
  profileSnapshot: UserProfile;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
