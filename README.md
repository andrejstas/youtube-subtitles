# YouTube subtitles

Read the full subtitles of any YouTube video as plain text. Paste a link, pick a language, and copy or download the transcript. No API key, no login.

![The app showing the transcript of Kurzgesagt's “Optimistic Nihilism” with timestamps](docs/screenshot.png)

## Features

- **Any link works:** `youtube.com/watch?v=…`, `youtu.be/…`, Shorts, live, embeds, or just the video id.
- **Every subtitle track:** all languages the video has, manual and auto-generated. Manual English is picked first when available.
- **Readable text:** the short caption lines are joined into paragraphs, with the title, channel, length and word count on top.
- **Timestamps:** optional; each one links to that moment in the video.
- **Copy or download:** copy the text or save a `.txt` file with the title and video link at the top.
- **Shareable URLs:** the page state is in the URL (`/?v=<link>&lang=sk`), so a transcript can be bookmarked or linked.
- **API:** the same transcript as JSON or plain text for other tools and scripts.

## Run

```sh
npm install
npm run build && npm start   # http://localhost:3120
```

For development: `npm run dev` (same port, hot reload).

## API

```
GET /api/transcript?v=<link or video id>[&lang=<code>][&format=text]
```

| Parameter | Meaning |
|---|---|
| `v` | A YouTube link or an 11-character video id (required). |
| `lang` | Subtitle track: a language code such as `en`, `sk`, `pt-BR`. Add `.auto` for auto-generated (`en.auto`). Without it: manual English, then any manual track, then auto-generated. |
| `format` | `text` returns the transcript as plain text instead of JSON. |

Plain text, Slovak subtitles:

```sh
curl "http://localhost:3120/api/transcript?v=MBRqu0YOH14&lang=sk&format=text"
```

JSON:

```sh
curl "http://localhost:3120/api/transcript?v=https://youtu.be/MBRqu0YOH14"
```

```json
{
  "id": "MBRqu0YOH14",
  "title": "Optimistic Nihilism",
  "author": "Kurzgesagt – In a Nutshell",
  "language": "en",
  "languages": ["ar", "cs", "de", "en", "en.auto", "sk", "…"],
  "segments": [
    { "start": 0.42, "text": "Human existence is scary and confusing." }
  ]
}
```

`start` is in seconds. Errors come back as `{ "error": "…" }`, with status 400 for a bad link, 404 when the video has no subtitles, and 502 when YouTube refuses the request.

## How it works

1. The video's caption tracks come from YouTube's player API, called the way the Android app calls it, with the iOS client as a fallback. The web client would need a browser session.
2. The chosen track is downloaded as JSON and its lines are cleaned up and joined into paragraphs.

Everything runs on the server. There are no dependencies beyond Next.js.

## Limitations

- **No translated subtitles:** YouTube's machine translation (`tlang`) answers 429 to clients without a browser session, so only the tracks the video really has are offered.
- **Private and age-restricted videos** don't work, because they need a login.
- YouTube changes its player API from time to time. If transcripts stop loading, the client settings in `src/lib/youtube.ts` are the place to look.

## Files

- `src/lib/youtube.ts`: video id parsing, the player API call, track choice and the transcript download
- `src/app/page.tsx`: the page (server-rendered from the URL)
- `src/components/transcript.tsx`: paragraphs, timestamps, copy and download
- `src/app/api/transcript/route.ts`: the API
