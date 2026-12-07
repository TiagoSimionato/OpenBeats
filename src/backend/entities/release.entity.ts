import { int, sqliteTable, text } from 'drizzle-orm/sqlite-core';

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
