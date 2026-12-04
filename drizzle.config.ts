import { join } from 'node:path';
import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

config({ quiet: true });
config({ path: '.env.local', quiet: true });

const CACHE_PATH = process.env.CACHE_PATH ?? `/opt/openbeats`;

export default defineConfig({
  dbCredentials: {
    url: `file:${join(CACHE_PATH, `openbeats.db`)}`,
  },
  dialect: 'sqlite',
  out: 'src/backend/drizzle/migrations',
  schema: 'src/backend/drizzle/schema.ts',
});
