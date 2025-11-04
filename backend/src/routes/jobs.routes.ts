import { FastifyInstance } from 'fastify';
import Job from '../models/Job';
import UserProfile from '../models/UserProfile';
import openaiService from '../services/openai.service';
import { jobsListResponseSchema, jobMatchResponseSchema } from '../schemas/job.schema';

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
                const match = await openaiService.analyzeJobMatch(
                  profile,
                  job.skills,
                  job.requirements
                );
                return {
                  ...job.toObject(),
                  matchScore: match.matchScore
                };
              } catch (error) {
                return {
                  ...job.toObject(),
                  matchScore: 0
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

      if (!email) {
        return reply.code(400).send({ error: 'Email is required' });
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

      const match = await openaiService.analyzeJobMatch(
        profile,
        job.skills,
        job.requirements
      );

      const coverLetter = await openaiService.generateCoverLetter(
        profile,
        job.title,
        job.company,
        job.description
      );

      return reply.send({
        job,
        match,
        coverLetter
      });
    } catch (error: any) {
      console.error('Job match error:', error);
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

      // In a real system, this would submit the application
      // For now, just return success
      return reply.send({
        success: true,
        message: `Application submitted successfully for ${job.title} at ${job.company}`,
        status: 'submitted',
        appliedAt: new Date()
      });
    } catch (error: any) {
      console.error('Application submission error:', error);
      return reply.code(500).send({ error: error.message });
    }
  });
}
