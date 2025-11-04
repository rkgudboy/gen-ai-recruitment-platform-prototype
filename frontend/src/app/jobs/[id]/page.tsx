'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getJobMatch, applyToJob, APIError } from '@/lib/api';
import { JobMatchResponse } from '@/types';
import { isValidCoverLetterLength } from '@/utils/validation';
import Spinner from '@/components/Spinner';

export default function JobDetailPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;

  const [data, setData] = useState<JobMatchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<APIError | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [coverLetterError, setCoverLetterError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    fetchJobMatch();
  }, [jobId]);

  const fetchJobMatch = async () => {
    try {
      setLoading(true);
      setError(null);
      const email = localStorage.getItem('userEmail');

      if (!email) {
        router.push('/');
        return;
      }

      // Two-stage loading messages
      setLoadingMessage('Analyzing job match...');

      setTimeout(() => {
        if (loading) setLoadingMessage('Generating personalized cover letter...');
      }, 2000);

      const matchData = await getJobMatch(jobId, email);
      setData(matchData);
      setCoverLetter(matchData.coverLetter);
    } catch (err: any) {
      setError(err as APIError);
      console.error('Fetch job match error:', err);
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const handleApply = async () => {
    try {
      setApplying(true);
      setCoverLetterError(null);
      setError(null);

      // Validate cover letter length
      const validation = isValidCoverLetterLength(coverLetter);
      if (!validation.isValid) {
        setCoverLetterError(validation.message!);
        setApplying(false);
        return;
      }

      const email = localStorage.getItem('userEmail');

      if (!email) {
        router.push('/');
        return;
      }

      await applyToJob(jobId, email, coverLetter);
      setApplied(true);
    } catch (err: any) {
      setError(err as APIError);
      console.error('Apply error:', err);
    } finally {
      setApplying(false);
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="container">
        <div className="flex items-center justify-center py-12">
          <Spinner size="lg" message={loadingMessage || 'Loading...'} />
        </div>
      </div>
    );
  }

  if (error || (!data && !loading)) {
    return (
      <div className="container">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => router.push('/jobs')}
            className="text-primary-600 hover:text-primary-700 mb-6 flex items-center"
          >
            <svg
              className="w-5 h-5 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Jobs
          </button>

          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-red-700 font-medium mb-2">
                  {error?.message || 'Job not found'}
                </p>
                {error?.type === 'NETWORK_ERROR' && (
                  <p className="text-red-600 text-sm">
                    Please check your connection and try again.
                  </p>
                )}
                {error?.type === 'NOT_FOUND' && (
                  <p className="text-red-600 text-sm">
                    This job may have been removed or the link is invalid.
                  </p>
                )}
                {error?.type === 'RATE_LIMIT' && (
                  <p className="text-red-600 text-sm">
                    Too many requests. Please wait a moment before trying again.
                  </p>
                )}
              </div>
              {error && (
                <button
                  onClick={fetchJobMatch}
                  className="ml-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { job, match } = data;

  return (
    <div className="container">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <button
          onClick={() => router.push('/jobs')}
          className="text-primary-600 hover:text-primary-700 mb-6 flex items-center"
        >
          <svg
            className="w-5 h-5 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Jobs
        </button>

        {/* Job Header */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {job.title}
              </h1>
              <p className="text-xl font-medium text-primary-600 mb-4">
                {job.company}
              </p>
            </div>
            <div
              className={`text-4xl font-bold ${getMatchScoreColor(
                match.matchScore
              )}`}
            >
              {match.matchScore}%
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
            <div>
              <span className="text-gray-600">Location:</span>
              <p className="font-medium">{job.location}</p>
            </div>
            <div>
              <span className="text-gray-600">Type:</span>
              <p className="font-medium">{job.type}</p>
            </div>
            <div>
              <span className="text-gray-600">Salary:</span>
              <p className="font-medium">{job.salary}</p>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-700">{job.description}</p>
          </div>

          <div className="mb-4">
            <h3 className="font-semibold text-gray-900 mb-2">
              Required Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((skill, index) => (
                <span
                  key={index}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    match.matchingSkills.includes(skill)
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {skill}
                  {match.matchingSkills.includes(skill) && ' ✓'}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Match Analysis */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-6">
          <h2 className="text-2xl font-semibold mb-4">Match Analysis</h2>

          <div className="mb-6">
            <div className="flex items-center mb-2">
              <div className="flex-1 bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full ${
                    match.matchScore >= 80
                      ? 'bg-green-500'
                      : match.matchScore >= 60
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }`}
                  style={{ width: `${match.matchScore}%` }}
                ></div>
              </div>
              <span className="ml-4 font-semibold">{match.matchScore}%</span>
            </div>
            <p className="text-gray-700">{match.summary}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Matching Skills */}
            <div>
              <h3 className="font-semibold text-green-700 mb-2 flex items-center">
                <svg
                  className="w-5 h-5 mr-2"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                Your Strengths ({match.matchingSkills.length})
              </h3>
              <ul className="space-y-1">
                {match.matchingSkills.map((skill, index) => (
                  <li key={index} className="text-sm text-gray-700">
                    • {skill}
                  </li>
                ))}
              </ul>
            </div>

            {/* Missing Skills */}
            {match.missingSkills.length > 0 && (
              <div>
                <h3 className="font-semibold text-yellow-700 mb-2 flex items-center">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Skills to Develop ({match.missingSkills.length})
                </h3>
                <ul className="space-y-1">
                  {match.missingSkills.map((skill, index) => (
                    <li key={index} className="text-sm text-gray-700">
                      • {skill}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Cover Letter */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-6">
          <h2 className="text-2xl font-semibold mb-4">Cover Letter</h2>
          <p className="text-sm text-gray-600 mb-4">
            AI-generated cover letter. Feel free to edit before submitting.
          </p>

          <div className="relative">
            <textarea
              value={coverLetter}
              onChange={(e) => {
                setCoverLetter(e.target.value);
                setCoverLetterError(null);
              }}
              className={`w-full h-80 p-4 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none ${
                coverLetterError ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Your cover letter..."
            />
            <div className="absolute bottom-2 right-2 text-xs text-gray-500 bg-white px-2 py-1 rounded">
              {coverLetter.trim().length} / 2000 characters
              {coverLetter.trim().length < 100 && (
                <span className="text-yellow-600"> (min 100)</span>
              )}
            </div>
          </div>

          {coverLetterError && (
            <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded">
              <p className="text-red-700 text-sm">{coverLetterError}</p>
            </div>
          )}

          {error && !loading && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-red-700 font-medium mb-1">{error.message}</p>
                  {error.type === 'NETWORK_ERROR' && (
                    <p className="text-red-600 text-sm">Please check your connection and try again.</p>
                  )}
                  {error.type === 'VALIDATION_ERROR' && (
                    <p className="text-red-600 text-sm">Please check your cover letter and try again.</p>
                  )}
                </div>
                <button
                  onClick={() => setError(null)}
                  className="ml-4 text-red-600 hover:text-red-700 text-sm"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 flex gap-4">
            {!applied ? (
              <>
                <button
                  onClick={handleApply}
                  disabled={applying || !coverLetter.trim()}
                  className="flex-1 bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
                <button
                  onClick={() => {
                    setCoverLetter(data.coverLetter);
                    setCoverLetterError(null);
                  }}
                  className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Reset
                </button>
              </>
            ) : (
              <div className="flex-1 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center text-green-700">
                  <svg
                    className="w-6 h-6 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <p className="font-semibold">Application Submitted!</p>
                    <p className="text-sm">
                      Your application for {job.title} at {job.company} has
                      been submitted successfully.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
