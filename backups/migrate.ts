import { PrismaClient } from '@prisma/client';
import { withAccelerate } from '@prisma/extension-accelerate';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Initialize Prisma client with accelerate extension
const prisma = new PrismaClient().$extends(withAccelerate());

// Path to JSON files
const TEACHERS_FILE = path.join(__dirname, 'teacher-review-app', 'data', 'teachers.json');
const REVIEWS_FILE = path.join(__dirname, 'teacher-review-app', 'data', 'reviews.json');

// Types based on JSON structure
interface TeacherJSON {
  id: string;
  name: string;
  field: string;
  experience: number;
  photo: string;
  bio?: string;
}

interface ReviewMetrics {
  teaching: number;
  knowledge: number;
  engagement: number;
  approachability: number;
  responsiveness: number;
}

interface ReviewJSON {
  id: string;
  createdAt: string;
  status: string;
  sentiment: string;
  teacherId: string;
  teacherName: string;
  studentName: string;
  comment: string;
  metrics: ReviewMetrics;
  rating: number;
}

async function main() {
  try {
    console.log('Starting migration...');

    // Read JSON data
    const teachersData: TeacherJSON[] = JSON.parse(fs.readFileSync(TEACHERS_FILE, 'utf8'));
    const reviewsData: ReviewJSON[] = JSON.parse(fs.readFileSync(REVIEWS_FILE, 'utf8'));

    console.log(`Found ${teachersData.length} teachers and ${reviewsData.length} reviews to migrate.`);

    // Migrate teachers
    console.log('Migrating teachers...');
    for (const teacher of teachersData) {
      await prisma.teacher.upsert({
        where: { id: teacher.id },
        update: {
          name: teacher.name,
          field: teacher.field,
          experience: teacher.experience,
          photo: teacher.photo,
          bio: teacher.bio || null,
        },
        create: {
          id: teacher.id,
          name: teacher.name,
          field: teacher.field,
          experience: teacher.experience,
          photo: teacher.photo,
          bio: teacher.bio || null,
        },
      });
    }
    console.log('Teachers migration completed.');

    // Migrate reviews
    console.log('Migrating reviews...');
    for (const review of reviewsData) {
      await prisma.review.upsert({
        where: { id: review.id },
        update: {
          createdAt: new Date(review.createdAt),
          status: review.status,
          sentiment: review.sentiment,
          teacherId: review.teacherId,
          teacherName: review.teacherName,
          studentName: review.studentName,
          comment: review.comment,
          metrics: review.metrics,
          rating: review.rating,
        },
        create: {
          id: review.id,
          createdAt: new Date(review.createdAt),
          status: review.status,
          sentiment: review.sentiment,
          teacherId: review.teacherId,
          teacherName: review.teacherName,
          studentName: review.studentName,
          comment: review.comment,
          metrics: review.metrics,
          rating: review.rating,
        },
      });
    }
    console.log('Reviews migration completed.');

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .then(() => console.log('Migration script executed.'))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
