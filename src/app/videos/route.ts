import { NextRequest } from "next/server";
import { clientKeyFromRequest, listVideos } from "@/lib/video-store";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId") ?? undefined;
  const videos = listVideos(clientKeyFromRequest(request, userId));
  return Response.json({ videos, count: videos.length });
}
