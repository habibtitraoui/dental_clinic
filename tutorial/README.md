# PureSmile tutorial

- `full-tutorial.mp4` — full silent screen recording (about 6 minutes 33 seconds), desktop followed by mobile.
- `clips/` — 13 MP4 clips, one per planned section or feature group, named in viewing order. Desktop is 1372 × 880; the mobile recording is centered on a desktop-sized canvas. Videos are H.264, yuv420p, 30 fps.
- `TUTORIAL_PLAN.md` — approved checklist.
- `record.spec.ts` — standalone Playwright recording script; `export.py` is the export script used for this delivery.

## Scope and limitations

- The reservation uses fictional details. Time-slot availability and the success message are generated locally; **no appointment is sent, saved or confirmed**, despite the site's on-screen wording. No telephone, WhatsApp or email contact was initiated.
- The embedded Google map could not load because Google is blocked in this environment; its footer area is blank in the video.
- The legal and privacy links in the footer are `#` placeholders, not separate pages. This static project has no account, admin or database pages.
- The touch-swipe gesture and a full automatic carousel cycle are not explicitly demonstrated; carousel arrows and dots are shown. Gallery pointer and arrow-key controls are shown; Home/End keyboard extremes are not separately demonstrated. No external contact or social link is opened.
- External CDN resources were blocked in the recording environment. With approval, the recorder intercepted those requests and supplied npm copies of Tailwind browser, Font Awesome 6.7.2 and Fontsource fonts locally. The production files were not changed. Tailwind and fonts may differ slightly from the versions normally served by the CDNs.
- No reference video or narration was provided; the output is a silent visual walkthrough. Some long transitions involve the site's own smooth-scroll links, rather than manual scrolling.

## Re-recording

The recording dependencies are isolated in this directory. Run `npm ci` here and serve the repository root on port 8000, for example `python3 -m http.server 8000 --bind 0.0.0.0`. Chromium requires the host's standard NSS/NSPR shared libraries. The script uses `@sparticuz/chromium` and Playwright's FFmpeg video encoder. Install Playwright FFmpeg with `npx playwright install ffmpeg`, or configure `.browser-cache/ffmpeg-1013/ffmpeg-linux` to point to a compatible FFmpeg executable (the recording environment used the `imageio-ffmpeg` Python package). Then run `node record.spec.ts` from this directory. The script uses `.browser-cache` as Playwright's browser path.

Raw videos and dependencies are intentionally ignored and are not included. This delivery was assembled from a main recording and a second pass for reservation, footer and mobile, to ensure the end of the recording was flushed. Consequently `export.py` expects the corresponding temporary `raw/main-chapters.json` and `raw/chapters.json`; it is a record of the export process, not a one-command exporter for a fresh single-pass recording.
