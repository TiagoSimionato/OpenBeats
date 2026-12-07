import { releaseService } from 'backend/services/entities/release.service';
import { ReleasePage } from 'frontend/pages/Release/Release';

const Page = async ({ params }: { params: Promise<{ releaseId: string }> }) => {
  const releaseId = (await params).releaseId;

  const libraryRelease = await releaseService.get(releaseId);

  return <ReleasePage defaultRelease={libraryRelease} isLibraryView />;
};

export default Page;
