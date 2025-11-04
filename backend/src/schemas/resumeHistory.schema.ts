import { userProfileSchema } from './userProfile.schema';

export const resumeHistorySchema = {
  type: 'object',
  properties: {
    _id: { type: 'string' },
    email: { type: 'string', format: 'email' },
    fileName: { type: 'string' },
    uploadedAt: { type: 'string', format: 'date-time' },
    profileSnapshot: userProfileSchema,
    isActive: { type: 'boolean' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' }
  }
};

export const resumeHistoryListResponseSchema = {
  type: 'object',
  properties: {
    history: {
      type: 'array',
      items: resumeHistorySchema
    }
  }
};

export const resumeHistoryResponseSchema = {
  type: 'object',
  properties: {
    success: { type: 'boolean' },
    historyEntry: resumeHistorySchema
  }
};
