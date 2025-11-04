import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import dotenv from 'dotenv';
import { connectDatabase } from './config/database';
import resumeRoutes from './routes/resume.routes';
import jobsRoutes from './routes/jobs.routes';

// Load environment variables
dotenv.config();

const fastify = Fastify({
  logger: process.env.NODE_ENV === 'production' ? true : {
    level: 'info'
  }
});

// Register plugins
fastify.register(cors, {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
});

fastify.register(multipart, {
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB max file size
  }
});

// Register Swagger
fastify.register(swagger, {
  openapi: {
    info: {
      title: 'AI Job Apply API',
      description: 'API documentation for AI-powered job application assistant',
      version: '1.0.0'
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server'
      }
    ],
    tags: [
      { name: 'resume', description: 'Resume parsing and management endpoints' },
      { name: 'jobs', description: 'Job listings and matching endpoints' },
      { name: 'health', description: 'Health check endpoint' }
    ]
  }
});

fastify.register(swaggerUi, {
  routePrefix: '/docs',
  uiConfig: {
    docExpansion: 'list',
    deepLinking: true
  },
  staticCSP: true,
  transformStaticCSP: (header) => header
});

// Health check
fastify.get('/health', {
  schema: {
    tags: ['health'],
    description: 'Health check endpoint',
    response: {
      200: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          timestamp: { type: 'string' }
        }
      }
    }
  }
}, async (request, reply) => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Register routes
fastify.register(resumeRoutes, { prefix: '/api/resume' });
fastify.register(jobsRoutes, { prefix: '/api/jobs' });

// Start server
const start = async () => {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Start server
    const port = parseInt(process.env.PORT || '3001', 10);
    await fastify.listen({ port, host: '0.0.0.0' });

    console.log(`\n🚀 Server running on http://localhost:${port}`);
    console.log(`📚 Swagger docs available at http://localhost:${port}/docs`);
    console.log(`✅ Health check available at http://localhost:${port}/health\n`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
