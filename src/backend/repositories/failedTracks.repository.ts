import { db } from 'backend/drizzle/drizzle';
import { failedTracks } from 'backend/drizzle/schema';
import { and, eq } from 'drizzle-orm';

export const failedTracksRepository = {
  deleteMany: async ({ where }: { where: { releaseId?: string; trackId: string } }) =>
    db.delete(failedTracks).where(where.releaseId
      ? and(
          eq(failedTracks.releaseId, where.releaseId),
          eq(failedTracks.trackId, where.trackId),
        )
      : eq(failedTracks.trackId, where.trackId)),

  findMany: async () => db.select().from(failedTracks),

  upsert: async ({ create, update }: {
    create: typeof failedTracks.$inferInsert;
    update: typeof failedTracks.$inferInsert;
    where: { trackId_releaseId: { releaseId: string; trackId: string } };
  }) => db.insert(failedTracks).values(create).onConflictDoUpdate({
    set: update,
    target: [failedTracks.trackId, failedTracks.releaseId],
  }),
};
