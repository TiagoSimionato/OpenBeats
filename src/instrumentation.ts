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

    const { userRepository } = await import('backend/repositories/user.repository');
    const users = await userRepository.findMany();
    if (users.length === 0) {
      const { createDefaultUser } = await import('backend/repositories/user.repository');
      await createDefaultUser();
    }

    const { releasesRepository } = await import('backend/repositories/releases.repository');
    const releases = await releasesRepository.findMany();
    if (releases.length === 0) {
      const { libraryManagerService } = await import('backend/services/library');
      libraryManagerService.scanner.scanLibrary();
    }
  }
};
