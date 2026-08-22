import { clientKeyFromRequest, trackShare } from "@/lib/video-store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { videoId?: string; platform?: string; userId?: string } = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.videoId) {
    return Response.json({ error: "videoId is required." }, { status: 400 });
  }

  const platform = (body.platform ?? "copy").trim() || "copy";
  const result = trackShare(
    body.videoId,
    platform,
    clientKeyFromRequest(request, body.userId),
  );
  if (!result) {
    return Response.json({ error: "Video not found." }, { status: 404 });
  }

  return Response.json({ ok: true, ...result });
}
