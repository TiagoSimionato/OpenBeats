import { primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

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
