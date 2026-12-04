import type { Pagination } from 'backend/requests/pagination.dto';
import type { ReleasesFilters } from 'backend/requests/releases.dto';
import type { LibraryReleaseData } from 'common/types/requests/library';
import type { Track } from 'common/types/requests/releases';
import { db } from 'backend/drizzle/drizzle';
import { releases, tracks } from 'backend/drizzle/schema';
import { asc, eq, sql } from 'drizzle-orm';

type ReleaseRow = typeof releases.$inferSelect;
type ReleaseWithTracks = ReleaseRow & { tracks: (typeof tracks.$inferSelect)[] };

async function findReleaseWithTracks(args: {
  include: { tracks: { orderBy?: { trackNumber?: 'asc' | 'desc' | string } } | true };
  where: { id: string };
}): Promise<ReleaseWithTracks | undefined>;
async function findReleaseWithTracks(args: {
  include?: undefined;
  where: { id: string };
}): Promise<ReleaseRow | undefined>;
async function findReleaseWithTracks(args: {
  include?: { tracks: { orderBy?: { trackNumber?: 'asc' | 'desc' | string } } | true };
  where: { id: string };
}) {
  const [release] = await db.select().from(releases).where(eq(releases.id, args.where.id)).limit(1);
  if (!release)
    return undefined;
  if (!args.include?.tracks)
    return release;

  const releaseTracks = await db.select().from(tracks).where(eq(tracks.releaseId, release.id)).orderBy(asc(tracks.disc), asc(tracks.trackNumber));
  return { ...release, tracks: releaseTracks };
}

async function findReleasesWithTracks(args: {
  include: { tracks: { orderBy?: { trackNumber?: 'asc' | 'desc' | string } } | true };
}): Promise<ReleaseWithTracks[]>;
async function findReleasesWithTracks(args?: { include?: undefined }): Promise<ReleaseRow[]>;
async function findReleasesWithTracks(args?: {
  include?: { tracks: { orderBy?: { trackNumber?: 'asc' | 'desc' | string } } | true };
}) {
  const rows = await db.select().from(releases);
  if (!args?.include?.tracks)
    return rows;
  return Promise.all(rows.map(async release => ({
    ...release,
    tracks: await db.select().from(tracks).where(eq(tracks.releaseId, release.id)).orderBy(asc(tracks.disc), asc(tracks.trackNumber)),
  })));
}

export const releasesRepository = {
  delete: async ({ where }: { where: { id: string } }) =>
    db.delete(releases).where(eq(releases.id, where.id)),

  findFirst: findReleaseWithTracks,

  findMany: findReleasesWithTracks,

  update: async ({ data, where }: {
    data: Partial<typeof releases.$inferInsert>;
    where: { id: string };
  }) => db.update(releases).set(data).where(eq(releases.id, where.id)),

  upsert: async ({ create, update }: {
    create: typeof releases.$inferInsert;
    update: typeof releases.$inferInsert;
    where: { id: string };
  }) => db.insert(releases).values(create).onConflictDoUpdate({
    set: update,
    target: releases.id,
  }),
};

export const upsertRelease = async (track: Track) => {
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
  await releasesRepository.upsert({
    create: release,
    update: release,
    where: { id: release.id },
  });
};

export const listLibraryReleasesPaged = async (
  pagination: Pagination,
  filters: ReleasesFilters,
) => {
  const query = filters.query ?? '';
  const search = query
    ? sql`AND (r.album LIKE ${`%${query}%`} OR r.album_artist LIKE ${`%${query}%`} OR t.title LIKE ${`%${query}%`})`
    : sql``;
  const status = filters.status ?? null;
  const having = status
    ? sql`HAVING (COUNT(t.id) = r.track_count AND ${status} = 'complete')
       OR (COUNT(t.id) < r.track_count AND ${status} = 'partial')
       OR (${status} IS NULL)`
    : sql``;

  const rows = await db.all<LibraryReleaseData & { tracks: string }>(sql`
    SELECT
      r.id, r.album, r.album_artist AS albumArtist,
      r.release_type AS releaseType, r.release_date AS releaseDate,
      r.original_year AS originalYear, r.publisher,
      r.track_count AS trackCount, r.disc_total AS discTotal,
      r.tmed, r.cover_path AS coverPath,
      json_group_array(
        json_object(
          'id', t.id, 'releaseId', t.release_id, 'title', t.title,
          'artist', t.artist, 'artistSort', t.artist_sort,
          'genre', t.genre, 'downloadPath', t.download_path,
          'disc', t.disc, 'trackNumber', t.track_number,
          'ts02', t.ts02,
          'musicBrainzReleaseTrackId', t.music_brainz_release_track_id,
          'musicBrainzTrackId', t.music_brainz_track_id
        )
      ) AS tracks
    FROM tb_releases r
    JOIN tb_tracks t ON t.release_id = r.id
    WHERE 1 = 1 ${search}
    GROUP BY r.id
    ${having}
    ORDER BY r.album ASC
    LIMIT ${pagination.perPage}
    OFFSET ${(pagination.page - 1) * pagination.perPage}
  `);

  const countRow = await db.get<{ count: number }>(sql`
    SELECT COUNT(*) AS count FROM (
      SELECT r.id
      FROM tb_releases r
      JOIN tb_tracks t ON t.release_id = r.id
      WHERE 1 = 1 ${search}
      GROUP BY r.id
      ${having}
    ) sub
  `);

  const data = rows.map(release => ({
    ...release,
    tracks: typeof release.tracks === 'string'
      ? JSON.parse(release.tracks)
      : release.tracks,
  })) as LibraryReleaseData[];

  return {
    data,
    pages: Math.ceil(Number(countRow?.count ?? 0) / pagination.perPage),
  };
};
