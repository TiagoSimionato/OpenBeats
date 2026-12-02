import type { LibraryReleaseData } from 'common/types/requests/library';
import { ROUTES } from 'configs/routes';
import { CoverImage } from 'frontend/ui/CoverImage';
import Link from 'next/link';
import { Fragment } from 'react/jsx-runtime';

type ReleaseCardProps = {
  release: LibraryReleaseData;
};

export const ReleaseCard = ({ release }: ReleaseCardProps) => {
  const footerData = [
    `${release.trackCount} tracks`,
    release.releaseType.split(';')[0],
    ...(release.releaseDate
      ? [release.releaseDate.split('-')[0]]
      : []),
  ];

  return (
    <div className="w-1/2 p-2 sm:w-auto">
      <Link className="flex grow flex-col rounded-2xl" href={ROUTES.RELEASE(release.id)}>
        <CoverImage
          className="rounded-2xl"
          iconFallback="disc-album"
          releaseId={release.id}
          releaseName={release.album}
          withoutCaaFallback
          withoutModal
        />
        <div className="flex flex-col gap-0.5 py-2 capitalize">
          <p className="line-clamp-2">{release.album}</p>
          <p className="line-clamp-2">{release.albumArtist}</p>
          <p>
            {footerData.map((item, index) => (
              <Fragment key={item}>
                {index > 0 && index < footerData.length && <> • </>}
                <>{item}</>
              </Fragment>
            ))}
          </p>
        </div>
      </Link>
    </div>
  );
};
