import type { Track } from 'common/types/requests/releases';
import { db } from 'backend/drizzle/drizzle';
import { tracks } from 'backend/drizzle/schema';
import { eq } from 'drizzle-orm';

export const trackRepository = {
  delete: async ({ where }: { where: { id: string } }) =>
    db.delete(tracks).where(eq(tracks.id, where.id)),

  findFirst: async ({ where }: { where: { id?: string; releaseId?: string } }) => {
    const condition = where.id
      ? eq(tracks.id, where.id)
      : where.releaseId
        ? eq(tracks.releaseId, where.releaseId)
        : undefined;
    if (!condition)
      return undefined;
    const [track] = await db.select().from(tracks).where(condition).limit(1);
    return track;
  },

  findMany: async () => db.select().from(tracks),

  upsert: async ({ create, update }: {
    create: typeof tracks.$inferInsert;
    update: typeof tracks.$inferInsert;
    where: { id: string };
  }) => db.insert(tracks).values(create).onConflictDoUpdate({
    set: update,
    target: tracks.id,
  }),
};

export const upsertTrack = async (track: Track) => {
  const libraryTrack = {
    artist: track.artist,
    artistSort: track['artist-sort'],
    disc: track.disc,
    downloadPath: track.trackPath ?? '',
    genre: track.genre.join('; '),
    id: track['MusicBrainz Track Id'],
    musicBrainzReleaseTrackId: track['MusicBrainz Release Track Id'],
    musicBrainzTrackId: track['MusicBrainz Track Id'],
    releaseId: track['MusicBrainz Album Id'],
    title: track.title,
    trackNumber: track.track,
    ts02: track.TSO2,
  };
  await trackRepository.upsert({
    create: libraryTrack,
    update: libraryTrack,
    where: { id: libraryTrack.id },
  });
};
