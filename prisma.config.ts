import 'dotenv/config';
import { definePrismaConfig } from '@prisma/cli-engine';
import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';

export default definePrismaConfig({
  orm: ormConfig({
    contract: "./src/prisma/contract.prisma",
    db: {
      // Use Neon's direct URL for migrations; the app uses the pooled URL.
      connection:
        process.env['DATABASE_URL_UNPOOLED'] ?? process.env['DATABASE_URL']!,
    },
  }),
});
