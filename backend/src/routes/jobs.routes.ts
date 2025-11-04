import { FastifyInstance } from 'fastify';
import Job from '../models/Job';
import UserProfile from '../models/UserProfile';
import JobMatchCache from '../models/JobMatchCache';
import Application from '../models/Application';
import openaiService, { OpenAIError } from '../services/openai.service';
import { jobsListResponseSchema, jobMatchResponseSchema } from '../schemas/job.schema';
import { isValidEmail, isValidObjectId, isValidCoverLetterLength } from '../utils/validation';

export default async function jobsRoutes(fastify: FastifyInstance) {
  // Get all jobs (with optional filtering)
  fastify.get('/', {
    schema: {
      tags: ['jobs'],
      description: 'Get all job listings. Optionally provide email to calculate match scores using AI.',
      querystring: {
        type: 'object',
        properties: {
          email: { type: 'string', format: 'email', description: 'User email to calculate match scores' }
        }
      },
      response: {
        200: jobsListResponseSchema,
        500: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { email } = request.query as { email?: string };

      const jobs = await Job.find().sort({ posted: -1 });

      // If email provided, calculate match scores
      if (email) {
        const profile = await UserProfile.findOne({ email });

        if (profile) {
          const jobsWithScores = await Promise.all(
            jobs.map(async (job) => {
              try {
                // Check cache first
                const cached = await JobMatchCache.findOne({
                  email,
                  jobId: job._id.toString()
                });

                if (cached) {
                  // Return cached match score
                  return {
                    ...job.toObject(),
                    matchScore: cached.matchScore
                  };
                }

                // If not cached, calculate with OpenAI
                const match = await openaiService.analyzeJobMatch(
                  profile,
                  job.skills,
                  job.requirements
                );

                // Store in cache
                await JobMatchCache.findOneAndUpdate(
                  { email, jobId: job._id.toString() },
                  {
                    email,
                    jobId: job._id.toString(),
                    matchScore: match.matchScore,
                    matchingSkills: match.matchingSkills,
                    missingSkills: match.missingSkills,
                    summary: match.summary,
                    cachedAt: new Date()
                  },
                  { upsert: true, new: true }
                );

                return {
                  ...job.toObject(),
                  matchScore: match.matchScore
                };
              } catch (error) {
                console.error(`Error calculating match for job ${job._id}:`, error);
                // Return null to indicate error (don't return 0 which is misleading)
                return {
                  ...job.toObject(),
                  matchScore: null,
                  matchError: 'Failed to calculate match score'
                };
              }
            })
          );

          return reply.send({ jobs: jobsWithScores });
        }
      }

      return reply.send({ jobs });
    } catch (error: any) {
      console.error('Get jobs error:', error);
      return reply.code(500).send({ error: error.message });
    }
  });

  // Get single job by ID
  fastify.get('/:id', {
    schema: {
      tags: ['jobs'],
      description: 'Get a single job by ID',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Job ID' }
        },
        required: ['id']
      },
      response: {
        200: {
          type: 'object',
          properties: {
            job: jobsListResponseSchema.properties.jobs.items
          }
        },
        404: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        500: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };

      // Validate MongoDB ObjectId format
      if (!isValidObjectId(id)) {
        return reply.code(400).send({ error: 'Invalid job ID format' });
      }

      const job = await Job.findById(id);

      if (!job) {
        return reply.code(404).send({ error: 'Job not found' });
      }

      return reply.send({ job });
    } catch (error: any) {
      return reply.code(500).send({ error: error.message });
    }
  });

  // Get job match analysis
  fastify.post('/:id/match', {
    schema: {
      tags: ['jobs'],
      description: 'Get AI-powered job match analysis and generate cover letter for a specific job',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Job ID' }
        },
        required: ['id']
      },
      body: {
        type: 'object',
        properties: {
          email: { type: 'string', format: 'email', description: 'User email address' }
        },
        required: ['email']
      },
      response: {
        200: jobMatchResponseSchema,
        400: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        404: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        500: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const { email } = request.body as { email: string };

      // Validate MongoDB ObjectId format
      if (!isValidObjectId(id)) {
        return reply.code(400).send({ error: 'Invalid job ID format' });
      }

      // Validate email
      if (!email) {
        return reply.code(400).send({ error: 'Email is required' });
      }

      if (!isValidEmail(email)) {
        return reply.code(400).send({ error: 'Invalid email format' });
      }

      const [job, profile] = await Promise.all([
        Job.findById(id),
        UserProfile.findOne({ email })
      ]);

      if (!job) {
        return reply.code(404).send({ error: 'Job not found' });
      }

      if (!profile) {
        return reply.code(404).send({ error: 'Profile not found' });
      }

      // Check cache for match analysis
      let match;
      const cached = await JobMatchCache.findOne({
        email,
        jobId: id
      });

      if (cached) {
        // Use cached match data
        match = {
          matchScore: cached.matchScore,
          matchingSkills: cached.matchingSkills,
          missingSkills: cached.missingSkills,
          summary: cached.summary
        };
      } else {
        // Calculate new match
        match = await openaiService.analyzeJobMatch(
          profile,
          job.skills,
          job.requirements
        );

        // Store in cache
        await JobMatchCache.findOneAndUpdate(
          { email, jobId: id },
          {
            email,
            jobId: id,
            matchScore: match.matchScore,
            matchingSkills: match.matchingSkills,
            missingSkills: match.missingSkills,
            summary: match.summary,
            cachedAt: new Date()
          },
          { upsert: true, new: true }
        );
      }

      // Check for existing Application with saved cover letter
      let coverLetter;
      const existingApplication = await Application.findOne({
        userId: email,
        jobId: id
      });

      if (existingApplication && existingApplication.coverLetter) {
        // Use saved cover letter
        coverLetter = existingApplication.coverLetter;
      } else {
        // Generate new cover letter
        coverLetter = await openaiService.generateCoverLetter(
          profile,
          job.title,
          job.company,
          job.description
        );

        // Create or update Application with generated cover letter
        await Application.findOneAndUpdate(
          { userId: email, jobId: id },
          {
            userId: email,
            jobId: id,
            coverLetter,
            status: 'pending'
          },
          { upsert: true, new: true }
        );
      }

      return reply.send({
        job,
        match,
        coverLetter
      });
    } catch (error: any) {
      console.error('Job match error:', error);

      // Handle OpenAI-specific errors with appropriate status codes
      if (error instanceof OpenAIError) {
        return reply.code(error.statusCode).send({
          error: error.message,
          code: error.code
        });
      }

      return reply.code(500).send({ error: error.message });
    }
  });

  // Submit job application (dummy)
  fastify.post('/:id/apply', {
    schema: {
      tags: ['jobs'],
      description: 'Submit job application with cover letter (dummy implementation for demo)',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Job ID' }
        },
        required: ['id']
      },
      body: {
        type: 'object',
        properties: {
          email: { type: 'string', format: 'email', description: 'User email address' },
          coverLetter: { type: 'string', description: 'Cover letter content' }
        },
        required: ['email', 'coverLetter']
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            status: { type: 'string' },
            appliedAt: { type: 'string', format: 'date-time' }
          }
        },
        404: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        500: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const { email, coverLetter } = request.body as { email: string; coverLetter: string };

      // Validate MongoDB ObjectId format
      if (!isValidObjectId(id)) {
        return reply.code(400).send({ error: 'Invalid job ID format' });
      }

      // Validate email
      if (!email || !isValidEmail(email)) {
        return reply.code(400).send({ error: 'Valid email is required' });
      }

      // Validate cover letter
      if (!coverLetter) {
        return reply.code(400).send({ error: 'Cover letter is required' });
      }

      if (!isValidCoverLetterLength(coverLetter)) {
        return reply.code(400).send({
          error: 'Cover letter must be between 100 and 2000 characters'
        });
      }

      const [job, profile] = await Promise.all([
        Job.findById(id),
        UserProfile.findOne({ email })
      ]);

      if (!job) {
        return reply.code(404).send({ error: 'Job not found' });
      }

      if (!profile) {
        return reply.code(404).send({ error: 'Profile not found' });
      }

      // Save or update the Application with the submitted cover letter
      const application = await Application.findOneAndUpdate(
        { userId: email, jobId: id },
        {
          userId: email,
          jobId: id,
          coverLetter,
          status: 'submitted',
          appliedAt: new Date()
        },
        { upsert: true, new: true }
      );

      return reply.send({
        success: true,
        message: `Application submitted successfully for ${job.title} at ${job.company}`,
        status: application.status,
        appliedAt: application.appliedAt
      });
    } catch (error: any) {
      console.error('Application submission error:', error);
      return reply.code(500).send({ error: error.message });
    }
  });
}
