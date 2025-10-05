/**
 * Database Seed Script
 * Populates the database with sample data for development
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create sample users
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'student@example.com' },
      update: {},
      create: {
        email: 'student@example.com',
        role: 'STUDENT',
        cohort_id: 'cohort-1',
      },
    }),
    prisma.user.upsert({
      where: { email: 'instructor@example.com' },
      update: {},
      create: {
        email: 'instructor@example.com',
        role: 'INSTRUCTOR',
        cohort_id: 'cohort-1',
      },
    }),
    prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: {
        email: 'admin@example.com',
        role: 'ADMIN',
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create sample programs
  const programs = await Promise.all([
    prisma.cRO.upsert({
      where: { id: 'git-101' },
      update: {},
      create: {
        id: 'git-101',
        type: 'PROGRAM',
        version: '1.0.0',
        owner_id: users[1].id, // instructor
        json: {
          title: 'Git Basics',
          description: 'Learn the fundamentals of Git version control',
          difficulty: 'beginner',
          estimated_duration: 120,
          lessons: ['git-init', 'git-commit', 'git-branch', 'git-merge'],
          prerequisites: [],
          tags: ['git', 'version-control', 'beginner'],
          objectives: [
            'Understand version control concepts',
            'Initialize Git repositories',
            'Make commits and track changes',
            'Work with branches and merges'
          ]
        },
      },
    }),
    prisma.cRO.upsert({
      where: { id: 'github-flow' },
      update: {},
      create: {
        id: 'github-flow',
        type: 'PROGRAM',
        version: '1.0.0',
        owner_id: users[1].id, // instructor
        json: {
          title: 'GitHub Flow',
          description: 'Master collaborative development with GitHub',
          difficulty: 'intermediate',
          estimated_duration: 180,
          lessons: ['github-setup', 'pull-requests', 'code-review', 'issues'],
          prerequisites: ['git-101'],
          tags: ['github', 'collaboration', 'intermediate'],
          objectives: [
            'Set up GitHub repositories',
            'Create and manage pull requests',
            'Conduct code reviews',
            'Use GitHub Issues for project management'
          ]
        },
      },
    }),
    prisma.cRO.upsert({
      where: { id: 'dsa-fundamentals' },
      update: {},
      create: {
        id: 'dsa-fundamentals',
        type: 'PROGRAM',
        version: '1.0.0',
        owner_id: users[1].id, // instructor
        json: {
          title: 'Data Structures & Algorithms',
          description: 'Core DS&A concepts and problem solving',
          difficulty: 'advanced',
          estimated_duration: 300,
          lessons: ['arrays', 'linked-lists', 'trees', 'graphs', 'sorting', 'searching'],
          prerequisites: [],
          tags: ['algorithms', 'data-structures', 'advanced'],
          objectives: [
            'Master fundamental data structures',
            'Implement common algorithms',
            'Analyze time and space complexity',
            'Solve coding interview problems'
          ]
        },
      },
    }),
  ]);

  console.log(`✅ Created ${programs.length} programs`);

  // Create sample lessons
  const lessons = await Promise.all([
    prisma.cRO.upsert({
      where: { id: 'git-init' },
      update: {},
      create: {
        id: 'git-init',
        type: 'LESSON',
        version: '1.0.0',
        owner_id: users[1].id, // instructor
        json: {
          title: 'Initialize a Git Repository',
          description: 'Learn how to create and initialize Git repositories',
          steps: [
            {
              id: 'step-1',
              kind: 'instruction',
              text: 'Open your terminal and navigate to your project directory',
              actions: [
                {
                  type: 'cmd',
                  cmd: 'cd /path/to/your/project'
                }
              ]
            },
            {
              id: 'step-2',
              kind: 'task',
              text: 'Initialize a new Git repository',
              actions: [
                {
                  type: 'cmd',
                  cmd: 'git init'
                }
              ],
              checks: [
                {
                  type: 'cmd',
                  cmd: 'ls -la',
                  expect: '.git'
                }
              ]
            }
          ],
          knowledgeChecks: [
            {
              id: 'q1',
              kind: 'mcq',
              prompt: 'What does `git init` do?',
              choices: [
                'Creates a new branch',
                'Initializes a new Git repository',
                'Commits changes',
                'Pushes to remote'
              ],
              answerIndex: 1,
              rationale: 'git init creates a new Git repository in the current directory'
            }
          ],
          references: [
            {
              title: 'Git Documentation - Getting Started',
              url: 'https://git-scm.com/docs/gittutorial'
            }
          ]
        },
      },
    }),
    prisma.cRO.upsert({
      where: { id: 'dsa-two-sum' },
      update: {},
      create: {
        id: 'dsa-two-sum',
        type: 'DSA_PROBLEM',
        version: '1.0.0',
        owner_id: users[1].id, // instructor
        json: {
          title: 'Two Sum',
          description: 'Find two numbers that add up to a target value',
          statement: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
          langs: ['typescript', 'python', 'java'],
          io: {
            input: 'array<int>, int',
            output: 'array<int>'
          },
          examples: [
            {
              in: '[2,7,11,15], 9',
              out: '[0,1]',
              explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'
            }
          ],
          tests: {
            public: [
              {
                in: '[3,3], 6',
                out: '[0,1]'
              }
            ],
            private: [
              'large array with negative numbers',
              'no solution case',
              'duplicate numbers'
            ]
          },
          checker: {
            type: 'ioequality'
          },
          rubric: [
            {
              metric: 'time',
              target: 'O(n)'
            },
            {
              metric: 'space',
              target: 'O(n)'
            }
          ],
          references: [
            {
              title: 'LeetCode Two Sum',
              url: 'https://leetcode.com/problems/two-sum/'
            }
          ]
        },
      },
    }),
  ]);

  console.log(`✅ Created ${lessons.length} lessons`);

  // Create sample enrollments
  const enrollments = await Promise.all([
    prisma.enrollment.upsert({
      where: {
        user_id_program_id: {
          user_id: users[0].id,
          program_id: 'git-101'
        }
      },
      update: {},
      create: {
        user_id: users[0].id,
        program_id: 'git-101',
        progress: {
          current_lesson: 'git-init',
          completed_lessons: [],
          total_progress: 0
        }
      },
    }),
  ]);

  console.log(`✅ Created ${enrollments.length} enrollments`);

  // Create sample progress events
  const progressEvents = await Promise.all([
    prisma.progress.create({
      data: {
        user_id: users[0].id,
        program_id: 'git-101',
        event: 'program_enrolled',
        data: {
          program_id: 'git-101',
          enrolled_at: new Date().toISOString()
        }
      },
    }),
    prisma.progress.create({
      data: {
        user_id: users[0].id,
        program_id: 'git-101',
        event: 'lesson_started',
        data: {
          lesson_id: 'git-init',
          started_at: new Date().toISOString()
        }
      },
    }),
  ]);

  console.log(`✅ Created ${progressEvents.length} progress events`);

  // Create sample submissions
  const submissions = await Promise.all([
    prisma.submission.create({
      data: {
        user_id: users[0].id,
        cro_id: 'dsa-two-sum',
        lang: 'typescript',
        status: 'AC',
        score: 100,
        metrics: {
          runtime: 45,
          memory: 12,
          tests_passed: 10,
          total_tests: 10
        }
      },
    }),
  ]);

  console.log(`✅ Created ${submissions.length} submissions`);

  console.log('🎉 Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
