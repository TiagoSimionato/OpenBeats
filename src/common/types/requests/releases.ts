export type Track = {
  'album': string;
  'album_artist': string;
  'artist': string;
  'artist-sort': string;
  'coverPath'?: null | string;
  'date': string;
  'disc': number;
  'Disctotal': number;
  'genre': string[];
  'MusicBrainz Album Artist Id': string;
  'MusicBrainz Album Id': string;
  'MusicBrainz Album Release Country': string;
  'MusicBrainz Album Status': string;
  'MusicBrainz Album Type': string;
  'MusicBrainz Artist Id': string;
  'MusicBrainz Release Group Id': string;
  'MusicBrainz Release Track Id': string;
  'MusicBrainz Track Id': string;
  'originalyear': number;
  'publisher': string;
  'TDOR': string;
  'title': string;
  'TMED': string;
  'track': number;
  'trackPath'?: null | string;
  'Tracktotal': number;
  'TSO2': string;
};

export const releaseStatuses = [
  'complete',
  'partial',
  'missing',
  'processing',
  'queued',
] as const;
export type ReleaseStatus = (typeof releaseStatuses)[number];

export type TrackSearchResult = {
  coverFilePath?: string;
  downloadedFilePath: string;
};

export type JobStage
  = | 'completed'
    | 'cover'
    | 'download'
    | 'failed'
    | 'metadata'
    | 'queued'
    | 'search';

export type JobStatus = 'completed' | 'failed' | 'running';

export type JobProgress = {
  artist?: string;
  currentTrack: number;
  currentTrackTitle?: string;
  error?: string;
  jobId: string;
  message?: string;
  stage: JobStage;
  status: JobStatus;
};

export type JobResponse = {
  jobId: string;
};
