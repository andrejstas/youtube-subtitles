import type { NextRequest } from "next/server";
import { YouTubeError, pickTrack, trackKey, transcript, videoIdFrom, videoInfo } from "@/lib/youtube";

// GET /api/transcript?v=<link or id>[&lang=en|en.auto][&format=text]
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const id = videoIdFrom(q.get("v") ?? "");
  if (!id) return Response.json({ error: "Give a YouTube link or video id in ?v=" }, { status: 400 });
  try {
    const info = await videoInfo(id);
    const track = pickTrack(info.tracks, q.get("lang"));
    if (!track) return Response.json({ error: "This video has no subtitles." }, { status: 404 });
    const segments = await transcript(track);
    if (q.get("format") === "text") {
      return new Response(segments.map((s) => s.text).join(" "), { headers: { "content-type": "text/plain; charset=utf-8" } });
    }
    return Response.json({
      id,
      title: info.title,
      author: info.author,
      language: trackKey(track),
      languages: info.tracks.map(trackKey),
      segments,
    });
  } catch (e) {
    const status = e instanceof YouTubeError ? 502 : 500;
    return Response.json({ error: (e as Error).message }, { status });
  }
}
