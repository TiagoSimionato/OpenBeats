import { HttpStatusCode } from 'axios';
import { withErrorHandler } from 'backend/exceptions/handler';
import { failedTrackService } from 'backend/services/entities/failedTrack.service';
import { NextResponse } from 'next/server';

type RouteContext = {
  params: Promise<{
    trackId: string;
  }>;
};

export const DELETE = withErrorHandler(
  async (_request: Request, { params }: RouteContext): Promise<NextResponse> => {
    const { trackId } = await params;

    await failedTrackService.delete({ trackId });

    return NextResponse.json('', {
      status: HttpStatusCode.Ok,
    });
  },
);
