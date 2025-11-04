'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { uploadResume, getResumeHistory, activateResume, APIError } from '@/lib/api';
import { UserProfile, ResumeHistory } from '@/types';
import { isValidFileSize, isValidFileExtension } from '@/utils/validation';
import Spinner from '@/components/Spinner';

export default function Home() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<APIError | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [resumeHistory, setResumeHistory] = useState<ResumeHistory[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Load resume history on mount if email exists
  useEffect(() => {
    const email = localStorage.getItem('userEmail');
    if (email) {
      setUserEmail(email);
      loadResumeHistory(email);
    }
  }, []);

  const loadResumeHistory = async (email: string) => {
    try {
      setLoadingHistory(true);
      const history = await getResumeHistory(email);
      setResumeHistory(history);
    } catch (err) {
      console.error('Failed to load resume history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    try {
      setLoading(true);
      setError(null);

      // Frontend validation
      const sizeValidation = isValidFileSize(file.size);
      if (!sizeValidation.isValid) {
        setError({
          message: sizeValidation.message!,
          type: 'VALIDATION_ERROR'
        });
        setLoading(false);
        return;
      }

      const extensionValidation = isValidFileExtension(file.name);
      if (!extensionValidation.isValid) {
        setError({
          message: extensionValidation.message!,
          type: 'VALIDATION_ERROR'
        });
        setLoading(false);
        return;
      }

      // Multi-stage loading messages
      setLoadingMessage('Uploading resume...');

      setTimeout(() => {
        if (loading) setLoadingMessage('Extracting text from file...');
      }, 1000);

      setTimeout(() => {
        if (loading) setLoadingMessage('Analyzing with AI...');
      }, 3000);

      const uploadedProfile = await uploadResume(file);
      setProfile(uploadedProfile);

      // Store email in localStorage for later use
      if (uploadedProfile.email) {
        localStorage.setItem('userEmail', uploadedProfile.email);
        setUserEmail(uploadedProfile.email);
        // Reload history after upload
        await loadResumeHistory(uploadedProfile.email);
      }
    } catch (err: any) {
      setError(err as APIError);
      console.error('Upload error:', err);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const handleActivateResume = async (historyId: string) => {
    try {
      setLoading(true);
      await activateResume(historyId);
      // Reload history to update active status
      if (userEmail) {
        await loadResumeHistory(userEmail);
      }
      // Navigate to jobs page
      router.push('/jobs');
    } catch (err) {
      console.error('Failed to activate resume:', err);
      setError('Failed to activate resume');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const navigateToJobs = () => {
    router.push('/jobs');
  };

  return (
    <div className="container">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI-Powered Job Application
          </h1>
          <p className="text-xl text-gray-600">
            Upload your resume and let AI help you find your dream job
          </p>
          {userEmail && !profile && (
            <div className="mt-4">
              <button
                onClick={() => router.push('/profile')}
                className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                View My Profile
              </button>
            </div>
          )}
        </div>

        {/* Resume History Section */}
        {!profile && userEmail && resumeHistory.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-8 mb-8">
            <h2 className="text-2xl font-semibold mb-6">Your Previous Resumes</h2>

            {loadingHistory ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <span className="ml-3 text-gray-600">Loading resume history...</span>
              </div>
            ) : (
              <div className="space-y-4">
                {resumeHistory.map((history) => (
                  <div
                    key={history._id}
                    className={`border rounded-lg p-6 transition-all ${
                      history.isActive
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {history.fileName}
                          </h3>
                          {history.isActive && (
                            <span className="px-3 py-1 bg-primary-600 text-white text-xs font-medium rounded-full">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">
                          Uploaded on {new Date(history.uploadedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>

                      {!history.isActive && (
                        <button
                          onClick={() => handleActivateResume(history._id)}
                          disabled={loading}
                          className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
                        >
                          Use This Resume
                        </button>
                      )}

                      {history.isActive && (
                        <button
                          onClick={() => router.push('/jobs')}
                          className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
                        >
                          View Jobs
                        </button>
                      )}
                    </div>

                    {/* Quick Preview */}
                    <div className="border-t pt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">Name</p>
                          <p className="text-sm text-gray-900">{history.profileSnapshot.name}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">Email</p>
                          <p className="text-sm text-gray-900">{history.profileSnapshot.email}</p>
                        </div>
                      </div>

                      <div className="mt-3">
                        <p className="text-sm font-medium text-gray-700 mb-2">Top Skills</p>
                        <div className="flex flex-wrap gap-2">
                          {history.profileSnapshot.skills.slice(0, 5).map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                            >
                              {skill}
                            </span>
                          ))}
                          {history.profileSnapshot.skills.length > 5 && (
                            <span className="px-2 py-1 text-gray-500 text-xs">
                              +{history.profileSnapshot.skills.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 pt-6 border-t">
              <p className="text-sm text-gray-600 text-center">
                Want to upload a new resume? Upload below to add to your history
              </p>
            </div>
          </div>
        )}

        {/* File Upload Section */}
        {!profile && (
          <div className="bg-white rounded-lg shadow-md p-8 mb-8">
            <h2 className="text-2xl font-semibold mb-6">Upload Your Resume</h2>

            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                dragActive
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-300 hover:border-primary-400'
              }`}
            >
              <input
                type="file"
                id="resume-upload"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileChange}
                className="hidden"
                disabled={loading}
              />

              <label
                htmlFor="resume-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                <svg
                  className="w-16 h-16 text-gray-400 mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>

                <span className="text-lg font-medium text-gray-700 mb-2">
                  {loading ? 'Processing...' : 'Drop your resume here or click to browse'}
                </span>
                <span className="text-sm text-gray-500">
                  Supports PDF, DOC, DOCX, TXT (Max 10MB)
                </span>
              </label>
            </div>

            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-red-700 font-medium mb-1">{error.message}</p>
                    {error.type === 'NETWORK_ERROR' && (
                      <p className="text-red-600 text-sm">Please check your connection and try again.</p>
                    )}
                    {error.type === 'RATE_LIMIT' && (
                      <p className="text-red-600 text-sm">You've made too many requests. Please wait a moment before trying again.</p>
                    )}
                  </div>
                  <button
                    onClick={() => setError(null)}
                    className="ml-4 px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}

            {loading && (
              <div className="mt-6">
                <Spinner size="md" message={loadingMessage || 'Processing...'} />
              </div>
            )}
          </div>
        )}

        {/* Profile Display Section */}
        {profile && (
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Your Profile</h2>
              <button
                onClick={() => {
                  setProfile(null);
                  setError(null);
                }}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                Upload Different Resume
              </button>
            </div>

            {/* Basic Info */}
            <div className="mb-6 pb-6 border-b">
              <h3 className="text-xl font-semibold mb-4">{profile.name}</h3>
              <div className="space-y-2 text-gray-600">
                <p>{profile.email}</p>
                {profile.phone && <p>{profile.phone}</p>}
              </div>
              {profile.summary && (
                <p className="mt-4 text-gray-700">{profile.summary}</p>
              )}
            </div>

            {/* Key Skills */}
            <div className="mb-6 pb-6 border-b">
              <h3 className="text-lg font-semibold mb-3">Key Skills</h3>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Experience */}
            <div className="mb-6 pb-6 border-b">
              <h3 className="text-lg font-semibold mb-4">Experience</h3>
              <div className="space-y-4">
                {profile.experience.map((exp, index) => (
                  <div key={index}>
                    <h4 className="font-medium text-gray-900">{exp.title}</h4>
                    <p className="text-gray-600">{exp.company}</p>
                    <p className="text-sm text-gray-500 mb-2">{exp.duration}</p>
                    <p className="text-gray-700 text-sm">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Education */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-4">Education</h3>
              <div className="space-y-3">
                {profile.education.map((edu, index) => (
                  <div key={index}>
                    <h4 className="font-medium text-gray-900">{edu.degree}</h4>
                    <p className="text-gray-600">{edu.institution}</p>
                    <p className="text-sm text-gray-500">{edu.year}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 pt-6 border-t flex gap-4">
              <button
                onClick={() => router.push('/profile')}
                className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                View Full Profile
              </button>
              <button
                onClick={navigateToJobs}
                className="flex-1 bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
              >
                Find Matching Jobs
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
