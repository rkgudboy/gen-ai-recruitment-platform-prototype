export const userProfileSchema = {
  type: 'object',
  properties: {
    _id: { type: 'string' },
    name: { type: 'string' },
    email: { type: 'string', format: 'email' },
    phone: { type: 'string' },
    skills: {
      type: 'array',
      items: { type: 'string' }
    },
    experience: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          company: { type: 'string' },
          title: { type: 'string' },
          duration: { type: 'string' },
          description: { type: 'string' }
        }
      }
    },
    education: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          institution: { type: 'string' },
          degree: { type: 'string' },
          year: { type: 'string' }
        }
      }
    },
    summary: { type: 'string' }
  }
};

export const userProfileResponseSchema = {
  type: 'object',
  properties: {
    profile: userProfileSchema
  }
};
