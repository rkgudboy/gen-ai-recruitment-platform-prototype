export interface UserProfile {
  _id?: string;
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
  _id: string;
  company: string;
  title: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  requirements: string[];
  skills: string[];
  posted: string;
  matchScore?: number;
}

export interface JobMatch {
  matchScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  summary: string;
}

export interface JobMatchResponse {
  job: Job;
  match: JobMatch;
  coverLetter: string;
}

export interface ResumeHistory {
  _id: string;
  email: string;
  fileName: string;
  uploadedAt: string;
  profileSnapshot: UserProfile;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
