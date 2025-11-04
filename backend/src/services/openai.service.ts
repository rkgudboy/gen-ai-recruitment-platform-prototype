import OpenAI from 'openai';
import { UserProfile, JobMatch } from '../types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Custom error types for better error handling
export class OpenAIError extends Error {
  constructor(
    message: string,
    public code: 'RATE_LIMIT' | 'INVALID_REQUEST' | 'API_ERROR' | 'NETWORK_ERROR' | 'PARSE_ERROR',
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'OpenAIError';
  }
}

export class OpenAIService {
  async parseResume(resumeText: string): Promise<UserProfile> {
    const prompt = `
Parse the following resume and extract structured information. Return a JSON object with this exact structure:
{
  "name": "Full Name",
  "email": "email@example.com",
  "phone": "phone number if available",
  "skills": ["skill1", "skill2", ...],
  "experience": [
    {
      "company": "Company Name",
      "title": "Job Title",
      "duration": "Start - End",
      "description": "Brief description"
    }
  ],
  "education": [
    {
      "institution": "University/School",
      "degree": "Degree Name",
      "year": "Year"
    }
  ],
  "summary": "Professional summary in 2-3 sentences"
}

IMPORTANT TEXT LIMITS:
- skills: Maximum 20 skills
- experience[].description: Maximum 100 characters per description
- summary: Maximum 250 characters (2-3 sentences)
- Include only the most relevant and recent experience (maximum 5 positions)
- Include only the most relevant education (maximum 3 entries)

Resume text:
${resumeText}

Return ONLY the JSON object, no additional text.`;

    try {
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert resume parser. Extract structured information from resumes and return valid JSON only. Follow all text limits strictly.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
        max_tokens: 1500
      });

      const content = completion.choices[0].message.content;
      if (!content) {
        throw new OpenAIError('No response from OpenAI', 'API_ERROR', 500);
      }

      try {
        return JSON.parse(content) as UserProfile;
      } catch (parseError) {
        throw new OpenAIError('Failed to parse OpenAI response', 'PARSE_ERROR', 500);
      }
    } catch (error: any) {
      console.error('Resume parsing error:', error);

      // Handle specific OpenAI errors
      if (error instanceof OpenAIError) {
        throw error;
      }

      if (error.status === 429) {
        throw new OpenAIError('Rate limit exceeded. Please try again later.', 'RATE_LIMIT', 429);
      }

      if (error.status === 401) {
        throw new OpenAIError('Invalid OpenAI API key', 'INVALID_REQUEST', 401);
      }

      if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        throw new OpenAIError('Network error. Please check your connection.', 'NETWORK_ERROR', 503);
      }

      throw new OpenAIError('Failed to parse resume', 'API_ERROR', 500);
    }
  }

  async analyzeJobMatch(profile: UserProfile, jobSkills: string[], jobRequirements: string[]): Promise<JobMatch> {
    const prompt = `
Analyze the match between a candidate's profile and a job posting.

Candidate Skills: ${profile.skills.join(', ')}
Candidate Experience: ${profile.experience.map(exp => `${exp.title} at ${exp.company}`).join('; ')}

Job Required Skills: ${jobSkills.join(', ')}
Job Requirements: ${jobRequirements.join('; ')}

Return a JSON object with this structure:
{
  "matchScore": 85,
  "matchingSkills": ["skill1", "skill2"],
  "missingSkills": ["skill3"],
  "summary": "Brief 2-3 sentence summary of why this is a good/bad match"
}

IMPORTANT TEXT LIMITS:
- matchScore: Integer between 0-100
- matchingSkills: Maximum 15 skills
- missingSkills: Maximum 10 skills
- summary: Maximum 200 characters (2-3 sentences explaining the match quality)

Return ONLY the JSON object.`;

    try {
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert job matching analyst. Analyze candidate-job fit and return valid JSON only. Follow all text limits strictly.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.4,
        response_format: { type: 'json_object' },
        max_tokens: 500
      });

      const content = completion.choices[0].message.content;
      if (!content) {
        throw new OpenAIError('No response from OpenAI', 'API_ERROR', 500);
      }

      try {
        return JSON.parse(content) as JobMatch;
      } catch (parseError) {
        throw new OpenAIError('Failed to parse OpenAI response', 'PARSE_ERROR', 500);
      }
    } catch (error: any) {
      console.error('Job match analysis error:', error);

      // Handle specific OpenAI errors
      if (error instanceof OpenAIError) {
        throw error;
      }

      if (error.status === 429) {
        throw new OpenAIError('Rate limit exceeded. Please try again later.', 'RATE_LIMIT', 429);
      }

      if (error.status === 401) {
        throw new OpenAIError('Invalid OpenAI API key', 'INVALID_REQUEST', 401);
      }

      if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        throw new OpenAIError('Network error. Please check your connection.', 'NETWORK_ERROR', 503);
      }

      throw new OpenAIError('Failed to analyze job match', 'API_ERROR', 500);
    }
  }

  async generateCoverLetter(profile: UserProfile, jobTitle: string, company: string, jobDescription: string): Promise<string> {
    const prompt = `
Generate a professional cover letter for a job application.

Candidate Name: ${profile.name}
Candidate Skills: ${profile.skills.join(', ')}
Candidate Experience: ${profile.experience.map(exp => `${exp.title} at ${exp.company} (${exp.duration})`).join('; ')}

Job Title: ${jobTitle}
Company: ${company}
Job Description: ${jobDescription}

Write a compelling, professional cover letter (3-4 paragraphs) that:
1. Opens with enthusiasm for the specific role
2. Highlights relevant experience and skills
3. Shows knowledge of the company
4. Closes with a call to action

IMPORTANT TEXT LIMITS:
- Total length: 300-400 words maximum
- Structure: Exactly 3-4 paragraphs
- Paragraph 1 (Opening): 50-80 words
- Paragraph 2 (Experience/Skills): 100-150 words
- Paragraph 3 (Company Knowledge): 60-90 words
- Paragraph 4 (Closing): 40-60 words

Make it personal, specific, and professional. Return only the cover letter text.`;

    try {
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert career coach who writes compelling, personalized cover letters. Follow all text limits strictly to ensure concise, professional output.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 800
      });

      const content = completion.choices[0].message.content;
      if (!content) {
        throw new OpenAIError('No response from OpenAI', 'API_ERROR', 500);
      }

      return content;
    } catch (error: any) {
      console.error('Cover letter generation error:', error);

      // Handle specific OpenAI errors
      if (error instanceof OpenAIError) {
        throw error;
      }

      if (error.status === 429) {
        throw new OpenAIError('Rate limit exceeded. Please try again later.', 'RATE_LIMIT', 429);
      }

      if (error.status === 401) {
        throw new OpenAIError('Invalid OpenAI API key', 'INVALID_REQUEST', 401);
      }

      if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        throw new OpenAIError('Network error. Please check your connection.', 'NETWORK_ERROR', 503);
      }

      throw new OpenAIError('Failed to generate cover letter', 'API_ERROR', 500);
    }
  }
}

export default new OpenAIService();
