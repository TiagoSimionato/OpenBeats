import { db } from 'backend/drizzle/drizzle';
import { failedTracks } from 'backend/entities/failedTrack.entity';
import { and, eq } from 'drizzle-orm';

const get = async ({ releaseId, trackId }: { releaseId: string; trackId: string }) => db.query.failedTracks.findFirst({
  where: { releaseId, trackId },
});

const list = async () => await db.query.failedTracks.findMany();

const upsert = async (failedTrack: typeof failedTracks.$inferInsert) => await db.insert(failedTracks).values(failedTrack).onConflictDoUpdate({
  set: failedTrack,
  target: [failedTracks.trackId, failedTracks.releaseId],
});

const remove = async ({ releaseId, trackId }: { releaseId?: string; trackId: string }) => await db.delete(failedTracks).where(releaseId
  ? and(eq(failedTracks.releaseId, releaseId), eq(failedTracks.trackId, trackId))
  : eq(failedTracks.trackId, trackId));

export const failedTrackService = {
  delete: remove,
  get,
  list,
  upsert,
};
