'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getProfile, APIError } from '@/lib/api';
import { UserProfile } from '@/types';
import Spinner from '@/components/Spinner';

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<APIError | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const email = localStorage.getItem('userEmail');

    if (!email) {
      setError({
        message: 'No email found. Please upload your resume first.',
        type: 'VALIDATION_ERROR'
      });
      setLoading(false);
      return;
    }

    setUserEmail(email);
    loadProfile(email);
  }, []);

  const loadProfile = async (email: string) => {
    try {
      setLoading(true);
      setError(null);
      const profileData = await getProfile(email);
      setProfile(profileData);
    } catch (err: any) {
      setError(err as APIError);
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const navigateToUpload = () => {
    router.push('/');
  };

  const navigateToJobs = () => {
    router.push('/jobs');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Your Profile</h1>
          <p className="text-gray-600">
            View your extracted resume information
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-lg shadow-md p-12">
            <Spinner message="Loading your profile..." />
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="text-center">
              <div className="mb-4">
                <svg
                  className="mx-auto h-12 w-12 text-red-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {error.type === 'NOT_FOUND' ? 'Profile Not Found' : 'Error Loading Profile'}
              </h3>
              <p className="text-gray-600 mb-6">{error.message}</p>
              <button
                onClick={navigateToUpload}
                className="bg-primary-600 text-white py-2 px-6 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
              >
                Upload Resume
              </button>
            </div>
          </div>
        )}

        {/* Profile Display */}
        {profile && !loading && !error && (
          <div className="bg-white rounded-lg shadow-md p-8">
            {/* Navigation Buttons */}
            <div className="flex justify-between items-center mb-6">
              <button
                onClick={navigateToUpload}
                className="text-sm text-gray-600 hover:text-gray-800 flex items-center gap-1"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Back to Upload
              </button>
              <button
                onClick={navigateToUpload}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                Upload Different Resume
              </button>
            </div>

            {/* Basic Info */}
            <div className="mb-6 pb-6 border-b">
              <h2 className="text-2xl font-semibold mb-4">{profile.name}</h2>
              <div className="space-y-2 text-gray-600">
                <p className="flex items-center gap-2">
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
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  {profile.email}
                </p>
                {profile.phone && (
                  <p className="flex items-center gap-2">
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
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                    {profile.phone}
                  </p>
                )}
              </div>
              {profile.summary && (
                <div className="mt-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Summary</h3>
                  <p className="text-gray-700">{profile.summary}</p>
                </div>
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
            {profile.experience && profile.experience.length > 0 && (
              <div className="mb-6 pb-6 border-b">
                <h3 className="text-lg font-semibold mb-4">Experience</h3>
                <div className="space-y-4">
                  {profile.experience.map((exp, index) => (
                    <div key={index} className="pl-4 border-l-2 border-primary-200">
                      <h4 className="font-medium text-gray-900">{exp.title}</h4>
                      <p className="text-gray-600">{exp.company}</p>
                      <p className="text-sm text-gray-500 mb-2">{exp.duration}</p>
                      {exp.description && (
                        <p className="text-gray-700 text-sm">{exp.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {profile.education && profile.education.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Education</h3>
                <div className="space-y-3">
                  {profile.education.map((edu, index) => (
                    <div key={index} className="pl-4 border-l-2 border-secondary-200">
                      <h4 className="font-medium text-gray-900">{edu.degree}</h4>
                      <p className="text-gray-600">{edu.institution}</p>
                      <p className="text-sm text-gray-500">{edu.year}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-8 pt-6 border-t flex gap-4">
              <button
                onClick={navigateToJobs}
                className="flex-1 bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
              >
                Find Matching Jobs
              </button>
              <button
                onClick={navigateToUpload}
                className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Upload New Resume
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
