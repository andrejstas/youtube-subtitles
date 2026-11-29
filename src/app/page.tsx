import { Suspense } from "react";
import { Transcript } from "@/components/transcript";
import { YouTubeError, pickTrack, trackKey, transcript, videoIdFrom, videoInfo, type Segment, type VideoInfo } from "@/lib/youtube";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

export default function Home(props: PageProps<"/">) {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">YouTube subtitles</h1>
        <p className="text-sm text-zinc-500">Paste a video link to read its full subtitles as text.</p>
      </header>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <Content searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Content({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const sp = await searchParams;
  const input = one(sp.v);
  const lang = one(sp.lang);

  let info: VideoInfo | null = null;
  let segments: Segment[] = [];
  let chosen = "";
  let error: string | null = null;
  if (input) {
    const id = videoIdFrom(input);
    if (!id) error = "That doesn't look like a YouTube link.";
    else {
      try {
        info = await videoInfo(id);
        const track = pickTrack(info.tracks, lang);
        if (!track) error = "This video has no subtitles, not even auto-generated ones.";
        else {
          chosen = trackKey(track);
          segments = await transcript(track);
          if (!segments.length) error = "The subtitles came back empty.";
        }
      } catch (e) {
        error = e instanceof YouTubeError ? e.message : `Something went wrong: ${(e as Error).message}`;
      }
    }
  }

  return (
    <>
      <form action="/" className="space-y-3">
        <div className="flex gap-2">
          <input
            name="v"
            defaultValue={input}
            placeholder="https://www.youtube.com/watch?v=…"
            autoFocus={!input}
            required
            className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button type="submit" className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300">
            Show
          </button>
        </div>
        {info && info.tracks.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <label className="flex items-center gap-2">
              <span className="text-zinc-500">Subtitles</span>
              <select name="lang" defaultValue={chosen} className="rounded-md border border-zinc-300 bg-white px-2 py-1 dark:border-zinc-700 dark:bg-zinc-900">
                {info.tracks.map((t) => (
                  <option key={trackKey(t)} value={trackKey(t)}>
                    {t.name}
                    {t.auto && !/auto/i.test(t.name) ? " (auto-generated)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="rounded-md border border-zinc-300 px-3 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
              Apply
            </button>
          </div>
        )}
      </form>

      {error && <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300">{error}</p>}

      {info && segments.length > 0 && <Transcript info={{ id: info.id, title: info.title, author: info.author, seconds: info.seconds }} segments={segments} />}
    </>
  );
}
