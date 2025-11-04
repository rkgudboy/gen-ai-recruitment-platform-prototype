export const jobSchema = {
  type: 'object',
  properties: {
    _id: { type: 'string' },
    company: { type: 'string' },
    title: { type: 'string' },
    location: { type: 'string' },
    type: { type: 'string' },
    salary: { type: 'string' },
    description: { type: 'string' },
    requirements: {
      type: 'array',
      items: { type: 'string' }
    },
    skills: {
      type: 'array',
      items: { type: 'string' }
    },
    posted: { type: 'string', format: 'date-time' },
    matchScore: { type: 'number' }
  }
};

export const jobMatchSchema = {
  type: 'object',
  properties: {
    matchScore: { type: 'number' },
    matchingSkills: {
      type: 'array',
      items: { type: 'string' }
    },
    missingSkills: {
      type: 'array',
      items: { type: 'string' }
    },
    summary: { type: 'string' }
  }
};

export const jobMatchResponseSchema = {
  type: 'object',
  properties: {
    job: jobSchema,
    match: jobMatchSchema,
    coverLetter: { type: 'string' }
  }
};

export const jobsListResponseSchema = {
  type: 'object',
  properties: {
    jobs: {
      type: 'array',
      items: jobSchema
    }
  }
};
