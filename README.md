# youtube-subtitles

Shows the full subtitles of a YouTube video as readable text: paste a link, pick a subtitle language (including auto-generated), copy it or download a `.txt`, optionally with timestamps that link back to the video.

## Run

```sh
npm install
npm run build && npm start   # http://localhost:3120
```

Dev: `npm run dev` (same port).

## API

Other projects can use it too:

```
GET /api/transcript?v=<link or video id>[&lang=en|en.auto][&format=text]
```

Returns JSON `{ id, title, author, language, languages, segments: [{ start, text }] }`, or plain text with `format=text`. `lang` picks a track; `.auto` means auto-generated. Without it, manual English subtitles win, then any manual track, then auto-generated.

## How it works

The video's caption tracks come from YouTube's player API as the Android app calls it (the iOS client is the fallback; the web client needs a browser session). The chosen track is downloaded as JSON and its lines are joined into paragraphs. No API key or login.

YouTube's machine translation of subtitles (`tlang`) answers 429 to clients without a browser session, so translation isn't offered.
