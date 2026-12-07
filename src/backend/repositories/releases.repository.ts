import type { Pagination } from 'backend/requests/pagination.dto';
import type { ReleasesFilters } from 'backend/requests/releases.dto';
import type { LibraryReleaseData } from 'common/types/requests/library';
import { db } from 'backend/drizzle/drizzle';
import { sql } from 'drizzle-orm';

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
