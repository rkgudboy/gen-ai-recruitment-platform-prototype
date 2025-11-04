import axios from 'axios';
import { UserProfile, Job, JobMatchResponse, ResumeHistory } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const uploadResume = async (file: File): Promise<UserProfile> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axios.post(`${API_URL}/api/resume/parse`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data.profile;
};

export const getJobs = async (email?: string): Promise<Job[]> => {
  const response = await api.get('/api/jobs', {
    params: email ? { email } : {},
  });
  return response.data.jobs;
};

export const getJobMatch = async (
  jobId: string,
  email: string
): Promise<JobMatchResponse> => {
  const response = await api.post(`/api/jobs/${jobId}/match`, { email });
  return response.data;
};

export const applyToJob = async (
  jobId: string,
  email: string,
  coverLetter: string
): Promise<{ success: boolean; message: string }> => {
  const response = await api.post(`/api/jobs/${jobId}/apply`, {
    email,
    coverLetter,
  });
  return response.data;
};

export const getResumeHistory = async (email: string): Promise<ResumeHistory[]> => {
  const response = await api.get(`/api/resume/history/${email}`);
  return response.data.history;
};

export const activateResume = async (historyId: string): Promise<ResumeHistory> => {
  const response = await api.patch(`/api/resume/history/${historyId}/activate`);
  return response.data.historyEntry;
};
