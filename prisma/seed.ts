import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 12);

  // Create default user
  const user = await prisma.user.upsert({
    where: { email: 'demo@designflow.ai' },
    update: {},
    create: {
      id: 'default-user',
      email: 'demo@designflow.ai',
      name: 'Demo User',
      passwordHash,
      brand: {
        create: {
          name: 'DesignFlow AI',
          primaryColor: '#6366F1',
          secondaryColor: '#1F2937',
          accentColor: '#F59E0B',
          headingFont: 'Inter',
          bodyFont: 'Inter',
          style: 'modern',
          tone: 'professional',
          guidelines: 'Clean, modern, and professional aesthetic with plenty of whitespace.',
        },
      },
    },
  });

  console.log({ user });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
