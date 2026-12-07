import type { Track } from 'common/types/requests/releases';
import { db } from 'backend/drizzle/drizzle';
import { tracks } from 'backend/entities/track.entity';
import { eq } from 'drizzle-orm';

const get = async (id: string) => await db.query.tracks.findFirst({
  where: { id },
});

const list = async () => await db.query.tracks.findMany();

const upsert = async (track: typeof tracks.$inferInsert) => await db.insert(tracks).values(track).onConflictDoUpdate({
  set: track,
  target: tracks.id,
});

const upsertTrack = async (track: Track) => {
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
  return await upsert(libraryTrack);
};

const remove = async (id: string) => await db.delete(tracks).where(eq(tracks.id, id));

export const trackService = {
  delete: remove,
  get,
  list,
  upsert,
  upsertTrack,
};
