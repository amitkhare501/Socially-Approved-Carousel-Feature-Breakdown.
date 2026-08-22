import { addComment } from "@/lib/video-store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { videoId?: string; author?: string; text?: string } = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.videoId || !body.text?.trim()) {
    return Response.json(
      { error: "videoId and text are required." },
      { status: 400 },
    );
  }

  const comment = addComment(
    body.videoId,
    body.author?.trim() || "Guest",
    body.text,
  );
  if (!comment) {
    return Response.json({ error: "Video not found." }, { status: 404 });
  }

  return Response.json({ ok: true, videoId: body.videoId, comment });
}
