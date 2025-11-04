import { FastifyInstance } from 'fastify';
import fileService from '../services/file.service';
import openaiService, { OpenAIError } from '../services/openai.service';
import UserProfile from '../models/UserProfile';
import ResumeHistory from '../models/ResumeHistory';
import JobMatchCache from '../models/JobMatchCache';
import { userProfileResponseSchema } from '../schemas/userProfile.schema';
import { resumeHistoryListResponseSchema, resumeHistoryResponseSchema } from '../schemas/resumeHistory.schema';
import { isValidEmail, isValidFileSize, isValidFileExtension } from '../utils/validation';

export default async function resumeRoutes(fastify: FastifyInstance) {
  // Upload and parse resume
  fastify.post('/parse', {
    schema: {
      tags: ['resume'],
      description: 'Upload and parse resume using AI (GPT-4). Accepts PDF, DOCX, or TXT files.',
      consumes: ['multipart/form-data'],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            profile: userProfileResponseSchema.properties.profile,
            historyEntry: {
              type: 'object',
              properties: {
                _id: { type: 'string' },
                email: { type: 'string' },
                fileName: { type: 'string' },
                uploadedAt: { type: 'string' },
                isActive: { type: 'boolean' }
              }
            }
          }
        },
        400: {
          type: 'object',
          properties: {
            error: { type: 'string' }
          }
        },
        500: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, async (request, reply) => {
    try {
      const data = await request.file();

      if (!data) {
        return reply.code(400).send({ error: 'No file uploaded' });
      }

      const buffer = await data.toBuffer();
      const filename = data.filename;

      // Validate file extension
      if (!isValidFileExtension(filename)) {
        return reply.code(400).send({
          error: 'Invalid file type. Only PDF, DOC, DOCX, and TXT files are supported.'
        });
      }

      // Validate file size (10MB limit)
      if (!isValidFileSize(buffer.length, 10)) {
        return reply.code(400).send({
          error: 'File size exceeds 10MB limit'
        });
      }

      // Extract text from file
      const resumeText = await fileService.extractTextFromFile(buffer, filename);

      // Validate that extracted text is not empty
      if (!resumeText || resumeText.trim().length === 0) {
        return reply.code(400).send({
          error: 'Failed to extract text from resume. Please ensure the file contains readable content.'
        });
      }

      // Parse with OpenAI
      const profile = await openaiService.parseResume(resumeText);

      // Validate extracted email
      if (!profile.email || !isValidEmail(profile.email)) {
        return reply.code(400).send({
          error: 'Could not extract a valid email address from resume. Please ensure your resume contains a valid email.'
        });
      }

      // Save or update profile
      const existingProfile = await UserProfile.findOne({ email: profile.email });
      let savedProfile;

      if (existingProfile) {
        savedProfile = await UserProfile.findOneAndUpdate(
          { email: profile.email },
          profile,
          { new: true }
        );
      } else {
        savedProfile = await UserProfile.create(profile);
      }

      // Invalidate all cached match scores for this user
      // Since the profile has changed, all previous match calculations are outdated
      await JobMatchCache.deleteMany({ email: profile.email });

      // Deactivate all previous resume history entries for this email
      await ResumeHistory.updateMany(
        { email: profile.email },
        { isActive: false }
      );

      // Create new resume history entry
      const historyEntry = await ResumeHistory.create({
        email: profile.email,
        fileName: filename,
        uploadedAt: new Date(),
        profileSnapshot: profile,
        isActive: true
      });

      return reply.send({
        success: true,
        profile: savedProfile,
        historyEntry
      });
    } catch (error: any) {
      console.error('Resume upload error:', error);

      // Handle OpenAI-specific errors with appropriate status codes
      if (error instanceof OpenAIError) {
        return reply.code(error.statusCode).send({
          error: error.message,
          code: error.code
        });
      }

      return reply.code(500).send({
        error: 'Failed to process resume',
        message: error.message
      });
    }
  });

  // Get profile by email
  fastify.get('/profile/:email', {
    schema: {
      tags: ['resume'],
      description: 'Retrieve user profile by email address',
      params: {
        type: 'object',
        properties: {
          email: { type: 'string', format: 'email', description: 'User email address' }
        },
        required: ['email']
      },
      response: {
        200: userProfileResponseSchema,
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
      const { email } = request.params as { email: string };
      const profile = await UserProfile.findOne({ email });

      if (!profile) {
        return reply.code(404).send({ error: 'Profile not found' });
      }

      return reply.send({ profile });
    } catch (error: any) {
      return reply.code(500).send({ error: error.message });
    }
  });

  // Get resume history by email
  fastify.get('/history/:email', {
    schema: {
      tags: ['resume'],
      description: 'Get all resume upload history for a user by email',
      params: {
        type: 'object',
        properties: {
          email: { type: 'string', format: 'email', description: 'User email address' }
        },
        required: ['email']
      },
      response: {
        200: resumeHistoryListResponseSchema,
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
      const { email } = request.params as { email: string };
      const history = await ResumeHistory.find({ email })
        .sort({ uploadedAt: -1 }); // Most recent first

      return reply.send({ history });
    } catch (error: any) {
      return reply.code(500).send({ error: error.message });
    }
  });

  // Activate a specific resume from history
  fastify.patch('/history/:historyId/activate', {
    schema: {
      tags: ['resume'],
      description: 'Activate a specific resume from history and update user profile',
      params: {
        type: 'object',
        properties: {
          historyId: { type: 'string', description: 'Resume history entry ID' }
        },
        required: ['historyId']
      },
      response: {
        200: resumeHistoryResponseSchema,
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
      const { historyId } = request.params as { historyId: string };

      // Find the history entry
      const historyEntry = await ResumeHistory.findById(historyId);

      if (!historyEntry) {
        return reply.code(404).send({ error: 'Resume history not found' });
      }

      // Deactivate all other resumes for this email
      await ResumeHistory.updateMany(
        { email: historyEntry.email },
        { isActive: false }
      );

      // Activate this resume
      historyEntry.isActive = true;
      await historyEntry.save();

      // Update the UserProfile with this resume's data
      await UserProfile.findOneAndUpdate(
        { email: historyEntry.email },
        historyEntry.profileSnapshot,
        { new: true, upsert: true }
      );

      // Invalidate all cached match scores since the profile has changed
      await JobMatchCache.deleteMany({ email: historyEntry.email });

      return reply.send({
        success: true,
        historyEntry
      });
    } catch (error: any) {
      return reply.code(500).send({ error: error.message });
    }
  });
}
