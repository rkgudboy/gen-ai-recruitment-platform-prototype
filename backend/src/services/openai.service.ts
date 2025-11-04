import OpenAI from 'openai';
import { UserProfile, JobMatch } from '../types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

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

Resume text:
${resumeText}

Return ONLY the JSON object, no additional text.`;

    try {
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert resume parser. Extract structured information from resumes and return valid JSON only.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' }
      });

      const content = completion.choices[0].message.content;
      if (!content) throw new Error('No response from OpenAI');

      return JSON.parse(content) as UserProfile;
    } catch (error) {
      console.error('Resume parsing error:', error);
      throw new Error('Failed to parse resume');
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

Return ONLY the JSON object.`;

    try {
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert job matching analyst. Analyze candidate-job fit and return valid JSON only.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.4,
        response_format: { type: 'json_object' }
      });

      const content = completion.choices[0].message.content;
      if (!content) throw new Error('No response from OpenAI');

      return JSON.parse(content) as JobMatch;
    } catch (error) {
      console.error('Job match analysis error:', error);
      throw new Error('Failed to analyze job match');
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

Make it personal, specific, and professional. Return only the cover letter text.`;

    try {
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert career coach who writes compelling, personalized cover letters.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 800
      });

      return completion.choices[0].message.content || '';
    } catch (error) {
      console.error('Cover letter generation error:', error);
      throw new Error('Failed to generate cover letter');
    }
  }
}

export default new OpenAIService();
