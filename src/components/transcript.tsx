"use client";

import { useMemo, useState } from "react";
import type { Segment } from "@/lib/youtube";

type Info = { id: string; title: string; author: string; seconds: number };
type Paragraph = { start: number; text: string };

// Caption lines are a few words each; join them into readable paragraphs,
// breaking after a sentence once a paragraph is long enough (auto-generated
// subtitles have no punctuation, so those break on length alone).
function paragraphs(segments: Segment[]): Paragraph[] {
  const out: Paragraph[] = [];
  let cur: Paragraph | null = null;
  for (const s of segments) {
    if (!cur) cur = { start: s.start, text: s.text };
    else cur.text += ` ${s.text}`;
    const len = cur.text.length;
    if ((len > 450 && /[.!?…]["”')\]]?$/.test(cur.text)) || len > 900) {
      out.push(cur);
      cur = null;
    }
  }
  if (cur) out.push(cur);
  return out;
}

const clock = (sec: number) => {
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
};

export function Transcript({ info, segments }: { info: Info; segments: Segment[] }) {
  const [times, setTimes] = useState(false);
  const [copied, setCopied] = useState(false);
  const paras = useMemo(() => paragraphs(segments), [segments]);
  const plain = useMemo(() => paras.map((p) => (times ? `[${clock(p.start)}] ${p.text}` : p.text)).join("\n\n"), [paras, times]);
  const words = useMemo(() => plain.split(/\s+/).filter(Boolean).length, [plain]);

  const copy = async () => {
    await navigator.clipboard.writeText(plain);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([`${info.title}\nhttps://youtu.be/${info.id}\n\n${plain}\n`], { type: "text/plain" }));
    a.download = `${info.title.replace(/[\\/:*?"<>|]+/g, "").slice(0, 100) || info.id}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const button = "rounded-md border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">
          <a href={`https://www.youtube.com/watch?v=${info.id}`} target="_blank" rel="noopener" className="hover:underline">
            {info.title} ↗
          </a>
        </h2>
        <p className="text-sm text-zinc-500">
          {[info.author, info.seconds ? clock(info.seconds) : null, `${words.toLocaleString("en")} words`].filter(Boolean).join(" · ")}
        </p>
      </div>

      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-zinc-200 bg-[var(--background)] py-2 dark:border-zinc-800">
        <button type="button" onClick={copy} className={button}>
          {copied ? "Copied ✓" : "Copy text"}
        </button>
        <button type="button" onClick={download} className={button}>
          Download .txt
        </button>
        <label className="ml-auto flex items-center gap-2 text-sm">
          <input type="checkbox" checked={times} onChange={(e) => setTimes(e.target.checked)} />
          Timestamps
        </label>
      </div>

      <article className="space-y-4 leading-relaxed">
        {paras.map((p, i) => (
          <p key={i}>
            {times && (
              <a
                href={`https://www.youtube.com/watch?v=${info.id}&t=${Math.floor(p.start)}s`}
                target="_blank"
                rel="noopener"
                className="mr-2 font-mono text-xs text-sky-700 hover:underline dark:text-sky-400"
              >
                {clock(p.start)}
              </a>
            )}
            {p.text}
          </p>
        ))}
      </article>
    </section>
  );
}
