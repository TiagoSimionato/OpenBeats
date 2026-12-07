import type { ChangePasswordRequest } from 'backend/requests/changePassword.dto';
import { db } from 'backend/drizzle/drizzle';
import { users } from 'backend/entities/user.entity';
import { BadRequestError } from 'backend/exceptions/http';
import * as bcrypt from 'bcrypt';
import { CONFIGS } from 'configs/constants';

const createDefaultUser = async () => {
  const password = CONFIGS.DEFAULT_PASSWORD ?? Math.random().toString(36).substring(2);

  await db.insert(users).values({
    password: await bcrypt.hash(password, 10),
    username: CONFIGS.DEFAULT_USER,
  }).onConflictDoNothing();

  console.log(`created default user [${CONFIGS.DEFAULT_USER}] with password [${password}]`);
};

const get = async (username: string) => await db.query.users.findFirst({
  where: { username },
});

const list = async () => await db.query.users.findMany();

const changeUserPassword = async (username: string, changePasswordRequest: ChangePasswordRequest) => {
  const user = await get(username);
  if (!user) {
    throw new BadRequestError();
  }

  if (!bcrypt.compareSync(changePasswordRequest.currentPassword, user.password))
    throw new BadRequestError();

  user.password = await bcrypt.hash(changePasswordRequest.newPassword, 10);
  await db.insert(users).values(user).onConflictDoUpdate({
    set: user,
    target: users.id,
  });
};

export const userService = {
  changeUserPassword,
  createDefaultUser,
  get,
  list,
};
