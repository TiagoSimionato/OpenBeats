import { defineRelations } from 'drizzle-orm';
import * as schema from './schema';

export const relations = defineRelations(schema, r => ({
  releases: {
    tracks: r.many.tracks(),
  },
  tracks: {
    release: r.one.releases({
      from: r.tracks.releaseId,
      to: r.releases.id,
    }),
  },
}));
