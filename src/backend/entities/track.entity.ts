import { int, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { releases } from './release.entity';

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
