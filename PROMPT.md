You are working in C:\Temp\Downloads\learningtool-video (Windows; Bash and PowerShell are available). Work only inside this folder.

Create a 3–5 minute narrated animated explainer video on how large language models work, from the source material in ./source/llm-basics.md. Use only facts from that file. If something is unclear, note it in NOTES.md rather than inventing it.

## Output

- `./output/video.mp4`: 1920×1080, 30fps, narration plus burned-in captions, using the same style as the HTML build.
- `./output/index.html`: the same piece as a self-contained HTML player (play, pause, scrub, captions), since it's built that way anyway.
- `./output/RUN_LOG.md`: spend per call and in total, plus what each review round found and what you changed.

## Style

This is a test of the house animation style on a non-brand topic.

- **Animation:** genuinely animated, not a slideshow.
  - Generate illustrations as separate cut-out elements (characters, objects, props) plus a few background plates, then compose each scene in code and animate the elements individually.
  - Drive everything from the narration's playback position (each scene is a function of time), with cues tied to specific spoken words using word-level timestamps.
  - Use code-drawn diagrams for the concepts: tokens splitting, probability bars for next-token choices, attention lines between words, the context window. These carry the explanation; illustrations add character.
- **Palette and type:** choose your own clean, modern palette and a free web font (embed it so the HTML works offline). No brand rules apply. All on-screen text is rendered in code, and generated images must never contain text or logos. No photography.
- **Motion rules:**
  - One focal movement at a time, and only when it explains what the narration is saying.
  - No idle or decorative motion (bobbing, looping, drifting, pulsing). Once something has arrived, it stays still.
  - Scene transitions are one continuous movement, never a stop-start.
  - Avoid generic defaults: a centred title on a gradient, everything fading in, text parked in corners, particles.
- **Consistency:** overlays on illustrations (e.g. text on a screen) must be positioned from the image's measured regions, not guessed coordinates.

## Models (via OpenRouter; API key is OPENROUTER_KEY in .env)

Use exactly these, as in our previous build:

- **Cut-out elements:** `openai/gpt-image-2.5-flare` via `/api/v1/images` with `background: "transparent"`. Pass a character PNG as `input_references` to keep a character consistent across poses. Zero the RGB of fully transparent pixels before export. These calls are BYOK on this account, so log `cost_details.upstream_inference_cost` rather than `usage.cost`.
- **Background plates:** `google/gemini-3.1-flash-image`.
- **Narration:** `google/gemini-3.8-flash-tts`, voice **Sadaltager**. Steer delivery with a leading bracket tag (prose instructions get read aloud): a warm, confident, friendly narrator with a natural British English accent, clear and conversational, lively but unhurried, with natural pauses, not salesy. It returns raw PCM (24kHz mono), so convert it with ffmpeg and normalise to −16 LUFS.
- **Word timestamps:** `google/gemini-3.5-transcribe`. Normalise words before aligning to the script; it mishears some terms.
- **Listening to audio takes:** `google/gemini-3.5-flash`.
- **Reviewing images and rendered frames:** your own Claude subagents (via the Agent tool), not Gemini.

## Tools to start from

`./tools/v2-pipeline/` and `./tools/v2-engine/` contain working code from our previous build. Read them before writing your own, and adapt rather than rewrite:

- `orlib.py`: OpenRouter client with per-call spend logging.
- `tts.py`, `build_data.py`: TTS, transcription, alignment, and the timing data the scenes read.
- `genassets.py`: cut-out generation.
- `render.py`, `render_review.py`, `contact.py`, `sheet.py`: deterministic frame rendering via a forced-clock hook (`?seg=…&shot=1` plus `window.__show(seg, t)`), and contact sheets.
- `render_video.py`: frame capture plus ffmpeg mux to MP4.
- `audioreview.py`, `make_runlog.py`: audio QA and the spend section of RUN_LOG.
- `engine.js`: sprite/actor system with per-pose foot anchors computed from alpha so characters don't hop between poses.
- `icons.js`, `app.js`: player shell, including the continuous two-panel wipe transition in `go()`.

## Working rules

- Write a shot list before generating any assets, and only generate what it needs.
- One JS file per scene. Write files with your file tools, not long heredocs. Run `node --check` after any scripted patch.
- Don't dump model listings or long docs into your context.
- Don't view rendered frames yourself. Review subagents do that, on captioned contact sheets showing the narration spoken at each frame, with full-resolution frames only to confirm a suspected defect.
- Run review subagents as blocking calls, and ask for a JSON defect list (max ~4k chars) with severity.
- Review process: one full review (images, then frames), fix high and medium issues, then one targeted re-check of only the frames your fixes touched, then stop.
- Max cloud spend is $10. Check `/api/v1/credits` first.

Work autonomously until done. When finished, reply with a short summary: what you built, video length, total spend, review rounds, and anything you couldn't do.
