# Gen AI based Recruitment Application Assistant

An AI-powered job application prototype. This full-stack application demonstrates resume parsing, job matching, and cover letter generation using GPT-4.

## Features

### 1. Resume Upload & Parsing
- **Drag-and-drop** or click to upload resume (PDF/DOCX/TXT)
- **AI-powered extraction** using GPT-4 to parse resume text
- **Structured data extraction**: Name, email, phone, skills, experience, education
- **Resume history**: Track all uploaded resumes with ability to activate previous versions
- **Text limits enforced**: Ensures consistent, concise output from AI
  - Max 20 skills
  - Max 100 characters per job description
  - Max 250 characters for professional summary

### 2. Profile Management
- **Dedicated profile page** at `/profile` to view extracted resume data anytime
- **Beautiful UI** with icons and organized sections
- **Navigation**: Access from upload page, jobs page, or directly via URL
- **Error handling**: Friendly messages when profile not found
- **Quick actions**: Upload new resume or find matching jobs

### 3. Job Listings & Matching
- **10 FAANG jobs**: Pre-seeded with Google, Meta, Amazon, Apple, Netflix positions
- **AI-calculated match scores**: GPT-4 analyzes your profile against job requirements
- **Visual match indicators**: Color-coded badges (Green ≥80%, Yellow ≥60%, Red <60%)
- **Company filters**: Filter jobs by specific FAANG companies
- **Detailed job cards**: Title, location, salary, type, required skills

### 4. Job Application
- **Match analysis**: See exactly which skills match and which are missing
- **AI-generated cover letters**: Personalized 3-4 paragraph cover letters
- **Editable content**: Customize the cover letter before submitting
- **Text limits for consistency**:
  - Cover letter: 300-400 words
  - Match summary: Max 200 characters
  - Structured paragraphs with specific word counts


## Tech Stack

### Frontend
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios

### Backend
- **Framework**: Fastify
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **AI**: OpenAI GPT-4 API
- **File Parsing**: pdf-parse, mammoth

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Database**: MongoDB 7.0

## Prerequisites

Before running the application, ensure you have:

- **Docker** and **Docker Compose** installed
- **OpenAI API Key** (GPT-4 access required)
- **Node.js 20+** (for local development)
- **npm** or **yarn**

## Quick Start with Docker

### 1. Clone and Setup

```bash
cd /Users/rohitkashyap/Workspace/ai-apply

# Create .env file from example
cp .env.example .env
```

### 2. Configure Environment Variables

Edit `.env` file and add your OpenAI API key:

```env
OPENAI_API_KEY=your_actual_openai_api_key_here
```

### 3. Start Application

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode
docker-compose up -d
```

This will start:
- MongoDB on `localhost:27017`
- Backend API on `http://localhost:3001`
- Frontend on `http://localhost:3000`

### 4. Seed Database with FAANG Jobs

```bash
# Execute seed script in backend container
docker-compose exec backend npm run seed
```

### 5. Access Application

Open your browser and navigate to:
```
http://localhost:3000
```

## Local Development (Without Docker)

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Add your OPENAI_API_KEY

# Ensure MongoDB is running locally
# Start development server
npm run dev

# Seed database (in another terminal)
npm run seed
```

Backend will run on `http://localhost:3001`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev
```

Frontend will run on `http://localhost:3000`


## API Documentation

### Base URL
```
http://localhost:3001
```

### Endpoints

#### 1. Upload & Parse Resume
```http
POST /api/resume/parse
Content-Type: multipart/form-data

Body:
  file: [Resume file - PDF/DOCX/TXT]

Response:
{
  "success": true,
  "profile": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "skills": ["JavaScript", "React", "Node.js"],
    "experience": [...],
    "education": [...]
  },
  "historyEntry": {
    "_id": "...",
    "email": "john@example.com",
    "fileName": "resume.pdf",
    "isActive": true,
    "uploadedAt": "2024-11-04T10:00:00.000Z"
  }
}
```

#### 2. Get User Profile
```http
GET /api/resume/profile/:email

Response:
{
  "profile": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "skills": ["JavaScript", "React", "Node.js"],
    "experience": [...],
    "education": [...],
    "summary": "Experienced software engineer..."
  }
}
```

#### 3. Get Resume History
```http
GET /api/resume/history/:email

Response:
{
  "history": [
    {
      "_id": "...",
      "email": "john@example.com",
      "fileName": "resume_v2.pdf",
      "isActive": true,
      "uploadedAt": "2024-11-04T10:00:00.000Z",
      "profileSnapshot": {...}
    }
  ]
}
```

#### 4. Activate Previous Resume
```http
PATCH /api/resume/history/:historyId/activate

Response:
{
  "success": true,
  "message": "Resume activated successfully",
  "historyEntry": {...}
}
```

