import { db } from 'backend/drizzle/drizzle';
import { users } from 'backend/drizzle/schema';
import * as bcrypt from 'bcrypt';
import { CONFIGS } from 'configs/constants';
import { eq } from 'drizzle-orm';

export const createDefaultUser = async () => {
  const password = CONFIGS.DEFAULT_PASSWORD ?? Math.random().toString(36).substring(2);

  await db.insert(users).values({
    password: await bcrypt.hash(password, 10),
    username: CONFIGS.DEFAULT_USER,
  }).onConflictDoNothing();

  console.log(`created default user [${CONFIGS.DEFAULT_USER}] with password [${password}]`);
};

export const userRepository = {
  findFirst: async ({ where }: { where: { id?: string; username?: string } }) => {
    const condition = where.id
      ? eq(users.id, where.id)
      : where.username
        ? eq(users.username, where.username)
        : undefined;
    if (!condition)
      return undefined;
    const [user] = await db.select().from(users).where(condition).limit(1);
    return user;
  },

  findMany: async () => db.select().from(users),

  upsert: async ({ create, update }: {
    create: typeof users.$inferInsert;
    update: typeof users.$inferInsert;
    where: { id: string };
  }) => db.insert(users).values(create).onConflictDoUpdate({
    set: update,
    target: users.id,
  }),
};
