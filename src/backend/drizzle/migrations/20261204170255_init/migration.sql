CREATE TABLE `tb_failed_tracks` (
	`artist` text,
	`reason` text NOT NULL,
	`release_id` text NOT NULL,
	`title` text,
	`track_id` text NOT NULL,
	CONSTRAINT `tb_failed_tracks_pk` PRIMARY KEY(`track_id`, `release_id`)
);
--> statement-breakpoint
CREATE TABLE `tb_releases` (
	`album` text NOT NULL,
	`album_artist` text NOT NULL,
	`cover_path` text,
	`disc_total` integer NOT NULL,
	`id` text PRIMARY KEY,
	`music_brainz_album_artist_id` text NOT NULL,
	`music_brainz_album_id` text NOT NULL,
	`music_brainz_album_release_country` text,
	`music_brainz_album_status` text,
	`music_brainz_artist_id` text NOT NULL,
	`music_brainz_release_group_id` text NOT NULL,
	`original_year` integer,
	`publisher` text,
	`release_date` text,
	`release_type` text NOT NULL,
	`tmed` text,
	`track_count` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tb_tracks` (
	`artist` text,
	`artist_sort` text,
	`disc` integer NOT NULL,
	`download_path` text NOT NULL,
	`genre` text,
	`id` text PRIMARY KEY,
	`music_brainz_release_track_id` text NOT NULL,
	`music_brainz_track_id` text NOT NULL,
	`release_id` text NOT NULL,
	`title` text NOT NULL,
	`track_number` integer NOT NULL,
	`ts02` text,
	CONSTRAINT `fk_tb_tracks_release_id_tb_releases_id_fk` FOREIGN KEY (`release_id`) REFERENCES `tb_releases`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `tb_users` (
	`id` text PRIMARY KEY,
	`password` text NOT NULL,
	`username` text NOT NULL UNIQUE
);
