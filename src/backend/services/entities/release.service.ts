import type { Track } from 'common/types/requests/releases';
import { db } from 'backend/drizzle/drizzle';
import { releases } from 'backend/entities/release.entity';
import { eq } from 'drizzle-orm';

const get = async (id: string) => await db.query.releases.findFirst({
  where: { id },
  with: {
    tracks: {
      orderBy: { disc: 'asc', trackNumber: 'asc' },
    },
  },
});

const list = async () => await db.query.releases.findMany({
  with: {
    tracks: {
      orderBy: { disc: 'asc', trackNumber: 'asc' },
    },
  },
});

const upsert = async (release: typeof releases.$inferInsert) =>
  await db.insert(releases).values(release).onConflictDoUpdate({
    set: release,
    target: releases.id,
  });

const upsertRelease = async (track: Track) => {
  const release = {
    album: track.album,
    albumArtist: track.artist,
    coverPath: track.coverPath ? track['MusicBrainz Album Id'] : undefined,
    discTotal: track.Disctotal,
    id: track['MusicBrainz Album Id'],
    musicBrainzAlbumArtistId: track['MusicBrainz Album Artist Id'],
    musicBrainzAlbumId: track['MusicBrainz Album Id'],
    musicBrainzAlbumReleaseCountry: track['MusicBrainz Album Release Country'],
    musicBrainzAlbumStatus: track['MusicBrainz Album Status'],
    musicBrainzArtistId: track['MusicBrainz Artist Id'],
    musicBrainzReleaseGroupId: track['MusicBrainz Release Group Id'],
    originalYear: track.originalyear,
    publisher: track.publisher,
    releaseDate: track.date,
    releaseType: track['MusicBrainz Album Type'],
    tmed: track.TMED,
    trackCount: track.Tracktotal,
  };
  return await upsert(release);
};

const update = async (id: string, release: Partial<typeof releases.$inferInsert>) => await db.update(releases).set(release).where(eq(releases.id, id));

const remove = async (id: string) => await db.delete(releases).where(eq(releases.id, id));

export const releaseService = {
  delete: remove,
  get,
  list,
  update,
  upsert,
  upsertRelease,
};
