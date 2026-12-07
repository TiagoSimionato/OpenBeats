import 'reflect-metadata';

export const register = async () => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('configs/loggger');

    const path = await import('node:path');
    const { migrate } = await import('drizzle-orm/libsql/migrator');
    const { db } = await import('backend/drizzle/drizzle');
    await migrate(db, {
      migrationsFolder: path.join(process.cwd(), 'src/backend/drizzle/migrations'),
    });

    const { randomUUID } = await import('node:crypto');
    process.env.AUTH_SECRET = process.env.JWT_SECRET ?? `${randomUUID().toString()}`;

    const { userService } = await import('backend/services/entities/user.service');
    const users = await userService.list();
    if (users.length === 0) {
      await userService.createDefaultUser();
    }

    const { releaseService } = await import('backend/services/entities/release.service');
    const releases = await releaseService.list();
    if (releases.length === 0) {
      const { libraryManagerService } = await import('backend/services/library');
      libraryManagerService.scanner.scanLibrary();
    }
  }
};
