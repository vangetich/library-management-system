import 'dotenv/config';
import { defineConfig } from '@prisma/prisma7/config';

export default defineConfig({
  schema: 'api/prisma/schema.prisma',
  migrations: {
    path: 'api/prisma/migrations',
    seed: 'node --experimental-strip-types --env-file=.env api/prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL!,
  },
});
