import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { CONFIGS } from 'configs/constants';
import { drizzle } from 'drizzle-orm/libsql';
import { relations } from './relations';

mkdirSync(dirname(CONFIGS.DB_PATH), { recursive: true });

export const db = drizzle(`file:${CONFIGS.DB_PATH}`, { relations });
