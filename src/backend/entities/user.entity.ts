import { randomUUID } from 'node:crypto';
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('tb_users', {
  id: text('id').primaryKey().$defaultFn(() => randomUUID()),
  password: text('password').notNull(),
  username: text('username').notNull().unique(),
});