#### 5. Get All Jobs
```http
GET /api/jobs?email=user@example.com

Response:
{
  "jobs": [
    {
      "_id": "...",
      "company": "Google",
      "title": "Senior Software Engineer",
      "matchScore": 85,
      ...
    }
  ]
}
```

#### 6. Get Job Match Analysis
```http
POST /api/jobs/:id/match
Content-Type: application/json

Body:
{
  "email": "user@example.com"
}

Response:
{
  "job": {...},
  "match": {
    "matchScore": 85,
    "matchingSkills": ["JavaScript", "React"],
    "missingSkills": ["Go"],
    "summary": "Strong match based on..."
  },
  "coverLetter": "Dear Hiring Manager..."
}
```

#### 7. Submit Application (Dummy)
```http
POST /api/jobs/:id/apply
Content-Type: application/json

Body:
{
  "email": "user@example.com",
  "coverLetter": "Dear Hiring Manager..."
}

Response:
{
  "success": true,
  "message": "Application submitted successfully",
  "status": "submitted"
}
```

## Architecture Overview

### System Design

```
┌─────────────┐         ┌──────────────┐         ┌──────────────┐
│             │         │              │         │              │
│   Next.js   │────────▶│   Fastify    │────────▶│   MongoDB    │
│  Frontend   │  HTTP   │   Backend    │  CRUD   │   Database   │
│             │         │              │         │              │
└─────────────┘         └──────────────┘         └──────────────┘
                               │
                               │ API Calls
                               ▼
                        ┌──────────────┐
                        │   OpenAI     │
                        │   GPT-4      │
                        └──────────────┘
```

### Key Components

1. **Frontend (Next.js)**
   - Server-side rendering for SEO
   - Client-side state management
   - Responsive UI with Tailwind CSS
   - File upload with progress tracking

2. **Backend (Fastify)**
   - RESTful API design
   - File parsing (PDF/DOCX)
   - OpenAI GPT-4 integration
   - MongoDB data persistence

3. **AI Integration (OpenAI GPT-4)**
   - Resume parsing and extraction
   - Job matching algorithm
   - Personalized cover letter generation

4. **Database (MongoDB)**
   - User profiles storage
   - Job listings
   - Application history

## Environment Variables

### Backend (.env)
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/ai-apply
OPENAI_API_KEY=sk-...
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Docker Commands

```bash
# Start services
docker-compose up

# Start in background
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild containers
docker-compose up --build

# Seed database
docker-compose exec backend npm run seed

# Access backend shell
docker-compose exec backend sh

# Access MongoDB shell
docker-compose exec mongodb mongosh ai-apply
```

## Testing the Application

### 1. Upload Resume
- Navigate to `http://localhost:3000`
- Upload a sample resume (PDF/DOCX/TXT)
- Wait for AI to parse and extract information (5-10 seconds)
- Verify profile data is displayed correctly inline on the page

### 2. View Profile
- Click "View Full Profile" button
- Navigate to `http://localhost:3000/profile`
- Verify all extracted data is displayed:
  - Name, email, phone
  - Professional summary
  - Skills (as colored badges)
  - Experience (with descriptions)
  - Education
- Test navigation buttons

### 3. Browse Jobs
- Click "Find Matching Jobs" (from upload page or profile page)
- View 10 FAANG jobs with AI-calculated match scores
- Filter by company (Google, Meta, Amazon, Apple, Netflix)
- Verify color-coded match scores: Green (≥80%), Yellow (≥60%), Red (<60%)
- Click "Back to Profile" to return to profile page

### 4. View Job & Apply
- Click on any job card
- Review detailed match analysis:
  - Overall match score
  - Matching skills (what you have)
  - Missing skills (what you need)
  - AI-generated summary
- Read AI-generated personalized cover letter (300-400 words)
- Edit cover letter if needed
- Click "Submit Application"
- Verify success message

### 5. Test Resume History
- Return to home page (`http://localhost:3000`)
- Upload another version of your resume
- Verify resume history section appears
- See both resumes listed with timestamps
- Click "Use This Resume" to activate a previous version
- Verify the profile switches to the older resume data

## Sample FAANG Jobs

The seed script creates 10 jobs across:
- **Google**: Senior SWE, Engineering Manager
- **Meta**: Frontend Engineer, Backend Engineer
- **Amazon**: SDE II, ML Engineer
- **Apple**: iOS Engineer, Cloud Services Engineer
- **Netflix**: Full Stack Engineer, Data Engineer

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
docker-compose ps

# Restart MongoDB
docker-compose restart mongodb
```

### Backend API Not Responding
```bash
# Check backend logs
docker-compose logs backend

# Ensure OpenAI API key is set
docker-compose exec backend printenv | grep OPENAI
```

### Frontend Not Loading
```bash
# Check frontend logs
docker-compose logs frontend

# Rebuild frontend
docker-compose up --build frontend
```

### OpenAI API Errors
- Verify API key is valid and has GPT-4 access
- Check OpenAI account has sufficient credits
- Review rate limits

---