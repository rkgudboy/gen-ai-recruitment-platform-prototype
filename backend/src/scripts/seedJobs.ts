import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Job from '../models/Job';

dotenv.config();

const faangJobs = [
  {
    company: 'Google',
    title: 'Senior Software Engineer',
    location: 'Mountain View, CA',
    type: 'Full-time',
    salary: '$180,000 - $250,000',
    description: 'Join Google\'s Core team to build the technical foundation behind Google\'s flagship products. Work on distributed systems, large-scale storage solutions, and cutting-edge technologies that impact billions of users worldwide.',
    requirements: [
      '5+ years of software development experience',
      'Strong proficiency in Java, C++, or Python',
      'Experience with distributed systems and large-scale applications',
      'Bachelor\'s degree in Computer Science or equivalent'
    ],
    skills: ['Java', 'C++', 'Python', 'Distributed Systems', 'Algorithms', 'System Design'],
    posted: new Date()
  },
  {
    company: 'Meta',
    title: 'Frontend Engineer',
    location: 'Menlo Park, CA',
    type: 'Full-time',
    salary: '$160,000 - $220,000',
    description: 'Build delightful user experiences for Meta\'s family of apps including Facebook, Instagram, and WhatsApp. Work with React, GraphQL, and modern frontend technologies to create products used by billions.',
    requirements: [
      '3+ years of frontend development experience',
      'Expert knowledge of React, JavaScript/TypeScript',
      'Experience with state management (Redux, Recoil)',
      'Strong understanding of web performance optimization'
    ],
    skills: ['React', 'TypeScript', 'JavaScript', 'GraphQL', 'Redux', 'CSS', 'Web Performance'],
    posted: new Date()
  },
  {
    company: 'Amazon',
    title: 'Software Development Engineer II',
    location: 'Seattle, WA',
    type: 'Full-time',
    salary: '$150,000 - $200,000',
    description: 'Work on AWS infrastructure services that power millions of customers worldwide. Design and implement highly scalable, reliable systems that handle massive traffic and data volumes.',
    requirements: [
      '3+ years of professional software development experience',
      'Experience with object-oriented design and coding',
      'Proficiency in at least one modern programming language (Java, Python, Go)',
      'Knowledge of cloud computing and distributed systems'
    ],
    skills: ['Java', 'Python', 'AWS', 'Microservices', 'Docker', 'Kubernetes', 'System Design'],
    posted: new Date()
  },
  {
    company: 'Apple',
    title: 'iOS Software Engineer',
    location: 'Cupertino, CA',
    type: 'Full-time',
    salary: '$170,000 - $230,000',
    description: 'Join Apple\'s iOS team to create the next generation of features for iPhone and iPad. Work on frameworks and applications that define the mobile experience for millions of users.',
    requirements: [
      '3+ years of iOS development experience',
      'Expert knowledge of Swift and iOS SDK',
      'Strong understanding of iOS design patterns and best practices',
      'Experience with UIKit, SwiftUI, and Core Data'
    ],
    skills: ['Swift', 'iOS', 'UIKit', 'SwiftUI', 'Objective-C', 'Xcode', 'Mobile Development'],
    posted: new Date()
  },
  {
    company: 'Netflix',
    title: 'Full Stack Engineer',
    location: 'Los Gatos, CA',
    type: 'Full-time',
    salary: '$165,000 - $225,000',
    description: 'Build the streaming platform that entertains over 200 million members worldwide. Work across the full stack to create seamless experiences from content discovery to playback.',
    requirements: [
      '4+ years of full stack development experience',
      'Strong proficiency in React and Node.js',
      'Experience with both SQL and NoSQL databases',
      'Understanding of video streaming technologies'
    ],
    skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'PostgreSQL', 'AWS', 'Microservices'],
    posted: new Date()
  },
  {
    company: 'Google',
    title: 'Engineering Manager',
    location: 'San Francisco, CA',
    type: 'Full-time',
    salary: '$220,000 - $320,000',
    description: 'Lead a team of talented engineers building infrastructure for Google Cloud. Drive technical strategy, mentor engineers, and deliver high-impact projects that serve enterprise customers.',
    requirements: [
      '8+ years of software development experience',
      '3+ years of people management experience',
      'Track record of leading successful engineering teams',
      'Strong technical background in distributed systems or cloud computing'
    ],
    skills: ['Leadership', 'System Design', 'Cloud Computing', 'Team Management', 'Strategy', 'Architecture'],
    posted: new Date()
  },
  {
    company: 'Meta',
    title: 'Backend Engineer - Infrastructure',
    location: 'Remote',
    type: 'Full-time',
    salary: '$155,000 - $210,000',
    description: 'Build scalable backend infrastructure that powers Meta\'s social platforms. Work on high-performance systems, data pipelines, and APIs that handle billions of requests daily.',
    requirements: [
      '3+ years of backend development experience',
      'Strong coding skills in Python, Java, or Go',
      'Experience with databases (MySQL, PostgreSQL, Cassandra)',
      'Knowledge of caching strategies and message queues'
    ],
    skills: ['Python', 'Java', 'Go', 'MySQL', 'Redis', 'Kafka', 'API Design', 'Microservices'],
    posted: new Date()
  },
  {
    company: 'Amazon',
    title: 'Machine Learning Engineer',
    location: 'Boston, MA',
    type: 'Full-time',
    salary: '$170,000 - $240,000',
    description: 'Apply machine learning to solve complex problems in e-commerce, recommendations, and fraud detection. Work with massive datasets and deploy models at Amazon scale.',
    requirements: [
      '3+ years of ML engineering experience',
      'Strong foundation in machine learning algorithms',
      'Experience with PyTorch or TensorFlow',
      'Proficiency in Python and data processing tools'
    ],
    skills: ['Python', 'Machine Learning', 'PyTorch', 'TensorFlow', 'AWS SageMaker', 'Data Science', 'Spark'],
    posted: new Date()
  },
  {
    company: 'Apple',
    title: 'Software Engineer - Cloud Services',
    location: 'Austin, TX',
    type: 'Full-time',
    salary: '$160,000 - $215,000',
    description: 'Build and maintain cloud services that power Apple\'s ecosystem including iCloud, App Store, and Apple Music. Ensure reliability, security, and performance at massive scale.',
    requirements: [
      '4+ years of backend development experience',
      'Experience with distributed systems and cloud platforms',
      'Strong coding skills in Java, Go, or Python',
      'Knowledge of databases and caching systems'
    ],
    skills: ['Java', 'Go', 'Kubernetes', 'Distributed Systems', 'PostgreSQL', 'Redis', 'Monitoring'],
    posted: new Date()
  },
  {
    company: 'Netflix',
    title: 'Data Engineer',
    location: 'Remote',
    type: 'Full-time',
    salary: '$150,000 - $205,000',
    description: 'Build data pipelines and infrastructure that power Netflix\'s analytics and recommendation systems. Work with petabytes of data to derive insights that improve user experience.',
    requirements: [
      '3+ years of data engineering experience',
      'Strong SQL and Python skills',
      'Experience with Spark, Airflow, or similar tools',
      'Knowledge of data warehousing and ETL processes'
    ],
    skills: ['Python', 'SQL', 'Spark', 'Airflow', 'AWS', 'Data Modeling', 'ETL', 'BigQuery'],
    posted: new Date()
  },
  {
    company: 'Stripe',
    title: 'Senior Full Stack Engineer - Payments',
    location: 'San Francisco, CA',
    type: 'Full-time',
    salary: '$175,000 - $245,000',
    description: 'Build the payment infrastructure that powers millions of businesses worldwide. Work on integrating payment gateways, building checkout flows, and creating seamless payment experiences using Node.js, React, and TypeScript.',
    requirements: [
      '5+ years of full stack development experience',
      'Expert knowledge of Node.js, Express, and React',
      'Experience with payment gateway integrations (Razorpay, PayU, Stripe)',
      'Strong understanding of API design and RESTful services',
      'Experience with e-commerce and transaction processing'
    ],
    skills: ['Node.js', 'React', 'TypeScript', 'Express.js', 'Payment Gateways', 'MongoDB', 'PostgreSQL', 'API Design'],
    posted: new Date()
  },
  {
    company: 'Shopify',
    title: 'Senior Software Engineer - E-commerce Platform',
    location: 'Toronto, Canada (Remote)',
    type: 'Full-time',
    salary: '$160,000 - $220,000',
    description: 'Build and scale Shopify\'s e-commerce platform that powers over 1 million merchants. Work on shopping cart optimization, catalog management, and checkout experiences with modern JavaScript frameworks.',
    requirements: [
      '5+ years of software development experience',
      'Strong proficiency in Node.js, React, and JavaScript/TypeScript',
      'Experience building e-commerce platforms or shopping cart systems',
      'Knowledge of payment processing and order management',
      'Experience with CMS platforms (WordPress, Woocommerce) is a plus'
    ],
    skills: ['Node.js', 'React', 'JavaScript', 'TypeScript', 'E-commerce', 'Shopping Cart', 'PostgreSQL', 'GraphQL'],
    posted: new Date()
  },
  {
    company: 'Amazon',
    title: 'Technical Lead - HealthTech',
    location: 'Bangalore, India',
    type: 'Full-time',
    salary: '$140,000 - $190,000',
    description: 'Lead engineering team building Amazon Pharmacy and healthcare services. Drive technical decisions for medication ordering, prescription management, and healthcare delivery platforms serving millions of customers.',
    requirements: [
      '7+ years of software development experience',
      '2+ years in technical leadership or lead engineer role',
      'Expertise in Node.js, React, Python, and modern web frameworks',
      'Experience in healthcare, pharmacy, or e-commerce domains',
      'Track record of building scalable consumer-facing products'
    ],
    skills: ['Node.js', 'React', 'Python', 'AngularJS', 'Technical Leadership', 'System Architecture', 'HealthTech', 'AWS'],
    posted: new Date()
  },
  {
    company: 'Google',
    title: 'Staff Product Engineer - Consumer Apps',
    location: 'Gurgaon, India',
    type: 'Full-time',
    salary: '$150,000 - $210,000',
    description: 'Own end-to-end product development for Google\'s consumer-facing applications. Work on user growth initiatives, app optimization, and feature development that impacts millions of users in India and globally.',
    requirements: [
      '6+ years of full stack development experience',
      'Strong experience with Node.js, React, Angular, and Python',
      'Track record of shipping high-impact consumer products',
      'Experience with mobile app optimization and user growth',
      'Strong product sense and ability to work with cross-functional teams'
    ],
    skills: ['Node.js', 'React', 'AngularJS', 'Python', 'Product Development', 'Mobile Optimization', 'SEO/SEM', 'Google Analytics'],
    posted: new Date()
  },
  {
    company: 'Meta',
    title: 'Engineering Manager - Full Stack',
    location: 'Menlo Park, CA',
    type: 'Full-time',
    salary: '$210,000 - $300,000',
    description: 'Lead a team of full stack engineers building innovative features for Meta\'s platforms. Drive technical excellence, mentor engineers, and deliver high-quality products using React, Node.js, and modern web technologies.',
    requirements: [
      '8+ years of software development experience',
      '2+ years of engineering management or technical leadership',
      'Deep expertise in full stack development (React, Node.js, Python)',
      'Experience with Single Sign-On, OAuth, authentication systems',
      'Strong communication skills and mentorship experience'
    ],
    skills: ['Engineering Management', 'Node.js', 'React', 'Python', 'Team Leadership', 'System Architecture', 'OAuth', 'Mentorship'],
    posted: new Date()
  }
];

async function seedJobs() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-apply';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Clear existing jobs
    await Job.deleteMany({});
    console.log('🗑️  Cleared existing jobs');

    // Insert FAANG jobs
    const insertedJobs = await Job.insertMany(faangJobs);
    console.log(`✅ Seeded ${insertedJobs.length} FAANG jobs`);

    console.log('\n📋 Jobs by company:');
    const companies = ['Google', 'Meta', 'Amazon', 'Apple', 'Netflix', 'Stripe', 'Shopify'];
    for (const company of companies) {
      const count = insertedJobs.filter(job => job.company === company).length;
      console.log(`   ${company}: ${count} jobs`);
    }

    await mongoose.connection.close();
    console.log('\n✅ Database seeding completed successfully!\n');
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seedJobs();
