import axios, { AxiosError } from 'axios';
import { UserProfile, Job, JobMatchResponse, ResumeHistory } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Error types for better error handling
export interface APIError {
  message: string;
  type: 'NETWORK_ERROR' | 'VALIDATION_ERROR' | 'NOT_FOUND' | 'RATE_LIMIT' | 'SERVER_ERROR' | 'UNKNOWN_ERROR';
  statusCode?: number;
  originalError?: any;
}

// Helper function to categorize and format errors
const handleAPIError = (error: any): APIError => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<any>;

    // Network errors (no response from server)
    if (!axiosError.response) {
      return {
        message: 'Network error. Please check your internet connection and try again.',
        type: 'NETWORK_ERROR',
        originalError: error
      };
    }

    const { status, data } = axiosError.response;

    // Rate limit errors
    if (status === 429) {
      return {
        message: data?.error || 'Too many requests. Please try again later.',
        type: 'RATE_LIMIT',
        statusCode: status,
        originalError: error
      };
    }

    // Validation errors
    if (status === 400) {
      return {
        message: data?.error || 'Invalid request. Please check your input.',
        type: 'VALIDATION_ERROR',
        statusCode: status,
        originalError: error
      };
    }

    // Not found errors
    if (status === 404) {
      return {
        message: data?.error || 'Resource not found.',
        type: 'NOT_FOUND',
        statusCode: status,
        originalError: error
      };
    }

    // Server errors
    if (status >= 500) {
      return {
        message: data?.error || 'Server error. Please try again later.',
        type: 'SERVER_ERROR',
        statusCode: status,
        originalError: error
      };
    }

    // Other errors
    return {
      message: data?.error || 'An unexpected error occurred.',
      type: 'UNKNOWN_ERROR',
      statusCode: status,
      originalError: error
    };
  }

  // Non-Axios errors
  return {
    message: error.message || 'An unexpected error occurred.',
    type: 'UNKNOWN_ERROR',
    originalError: error
  };
};

export const uploadResume = async (file: File): Promise<UserProfile> => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post(`${API_URL}/api/resume/parse`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.profile;
  } catch (error) {
    throw handleAPIError(error);
  }
};

export const getProfile = async (email: string): Promise<UserProfile> => {
  try {
    const response = await api.get(`/api/resume/profile/${email}`);
    return response.data.profile;
  } catch (error) {
    throw handleAPIError(error);
  }
};

export const getJobs = async (email?: string): Promise<Job[]> => {
  try {
    const response = await api.get('/api/jobs', {
      params: email ? { email } : {},
    });
    return response.data.jobs;
  } catch (error) {
    throw handleAPIError(error);
  }
};

export const getJobMatch = async (
  jobId: string,
  email: string
): Promise<JobMatchResponse> => {
  try {
    const response = await api.post(`/api/jobs/${jobId}/match`, { email });
    return response.data;
  } catch (error) {
    throw handleAPIError(error);
  }
};

export const applyToJob = async (
  jobId: string,
  email: string,
  coverLetter: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post(`/api/jobs/${jobId}/apply`, {
      email,
      coverLetter,
    });
    return response.data;
  } catch (error) {
    throw handleAPIError(error);
  }
};

export const getResumeHistory = async (email: string): Promise<ResumeHistory[]> => {
  try {
    const response = await api.get(`/api/resume/history/${email}`);
    return response.data.history;
  } catch (error) {
    throw handleAPIError(error);
  }
};

export const activateResume = async (historyId: string): Promise<ResumeHistory> => {
  try {
    const response = await api.patch(`/api/resume/history/${historyId}/activate`);
    return response.data.historyEntry;
  } catch (error) {
    throw handleAPIError(error);
  }
};
