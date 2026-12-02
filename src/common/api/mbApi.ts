import { createAPI } from 'tsm-utils';

export const MUSICBRAINZ_RELEASE_PARAMS = {
  inc: 'media+recordings+artist-credits+release-groups+labels+tags',
};

export const mbApi = createAPI('https://musicbrainz.org/ws/2/', {
  headers: {
    'User-Agent': 'OpenBeats/1.1.1 ( https://github.com/TiagoSimionato/OpenBeats )',
  },
  params: {
    fmt: 'json',
  },
});
