import { randomUUID } from 'node:crypto';
import { int, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('tb_users', {
  id: text('id').primaryKey().$defaultFn(() => randomUUID()),
  password: text('password').notNull(),
  username: text('username').notNull().unique(),
});

export const releases = sqliteTable('tb_releases', {
  album: text('album').notNull(),
  albumArtist: text('album_artist').notNull(),
  coverPath: text('cover_path'),
  discTotal: int('disc_total').notNull(),
  id: text('id').primaryKey(),
  musicBrainzAlbumArtistId: text('music_brainz_album_artist_id').notNull(),
  musicBrainzAlbumId: text('music_brainz_album_id').notNull(),
  musicBrainzAlbumReleaseCountry: text('music_brainz_album_release_country'),
  musicBrainzAlbumStatus: text('music_brainz_album_status'),
  musicBrainzArtistId: text('music_brainz_artist_id').notNull(),
  musicBrainzReleaseGroupId: text('music_brainz_release_group_id').notNull(),
  originalYear: int('original_year'),
  publisher: text('publisher'),
  releaseDate: text('release_date'),
  releaseType: text('release_type').notNull(),
  tmed: text('tmed'),
  trackCount: int('track_count').notNull(),
});

export const tracks = sqliteTable('tb_tracks', {
  artist: text('artist'),
  artistSort: text('artist_sort'),
  disc: int('disc').notNull(),
  downloadPath: text('download_path').notNull(),
  genre: text('genre'),
  id: text('id').primaryKey(),
  musicBrainzReleaseTrackId: text('music_brainz_release_track_id').notNull(),
  musicBrainzTrackId: text('music_brainz_track_id').notNull(),
  releaseId: text('release_id')
    .notNull()
    .references(() => releases.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  trackNumber: int('track_number').notNull(),
  ts02: text('ts02'),
});

export const failedTracks = sqliteTable(
  'tb_failed_tracks',
  {
    artist: text('artist'),
    reason: text('reason').notNull(),
    releaseId: text('release_id').notNull(),
    title: text('title'),
    trackId: text('track_id').notNull(),
  },
  table => [
    primaryKey({
      columns: [table.trackId, table.releaseId],
    }),
  ],
);
