# RUN LOG: How large language models work (animated explainer)

**Total cloud spend: $1.33** across 79 OpenRouter calls (cap: $10.00).

Costs are the per-call `usage.cost` reported by OpenRouter (or `/generation` lookup). The OpenAI image calls ran on a BYOK key, so OpenRouter reported $0; the upstream provider cost it reports (`cost_details.upstream_inference_cost`) is logged instead so the total reflects real spend. Claude subagent reviews ran inside this Claude Code session and aren't OpenRouter spend.

## Spend by model

| Kind | Model | Calls | Cost (USD) |
|---|---|---:|---:|
| image | `google/gemini-3.1-flash-image` | 6 | 0.5047 |
| image | `openai/gpt-image-2.5-flare` | 20 | 0.3126 |
| tts | `google/gemini-3.8-flash-tts` | 19 | 0.2447 |
| review | `google/gemini-3.5-flash` | 15 | 0.2230 |
| stt | `google/gemini-3.5-transcribe` | 19 | 0.0422 |

## Review round 1a: images (Claude subagent, contact sheets)

Five low-severity notes, nothing high or medium. The cut-outs' alpha topped out at 254 (fixed in code: alpha ≥250 is set to 255 during export). The other notes were a mid-grey bottom book, the cat's ginger fur, a greenish plant in bg_room, and nia_point presenting with an open palm rather than a finger point. I left those as they are, since none was worth a regeneration. Character consistency across the four Nia poses passed, as did the machine's blank screen region (flat, std dev about 0.55) and the absence of text on every asset.

## Review round 1b: rendered frames (two Claude subagents, 114 frames on 8 captioned contact sheets)

The reviewers found 6 high, 13 medium and 6 low issues. I fixed every high and medium issue except one false positive.

| Sev | Scene | Found | Change |
|---|---|---|---|
| high | s3 | The stale "time ✓" from the guessing step overlapped the rating screen. Child elements had explicit visibility set, so hiding the parent didn't hide them. | The prompt group now switches with `display`. |
| high | s3 | The "parameters" label and counter sat on the bookshelf, with a dark spine running through them. | The dial card is 150px taller, and the label and counter now sit inside it. |
| high | s2 | The un/believ/able row slid down under the captions. | The lower diagrams now fade in place (30px drift) instead of sliding 560px. |
| high | s2 | The "rarer word → several tokens" label was clipped by the machine and drifted onto the number columns. | It now reads "rare word → 3 tokens", sits centred under the row, and leaves with it. |
| high | s6 | The machine didn't finish sinking: its top showed under the captions during the tips and into the wipe. | It now sinks 780px and is hidden once it's down. |
| high | s5 | The scene opened on about 7s of empty paper. | Placeholder pills for the "earlier words" ripple in on "earlier words" and are replaced by each word as it's spoken. |
| med | s1 | The machine's top was visible under the captions before it rose. | It now starts 900px down. |
| med | s3 | A book corner peeked out under the captions. | The books now start 700px down. |
| med | s3 | Books arrived late. | False positive: "books" is spoken at 6.7s, so the 6.3s frame came before the cue. No change. |
| med | s4 | Empty bar tracks sat with no labels for about 4s. | The mat/sofa/volcano labels now arrive with the tracks. |
| med | s4 | The forked strip had no "different" highlight at 36.0s. | The highlight now cues on "slightly different" (+0.1s). |
| med | s5 | The it→trophy line was drawn before "it" existed. The cue `W('the trophy.')` matched the first "the trophy", because punctuation is normalised away. | It now cues on the second "trophy". |
| med | s5 | The context-window frame cut through a chat bubble. | The bubbles were re-spaced and the frame starts at y −520, so it clears both groups with a gap. The Transformer sublabel fades during the pull-back. |
| med | s6 | The cards and timeline ran into the floor lamp, and the timeline sat in the top-right corner. | Cards are now at x 1330, the timeline runs from x 1100 to 1630, and the tips moved 160px left with a 900px measure. |
| med | s7 | The closing lines sat over the sideboard. | They're now at 60px on a paper panel that wipes in on "so capable". |
| med | s7 | The attention arcs joined the pipeline stages, which implied the wrong idea. | The arcs now run from "Next token" to a row of context tokens ("The cat sat on the mat"), labelled "attention: the whole context". |
| low | s7 / s4 | The pipeline overlapped the plant, and the wipe 3→4 landed on a blank stage. | The pipeline moved 100px right, and the s4 prompt strip is already in place when the wipe clears. |

I left the other lows as they were: s2 and s4 being left-heavy, the leading-space dots not carried into s4, and the thumbs icon inset (I added 18px of padding for that one).

## Round 2: targeted re-check (1 Claude subagent, 26 frames)

Most fixes were confirmed. Three medium issues were still open, and I fixed them all:
- In s5, the left-hand bubbles extended past the context-window frame. They moved 100px right.
- In s7, the bg_room window cut through the attention label. The label now starts at x 990.
- In s7, the closing panel clipped the loop label. The panel and lines moved down about 28px, and the panel got a stronger fill and a hairline shadow.

Two items were timing, not bugs: those frames came just before their cue words. To be safe I put the s5 placeholder pills on stage from the start of the scene.

## User feedback mid-run, and what changed

- **"That computer screen thing looks kind of crap", then "not too toy-like or infantilising".** I generated three redesigns (v2a/b/c) and a reviewer picked v2b. It was still rounded and toy-like, so I generated two restrained variants (v3a and v3b). A reviewer picked v3a, a slim navy flat-panel monitor on a coral stand. That's now `machine`. The old asset and the rejects are in work/img_unused/.
- **"The scale looks odd, huge at the start".** The model stood on the floor at about 90% of Nia's height. The monitor now sits on a code-drawn desk (ink top, ink2 cabinet) at about 0.6× Nia's height in s1, s3 and s6, and on a smaller desk in s2. The desk is part of the machine actor, so it rises and sinks with the monitor.
- **"The text isn't aligned well on the screen", then "mat is still misaligned".** The blank answer boxes were empty inline-blocks, whose baseline is their bottom edge, so they jumped when the word filled in. The words are now always present (transparent while blank), and the dashed box is a non-layout outline. All on-screen text is sized and centred from the measured screen rect, with 7% and 10% insets.
- **"Some z-ordering issues".** Picked tokens in s4 now fly above the bars, labels and selector. The wipe now covers the captions too (z 55 > 50), where before captions showed through the sweep.
- **"The subtitles are a bit too big".** They went from 40px to 31px, the measure from 1480px to 1240px, with a smaller pill.
- **Less toy-like motion.** I removed every overshoot or bounce easing (`outBack`). Pops now settle from 0.9 to 1.0 instead of 0.55 to 1.0, and the stamps from 1.15 instead of 1.6.
- **"Do way more QA, and iteration".** I added `qa_geom.py`, which samples the whole timeline every 0.25s and measures the DOM. It checks for content under the captions, text off-stage, text-on-text overlaps, screen overflow, and text on cut-outs, and reports only issues that persist for at least 0.5s. Its first run found two real overlaps that the visual reviews had missed. The un/believ/able pills overlapped after splitting because they moved too little; they now separate together by the full padding plus 18px. The s5 word pills overlapped because their CSS width didn't match the measured width (weight 700 isn't loaded); they now use pinned widths at weight 800. After that, only mid-movement transients remain. Round 3 then goes back to dense visual review.

## Round 3: dense visual review (4 Claude subagents, 196 frames at 1.5s spacing) plus a compositing diagnosis

All four reviewers found the hardware still toy-like and TV-sized. The user then said "her and the PC don't sit well in the room… it's not just scale". A separate compositing diagnosis, working from full-res frames and plate measurements, gave these root causes:
1. The monitor was TV-scale for the plate's camera height.
2. The cut-outs had no contact shadows, though every plate object has one.
3. Some footprints were impossible: the desk straddled the wall and the glass door, Nia stood on the sideboard's leg line, and in s7 she stood on the window sill.
4. The navy box desk read as UI.
5. The library plate's high camera made Nia read as a child.
6. Soft upscaled plates sat against crisp, saturated cut-outs.

Changes:
- **Hardware.** The monitor is now v3a, with its coral stand recoloured to slate (shading preserved) and the slot strip painted out. It stands on a code-drawn *foreground* desk cropped by the frame, in plate-matched oak or studio tones with a top plane, edge and face. Being in the foreground justifies a readable screen. In s1 the desk is already in the room and the monitor settles onto it rather than rising through the floor. The screen now has a lit fill (#FBF9F4 with an inner line), so it doesn't read as a hole in the wall.
- **Grounding.** I added two-layer contact shadows in each plate's own shadow tone, sized from each pose's measured sole span. After "she's still floating a bit in s1", I found the poses use a 3/4 stance: the back sole is about 3% of her height above the front toe, so a shadow centred on the toe left the back foot hovering. Shadows now sit between the two sole lines. Nia also no longer glides in at the start of s1, since a static pose sliding across the floor reads as floating.
- **Placement.** I re-placed figures on open floor (s1 x 760; s7 on the foreground boards, mirrored to face the diagram) and scaled Nia to each plate (studio 520; library 600).
- **Library.** I regenerated the plate at eye level and 2K (2752×1536), with the floor line at y≈805. After the user said it looked busy, I desaturated it and put it under a 40% paper veil, which deepens to 62% on "not like a library".
- **Unifying.** On plate scenes the cut-outs get a slight desaturation, plus a 6–7% multiply tint of the wall colour.
- **Props.** The trophy and cat were redrawn flat and grown-up (trophy2 and cat2 were approved by an image check).
- **A real bug.** `document.fonts.ready` resolved before unused faces had loaded, so canvas text measurement used a fallback font. That caused the overflowing s5 pills. Every face now loads explicitly before scenes build. Separately, `−` (U+2212) isn't in the font subset and fell back to another font, which made the number columns ragged. They now use ASCII.
- **s2.** I rebuilt it:
  - Visible space dots from the split onward.
  - Fills fade in after the gaps open, so pills never overlap.
  - The monitor slides in only when it's needed.
  - Each number column travels on its own arc into a matching 7×4 value grid on the screen.
- **s3.** I rebuilt it:
  - A corner-to-corner strike; the dimming uses a filter, not alpha, so the shelves no longer show through.
  - Knob-style dials with a visible 25–40° nudge and a teal ring.
  - The card grows to hold the label and counter.
  - Two-column chips on the card grid.
  - One shared screen inset.
- **s4.** I rebuilt it:
  - Space dots.
  - The slot sized and placed for the next token.
  - Each round fades as its pick flies.
  - Descriptors right of the tracks.
  - A full-size selector whose lean holds.
  - The slot cues on "After".
  - The fork shows a dimmed shared prefix and its own check.
- **s5.** I rebuilt it:
  - One line of mono tokens, with weighted arcs fanning above from "it".
  - Cut-outs under their words.
  - Placeholders cross-fade in place; a z-order bug had pills rising under them.
  - On the pull-back, the sentence becomes the newest chat message.
- **s6.**
  - Cards emerge from the screen.
  - Stamps inside the cards.
  - Chips wired to the unknown segment.
  - The exit is sequenced: timeline, then desk and monitor, then pose, then tip.
  - One-line tips with matching badges.
  - Written lines and a caret on the screen.
- **s7.**
  - Separate arc lanes.
  - The closing panel aligned with the pipeline and clear of the sideboard.
- **s1 camera.** After "the zoom looks bizarre", I removed the s1 push-in. The s5 pull-back stays because it's how the context window is revealed.
- **Captions.** Long sentences are chunked at clause breaks, so a caption is at most about 2 balanced lines. They're now title-safe (bottom 54px), with a 1040px measure and brighter upcoming words.
- **Wipe.** It's navy-dominant now, with a narrow coral trailing strip. It still fully covers the stage at the swap, which I verified numerically.
- **Not done, on purpose.** Reviewers asked for breathing, glances and head-turns on Nia. That's idle motion, which the brief rules out.

## Round 4: dense visual review (4 subagents, 196 frames) plus user feedback on layout

The reviewers confirmed several fixes: the screen-text alignment, the token alignment and slot fit, the wipe, and the grounding in s6. Still failing: the desk read as a plinth (my clip-path trapezoid had silently been clipped to a rectangle); s1 had Nia pinned against the wall and overlapping the sideboard leg; s7 had her jammed into the glass door, with the closing panel turning the sideboard into furniture with vases on top; the s2 number columns jammed together; and the library was still busy. The user added: "at 29s the text looks weirdly above and small until the bit comes in after at 35s… shouldn't it start bigger and move out of the way… same with other cases" and "needs to have better layout, alignment, centering".

Changes:
- **Layout system.** Each scene is centred on one axis in its free area, with consistent gaps. Content that arrives first starts larger and centred, then re-flows in one movement as more arrives:
  - s2: the sentence starts at 1.3× at y 470, then moves to y 250. When the monitor enters, the whole group shifts left.
  - s4: the prompt starts at 1.3× at y 440, then moves to y 200.
  - s6: the cards and tips columns re-flow to stay centred on y 470.
  - s7: the diagram moves up as the closing panel arrives.
  - All groups are re-centred: the s2 ratio block including its hanging labels, the s4 bar block on x 960, the right-hand axis at x 1390 in s6, and the s7 diagram in the free area.
- **Room plate.** I removed the sideboard by cloning from the uniform wall and floor stretch, with brightness matched and a feathered edge. That removed the leg overlap in s1 and the "vases on the panel" problem in s7.
- **Desk.** The desk is now a table drawn in true perspective. The top plane recedes toward the plate's vanishing point, the side nearer the centre of view shows a side face, and it has a front edge, an apron with a lip shadow, and legs.
- **Monitor.** It's 0.82× in s1. The bezel is flattened to two vector tones, so the grain is gone.
- **s1.** Nia's feet are at y 940 and she's 620px tall. The snippets are ink, held inside the monitor's column. The question bubble fades back once the demo text starts.
- **s2.**
  - The number columns launch right to left, with the moving one on top.
  - The monitor has a soft shadow instead of an ink "puddle".
  - un/believ/able dims on "In English".
  - A "· = a space" key appears on "Spaces".
- **s3.**
  - Calmer plate: saturation 0.5, contrast 0.8, under a 50–70% veil.
  - The card group is centred on the screen's centre line and exits on "On top of that".
  - "Not a library" is now a struck document glyph; the books are no longer struck.
  - A dashed connector runs from ✗ to the knobs on "nudged".
  - The knobs are light, and only the nudged ones go ink.
  - A muted, frontal book stack (books2) at a believable size.
  - Nia moved so her pointing gesture aims at the screen.
- **s4.** The cat is cut (clip-art). The selector pads 16px. The label strokes are ink. The tracks fade with each round. The lean on "randomness" holds longer; it did play, but the 1.5s sampling had missed it.
- **s5.** The pull-back now ends at 0.62 on one chat column. Before it, the cut-outs, arcs and label clear, and the sentence becomes a plain message. The eye-off badges share one x. The arc endpoints spread across "it". The Transformer subtitle is dropped.
- **s6.** The desk is a table. Card stamps no longer clip the bars. The exit waits for the search link to land. The timeline links route via one bus with no crossings. "cut-off" sits left of its marker. Tips use flat 80px badges. A prompt bar shows on screen from t=0.
- **s7.**
  - Nia is 700px tall at feet y 990 and x 1760, clear of the door frame and hand to diagram ≥ 40px.
  - The diagram narrowed.
  - The context row is aligned to the first node, with 10px arc lanes.
- **Captions.** Chunks are now at most about 60 characters, so they're mostly one line, and the box width is measured from the actual wrapped lines.

## Round 5: layout-focused review (4 subagents, measured in pixels) plus user feedback

The user asked for "better layout, alignment, centering" and asked why s1 had "a weird faded bit and mirroring". The cause was my clone-out of the sideboard: it left a seam, a smeared band and duplicated floorboards. The reviewers measured these failures:
- s3: off-centre opening; the card centred only once its chips arrived; a left-heavy ending.
- s4: the strip and bars on different axes, and repeated "small strip at the top, empty below" states.
- s5: a low opening group, column edges a few px off, and the label pill crowding a bubble.
- s6: a parked opening, and three different vertical centres.
- s7: a left-anchored build, and Nia on the door sill.

The user then also flagged "the table has no back legs", "answering questions / writing code are vertically too close", and "her 'can you help me' bubble is faded".

Changes:
- **Room plate v2.** I regenerated the plate at 2K with no sideboard. A subagent measured its perspective: horizon and vanishing point at (964,544), a camera about 0.82m high, and a sunlit floor patch at the right. Figure and furniture scale now come from height_px = (feet_y − 544) × H / 0.82: Nia is 668px with her feet at 880, on the unlit left floor in s1 and s7. In s1 the desk is 0.75m, its front at y 1000, so its top is nearly edge-on at y≈577–583, and the monitor is about 0.45m. The clone code is deleted.
- **Desk geometry.** I fixed the perspective ratio. It had been clamped, so the back legs ended far too high. Both back legs are now drawn, set in toward the vanishing point, with their floor contact at y≈930 in s1 and contact shadows on all four. The apron is opaque.
- **Layout states.** Every scene now re-flows explicitly:
  - s3: the monitor is centred alone → a three-zone row with equal gaps, with the card group centred on the screen line at every growth step → the monitor plus Nia centred.
  - s4: one x=960 axis. The strip re-centres as each token lands. Columns are fixed and symmetric (labels | track | descriptors) at a 120px pitch. Rounds cross-fade in place. At the end the two rows re-centre in the frame, with the check x derived from the measured row ends. That last one was caught by qa_geom: the "." overlapped the check.
  - s5: the opening group is centred and moves down once for the arcs. The chat column is snapped to one set of edges, with even frame padding and clearance under the label, and the badges sit on the frame edge.
  - s6: the unit opens centred and eases aside before the cards. Title and cards re-flow as one centred group. The timeline starts centred and lifts as its chips land, linked by a single straight bus.
  - s7: the pipeline builds from the centre, each node re-flowing the row, with the scale going 1.3 → 1.
- **s1 details.** The chips are 88px apart. The bubble no longer fades. The snippets are a centred column. The screen text inset is 12%.
- **Captions.** The chunker now scores break points. It prefers clause punctuation or a following conjunction or preposition, and penalises ending on an article, preposition, modal or "whether", or splitting before "of", "at" or "is". For example, "trained on a huge | amount of text" became "…trained on a huge amount of text" / "to do one job: …".

## Round 6: full review (3 subagents) plus user notes

User notes this round:
- "at 1:07 the books then the articles/code icons look a bit crap and off to the side… must be a better way"
- "those don't need drop shadows"
- "an occasional rendering bug (Firefox?), squares or thin lines on rounded boxes at 1:51". The user then said it doesn't matter if the MP4 is fine. The MP4 is captured in Chromium. As a precaution I removed the per-element `will-change` layers that Firefox is known to seam on.

Findings and changes:
- **s3 sources.** I replaced the small book stack and floating badges. A ream of plain pages now builds on "enormous amounts". A code-drawn document of each kind (book page with a gutter shade, browser window, two-column article, dark code listing) lands on its word, fanned from a bottom-centre pivot so each header stays visible. An arrow feeds the text into the monitor. A quick check rated it "ok" and drove the fan and ream geometry and the opaque arrivals. Card and badge drop shadows are gone everywhere.
- **Engine bug.** `K.path` didn't re-apply its dash pattern when only the path geometry changed. Any line that moved during a re-flow drew with a stale length, which split the s3 arrow into "— >". Fixed globally.
- **Furniture never slides.** The reviewers pointed out that the s6 desk slid and then sank, and that its perspective was baked for one position. s3 and s6 now use a horizontal camera pan: the plate, desk, monitor and Nia move as one world layer, on a slightly oversized plate. Diagram overlays re-flow in screen space. In s6 the desk stays for the tips, which now sit on the right axis as balanced two-line items.
- **Desk realism.**
  - Back legs are now darker than the front legs; the old palette had them lighter.
  - s3's desk is rebuilt from the library's eye-level horizon (≈y300) as a foreground desk whose top recedes. I had passed the wrong horizon before, which made all four legs the same length.
  - The s6 desk's feet are now in frame.
  - In s1 the desk and monitor are pushed about 13% deeper about the vanishing point, so the caption no longer hides a foot. The legs cast short shadows away from the window.
- **s3 card.** It opens at its final, smaller size with reserved slots, so it no longer re-flows twice or outweighs the monitor. Nia fades in where she stands (no glide), and the pair is centred.
- **s4.** The slot is reserved during the opening rise. The picked row clears with its chip. The final rows share one left edge, and the block with its checks is centred. The example words are quoted in the captions (a script-text change only; the audio is unchanged).
- **s2.** The number cards travel left to right along a lane below the row into their own screen columns. The ratio bars are centred. The pieces fade fully. The row ends on the monitor's centre line, and there's a proper "● = a space" key.
- **s5.** The badges clear the bubbles, the bubbles appear at their final positions, "Transformer" is centred above the arcs, and the arc endpoints are spread across "it".
- **s7.**
  - Nodes lay out from integer counts, so there's no overshoot into the window, and the layout clears the corner.
  - Attention is a bracket plus one arrow.
  - The panel is sized to its text and kept above the floor line.
  - Nia is on the unlit left floor, pointing right.
- **Captions.** Tiny chunks merge into a neighbour, and splits after "lets", "why", "fit", "called" or a hyphenated adjective are penalised.
- **Rejected as false positives after probing.** s4 labels "missing at 5–12s" (a DOM probe showed them visible); and the s4 "randomness" lean "not playing" (earlier probe: it plays from +0.2s to +0.9s).

## Round 7: full review (2 subagents, 196 frames)

The reviewers confirmed s1 now holds together: desk, Nia and monitor agree on one horizon, the back legs and shadows work, and the caption clears the desk feet. They also confirmed the s5 badges and arc ends, the s4 end block, and the wipes.

They found a regression of my own making. Scaling a plate for the camera pan (1.32 in s3, 1.18 in s6) moves its floor line and horizon, so placements measured on the unscaled plate became wrong. In s3 Nia stood on the bottom shelf; in s6 her feet sat above the floor line.

Changes:
- **s3.** Only one pan now (at "On top of that"), so the oversize drops to 1.16. Every placement is recomputed against the scaled plate: horizon y≈262 and floor y≈847. Nia's feet are at ≈897, with her height derived from the horizon. There's a slight wall parallax.
  - A new pose, `nia_present` (open palm at waist height), was generated with nia_stand as the reference. Its fingertip measures 0.27H forward and 0.62H up, so her hand can actually reach the screen.
  - The fan is wider (±165px, ±12°) so each document shows, and the ream sheets carry faint ruled lines.
  - "Not like a library" is now shown by the documents fading away while the knobs turn into numbers. The struck badge is gone.
  - The "parameters" label shows from the card's first frame. "Ways of reasoning" was squeezing its icon out of a fixed-width chip, so it's now "Reasoning" with non-shrinking icons.
  - The veil is lighter (45–55%), with a 1.2px plate blur for depth, after "washed out".
- **s6.** No pan, and the plate at native scale.
  - Nia (680px) stands forward beside the desk at the same depth, so the desk top meets her at the hip instead of reading as knee-high.
  - A large "answer" card on the right axis writes itself while the screen does, so the opening is balanced without moving furniture, and the three made-up claims break out of it.
  - The tips sit in fixed slots, centred on the right axis using a measured text width.
- **s7.** The whole stack is laid out once and held. Newcomer nodes appear only after the others have made room; one had been overlapping its neighbour. The closing text is centred in a panel matching the pipeline's width. The gaps are roomier.
- **s5.** The label is centred over the main arc's apex. The bubbles appear only after the pull-back settles. The example sentence and "it" are quoted.
- **s4.** The slot is visible from the start, so the strip is visibly centred. Each check sits 24px after its own row.
- **s2.** The number cards are 100px wide, so they no longer touch. The row settles onto the screen's centre line. There's no floor shadow on a paper background. The ratio group is centred including its labels.
- **s1.** The text stream fades out above the bezel.
- **Captions.** Chunks go up to 66 characters, with small merges up to 70. More words are banned at the end of a chunk ("sound", "turned", "roughly", "didn't").

## Round 8: full review (2 subagents)

Every round-7 fix landed except s7's "laid out once". New findings:
- s6's claim cards re-flowed four times.
- s6's desk met Nia mid-thigh, and its monitor read as a 40in screen.
- s7's nodes rescaled in three steps.
- s4's strip re-centred on every appended token.
- s3: the documents faded to a lingering ghost, with the arrow left behind; the opening was blank and off-centre; Nia popped in, with a foot tangent to the table and her palm missing the bezel.
- s2: the flying card passed behind the parked ones, and the row never settled before the scene ended.

The s1–s3 reviewer also asked for drop shadows on overlays. I declined that, because it contradicts the user's explicit "no drop shadows".

Changes:
- **s3.** Motivated camera pans: the monitor centred alone → sources plus monitor as a centred pair as the ream builds → three zones → monitor plus Nia. The plate oversize is computed from the largest pan (1.32), and all geometry derives from it.
  - The documents and the arrow fade out completely.
  - Nia's palm ends at the bezel's top-left, the table occludes her near foot, and her shadow now falls away from the window.
  - The chips are 20px apart and lifted clear of the floor line, and the numbers are 18px.
- **s2.** In-flight cards sit above parked cards and below tokens. The cards launch faster, so the row settles in time. The scale locks after the first shrink. The row sits on the screen's centre line. The space key is centred.
- **s6.**
  - The claims go straight into fixed final slots.
  - The monitor is smaller (screen about 0.55m) and the desk top is raised to her hip.
  - The answer card is trimmed and fades fully before the claims break out.
  - The screen lines are proportional to the screen height (qa_geom caught them running into the prompt bar).
  - The tips are centred on the axis.
- **s7.** Two layout states only: "Text" big and centred, then one move to the final grid, with later nodes fading into reserved slots. The closing panel grows when its second line arrives.
- **s4.** Once the bars arrive, the strip takes its final left-aligned layout with reserved slots, so appends never re-centre it.
- **s5.** The drop that makes room for the arcs coincides with the first arc. The eye-off badges sit on their messages' corners.
- **Captions.** More words are banned at the end of a chunk ("produces", "get", "out", "sometimes").

## Round 9: full review (2 subagents)

Verdicts: s1 good apart from small bubble fixes. s6 good. s7 nearly good. s2 close. s3 "much better", with one framing hole: an empty left half after the documents fade. s5 still had a drop that ran ahead of the first arc, a two-stage pull-back, and a trophy and suitcase of equal size, which undercut "the trophy was too big".

Changes:
- **s3.** A fourth pan state: after the documents go, the monitor and the card become a centred pair, and the card travels with the monitor.
  - Zone gaps are equalised (137px).
  - The blank ream fades once all four documents are dealt, so the fan reads as a flat callout rather than a hovering stack.
  - Decimals are fixed-width.
  - The card's padding is even, and Nia's shadow is centred under her feet.
- **s5.**
  - The drop starts on the same frame as the first arc, and the arc endpoints now track the moving row.
  - The pull-back is one 0.9s move, with the conversation fading in during it.
  - The trophy is 190px and the suitcase 115px on a shared baseline, and the baseline was lowered after qa_geom caught the taller trophy overlapping its token.
  - "Transformer" is centred at x960, and the end layout sits 40px lower.
- **s2.** The cards shrink as they travel and are gone as they enter their column, so none cover the bezel, and the grid completes around t=30. The end group is re-centred (+24px).
- **s4.** The bar block is shifted 32px onto the strip's axis.
- **s7.** The opening "Text" is 1.6×, centred on the grid axis. The attention label ends at the pipeline edge.
- **s6.** The tips share the claims' centre line, and a back leg that only showed as a 6px sliver is hidden.
- **s1.** The bubble is narrower with balanced text, and its tail points at her.
- **Captions.** Splits after "work", "reads" and "question" are penalised. Space dots in tokens are optically balanced.

## Round 10: full review (2 subagents)

Verdicts: s4 good, s5 good, wipes good. s6 needed one trivial fix. s7 had two timing faults. s1–s3 were close, with small items left.

Changes:
- **s7.**
  - The closing panel now finishes growing before the first word of its second line; previously a word clipped for a few frames.
  - "Text" makes one 0.6s move instead of a 0.35s whip.
  - "Tokens" and its arrow appear only after "Text" lands, so they no longer collide.
- **s6.** The floor shadow of the hidden back leg is removed (the leg had been hidden but its shadow remained).
- **s4.** Every candidate round keeps likelihood descriptors, so the block stays centred on its axis.
- **s3.**
  - Nia moved 24px left and the table and monitor 24px right, removing a shoe/table-corner tangent.
  - The card grows as the count arrives, so there's no empty bottom before it.
  - The card alone is centred on the screen line until the chips arrive.
  - Nia appears during the camera's final settle, so there's no empty hold.
- **s2.** Travelling cards are gone before their leading edge reaches the bezel; previously one covered it for about 2 frames. The space-dot chips are rebalanced.
- **s1.** The bubble is 394px wide with even padding, and its tail is aimed at her head.
- **Captions.** The greedy splitter is replaced by an optimal (dynamic-programming) segmenter. It scores each chunk for length near about 52 characters, ending at punctuation, and avoiding dangling articles, prepositions, modals, subjects and modifiers. Merges happen only within a sentence.
- **Bug fixed during this round.** A declaration-order error in the desk code stopped the page from booting. The smoke test caught it before any render.

## Round 11: verification pass (2 subagents) and final targeted check

Verdicts: s1 good, s5 good, s6 good, s7 good, wipes good. Still open: s2's cards still clipped the bezel and slid under one another; s3's shoe was still exactly tangent to the table corner; s4 had one caption subject/verb split, mixed layering when row 2 forked, and picked chips sliding across placed tokens.

Changes:
- **s2.** Cards launch right to left, so no card passes over one still waiting. They travel along a flat lane below the row that's already within the screen's height, so they never cross the token row. Each fades out 70px before the monitor's outer edge. A numeric probe at 0.05s steps over the whole flight found zero frames with a visible card over the monitor or a travelling card over a token.
- **s3.** Nia moved a further 40px clear of the table corner.
- **s1.** The bubble is sized to its measured two-line text.
- **s4.**
  - Row 2 is created first, so it slides out from beneath row 1.
  - Picked tokens travel above the sentence and drop into their slot from above.
  - Each round's labels wait until the previous pick has cleared the top row; qa_geom caught "and" crossing the incoming "purred" label.
- **Captions.** Splitting a subject from a following modal or auxiliary is penalised, and the hard cap is now 78 characters. "That's why the same question can get slightly different answers each time." is now one balanced two-line caption.

A last targeted subagent check covered these four fixes on 12 full-res frames.

The final check confirmed the s3 clearance (37px, still presenting toward the monitor) and the s4 fork layering. Its last notes were applied before the final render. Flying tokens now travel 40px higher so they fully clear the row. Row 2 stays hidden until it has cleared row 1, so no glyph shows through the gaps. The bubble is trimmed 15px for even padding. qa_geom then reported no s4 issues.

## Totals

There were 11 review rounds, using 29 Claude frame-review subagents across 19 rendered frame sets, plus 7 asset and diagnosis subagents (image QA, two monitor-design picks, a compositing diagnosis, a plate and props check, a plate perspective measurement, and a sources-visual check). Continuous geometry QA (`qa_geom.py`, every 0.25s over the full timeline) ran after each change. The brief asked for one full review, one targeted re-check, then stop. I went past that because the user asked mid-run for "way more QA" and "iteration / improving".


## Every call

| # | Time | Kind | Model | Cost (USD) | What |
|---|---|---|---|---:|---|
| 1 | 2026-10-01 20:25:12 | tts | `google/gemini-3.8-flash-tts` | 0.0103 | narration s1_intro take 1 |
| 2 | 2026-10-01 20:25:16 | stt | `google/gemini-3.5-transcribe` | 0.0018 | word timestamps s1_intro take 1 |
| 3 | 2026-10-01 20:25:21 | image | `openai/gpt-image-2.5-flare` | 0.0115 | cutout nia_stand |
| 4 | 2026-10-01 20:25:21 | image | `openai/gpt-image-2.5-flare` | 0.0145 | cutout machine |
| 5 | 2026-10-01 20:25:21 | image | `openai/gpt-image-2.5-flare` | 0.0143 | cutout books |
| 6 | 2026-10-01 20:25:22 | image | `openai/gpt-image-2.5-flare` | 0.0142 | cutout cat |
| 7 | 2026-10-01 20:25:31 | image | `openai/gpt-image-2.5-flare` | 0.0113 | cutout trophy |
| 8 | 2026-10-01 20:25:31 | image | `openai/gpt-image-2.5-flare` | 0.0142 | cutout magnifier |
| 9 | 2026-10-01 20:25:33 | image | `openai/gpt-image-2.5-flare` | 0.0142 | cutout suitcase |
| 10 | 2026-10-01 20:25:46 | tts | `google/gemini-3.8-flash-tts` | 0.0090 | narration s2_tokens take 1 |
| 11 | 2026-10-01 20:25:50 | stt | `google/gemini-3.5-transcribe` | 0.0015 | word timestamps s2_tokens take 1 |
| 12 | 2026-10-01 20:25:53 | image | `google/gemini-3.1-flash-image` | 0.0673 | plate bg_library |
| 13 | 2026-10-01 20:25:54 | image | `google/gemini-3.1-flash-image` | 0.0673 | plate bg_studio |
| 14 | 2026-10-01 20:25:54 | image | `google/gemini-3.1-flash-image` | 0.0673 | plate bg_room |
| 15 | 2026-10-01 20:25:56 | image | `openai/gpt-image-2.5-flare` | 0.0238 | cutout nia_think |
| 16 | 2026-10-01 20:25:57 | image | `openai/gpt-image-2.5-flare` | 0.0239 | cutout nia_point |
| 17 | 2026-10-01 20:25:57 | image | `openai/gpt-image-2.5-flare` | 0.0238 | cutout nia_phone |
| 18 | 2026-10-01 20:26:25 | tts | `google/gemini-3.8-flash-tts` | 0.0146 | narration s3_training take 1 |
| 19 | 2026-10-01 20:26:30 | stt | `google/gemini-3.5-transcribe` | 0.0025 | word timestamps s3_training take 1 |
| 20 | 2026-10-01 20:27:03 | tts | `google/gemini-3.8-flash-tts` | 0.0132 | narration s4_generate take 1 |
| 21 | 2026-10-01 20:27:08 | stt | `google/gemini-3.5-transcribe` | 0.0023 | word timestamps s4_generate take 1 |
| 22 | 2026-10-01 20:27:42 | tts | `google/gemini-3.8-flash-tts` | 0.0119 | narration s5_attention take 1 |
| 23 | 2026-10-01 20:27:46 | stt | `google/gemini-3.5-transcribe` | 0.0020 | word timestamps s5_attention take 1 |
| 24 | 2026-10-01 20:28:12 | tts | `google/gemini-3.8-flash-tts` | 0.0145 | narration s6_wrong take 1 |
| 25 | 2026-10-01 20:28:17 | stt | `google/gemini-3.5-transcribe` | 0.0025 | word timestamps s6_wrong take 1 |
| 26 | 2026-10-01 20:28:44 | tts | `google/gemini-3.8-flash-tts` | 0.0055 | narration s7_summary take 1 |
| 27 | 2026-10-01 20:28:47 | stt | `google/gemini-3.5-transcribe` | 0.0010 | word timestamps s7_summary take 1 |
| 28 | 2026-10-01 20:29:06 | review | `google/gemini-3.5-flash` | 0.0131 | audio review s1_intro take 1 |
| 29 | 2026-10-01 20:29:06 | review | `google/gemini-3.5-flash` | 0.0155 | audio review s4_generate take 1 |
| 30 | 2026-10-01 20:29:07 | review | `google/gemini-3.5-flash` | 0.0147 | audio review s2_tokens take 1 |
| 31 | 2026-10-01 20:29:08 | review | `google/gemini-3.5-flash` | 0.0180 | audio review s3_training take 1 |
| 32 | 2026-10-01 20:29:11 | review | `google/gemini-3.5-flash` | 0.0109 | audio review s5_attention take 1 |
| 33 | 2026-10-01 20:29:14 | review | `google/gemini-3.5-flash` | 0.0101 | audio review s7_summary take 1 |
| 34 | 2026-10-01 20:29:16 | review | `google/gemini-3.5-flash` | 0.0174 | audio review s6_wrong take 1 |
| 35 | 2026-10-01 20:29:55 | tts | `google/gemini-3.8-flash-tts` | 0.0068 | narration s1_intro take 2 |
| 36 | 2026-10-01 20:29:59 | stt | `google/gemini-3.5-transcribe` | 0.0012 | word timestamps s1_intro take 2 |
| 37 | 2026-10-01 20:30:36 | tts | `google/gemini-3.8-flash-tts` | 0.0152 | narration s3_training take 2 |
| 38 | 2026-10-01 20:30:41 | stt | `google/gemini-3.5-transcribe` | 0.0026 | word timestamps s3_training take 2 |
| 39 | 2026-10-01 20:31:20 | tts | `google/gemini-3.8-flash-tts` | 0.0109 | narration s4_generate take 2 |
| 40 | 2026-10-01 20:31:24 | stt | `google/gemini-3.5-transcribe` | 0.0019 | word timestamps s4_generate take 2 |
| 41 | 2026-10-01 20:31:54 | tts | `google/gemini-3.8-flash-tts` | 0.0138 | narration s6_wrong take 2 |
| 42 | 2026-10-01 20:31:58 | stt | `google/gemini-3.5-transcribe` | 0.0024 | word timestamps s6_wrong take 2 |
| 43 | 2026-10-01 20:32:15 | review | `google/gemini-3.5-flash` | 0.0100 | audio review s1_intro take 2 |
| 44 | 2026-10-01 20:32:17 | review | `google/gemini-3.5-flash` | 0.0153 | audio review s4_generate take 2 |
| 45 | 2026-10-01 20:32:18 | review | `google/gemini-3.5-flash` | 0.0171 | audio review s3_training take 2 |
| 46 | 2026-10-01 20:32:37 | tts | `google/gemini-3.8-flash-tts` | 0.0136 | narration s6_wrong take 3 |
| 47 | 2026-10-01 20:32:43 | stt | `google/gemini-3.5-transcribe` | 0.0023 | word timestamps s6_wrong take 3 |
| 48 | 2026-10-01 20:33:20 | tts | `google/gemini-3.8-flash-tts` | 0.0180 | narration s3_training take 3 |
| 49 | 2026-10-01 20:33:25 | stt | `google/gemini-3.5-transcribe` | 0.0031 | word timestamps s3_training take 3 |
| 50 | 2026-10-01 20:33:35 | review | `google/gemini-3.5-flash` | 0.0128 | audio review s3_training take 3 |
| 51 | 2026-10-01 20:33:37 | review | `google/gemini-3.5-flash` | 0.0197 | audio review s6_wrong take 3 |
| 52 | 2026-10-01 20:34:17 | tts | `google/gemini-3.8-flash-tts` | 0.0170 | narration s3_training take 5 |
| 53 | 2026-10-01 20:34:22 | tts | `google/gemini-3.8-flash-tts` | 0.0185 | narration s3_training take 6 |
| 54 | 2026-10-01 20:34:22 | stt | `google/gemini-3.5-transcribe` | 0.0029 | word timestamps s3_training take 5 |
| 55 | 2026-10-01 20:34:28 | tts | `google/gemini-3.8-flash-tts` | 0.0147 | narration s3_training take 4 |
| 56 | 2026-10-01 20:34:28 | stt | `google/gemini-3.5-transcribe` | 0.0032 | word timestamps s3_training take 6 |
| 57 | 2026-10-01 20:34:32 | stt | `google/gemini-3.5-transcribe` | 0.0025 | word timestamps s3_training take 4 |
| 58 | 2026-10-01 20:34:55 | tts | `google/gemini-3.8-flash-tts` | 0.0118 | narration s6_wrong take 5 |
| 59 | 2026-10-01 20:34:59 | stt | `google/gemini-3.5-transcribe` | 0.0020 | word timestamps s6_wrong take 5 |
| 60 | 2026-10-01 20:35:03 | tts | `google/gemini-3.8-flash-tts` | 0.0131 | narration s6_wrong take 6 |
| 61 | 2026-10-01 20:35:06 | tts | `google/gemini-3.8-flash-tts` | 0.0122 | narration s6_wrong take 4 |
| 62 | 2026-10-01 20:35:07 | stt | `google/gemini-3.5-transcribe` | 0.0023 | word timestamps s6_wrong take 6 |
| 63 | 2026-10-01 20:35:11 | stt | `google/gemini-3.5-transcribe` | 0.0021 | word timestamps s6_wrong take 4 |
| 64 | 2026-10-01 20:35:25 | review | `google/gemini-3.5-flash` | 0.0123 | audio review s6_wrong take 4 |
| 65 | 2026-10-01 20:35:30 | review | `google/gemini-3.5-flash` | 0.0209 | audio review s3_training take 4 |
| 66 | 2026-10-01 20:35:40 | review | `google/gemini-3.5-flash` | 0.0153 | audio review s6_wrong take 5 |
| 67 | 2026-10-01 20:52:50 | image | `openai/gpt-image-2.5-flare` | 0.0146 | cutout machine_v2b |
| 68 | 2026-10-01 20:52:50 | image | `openai/gpt-image-2.5-flare` | 0.0146 | cutout machine_v2a |
| 69 | 2026-10-01 20:52:51 | image | `openai/gpt-image-2.5-flare` | 0.0147 | cutout machine_v2c |
| 70 | 2026-10-01 20:55:17 | image | `openai/gpt-image-2.5-flare` | 0.0149 | cutout machine_v3b |
| 71 | 2026-10-01 20:55:18 | image | `openai/gpt-image-2.5-flare` | 0.0148 | cutout machine_v3a |
| 72 | 2026-10-01 21:09:31 | image | `openai/gpt-image-2.5-flare` | 0.0117 | cutout desk |
| 73 | 2026-10-01 21:09:33 | image | `openai/gpt-image-2.5-flare` | 0.0116 | cutout trophy2 |
| 74 | 2026-10-01 21:09:34 | image | `openai/gpt-image-2.5-flare` | 0.0144 | cutout cat2 |
| 75 | 2026-10-01 21:10:36 | image | `google/gemini-3.1-flash-image` | 0.1009 | plate bg_library v2 (eye level, 2K) |
| 76 | 2026-10-01 21:11:00 | image | `google/gemini-3.1-flash-image` | 0.1009 | plate bg_library v2 retry (first result lost to a script error) |
| 77 | 2026-10-01 21:25:42 | image | `openai/gpt-image-2.5-flare` | 0.0116 | cutout books2 |
| 78 | 2026-10-01 21:43:19 | image | `google/gemini-3.1-flash-image` | 0.1010 | plate bg_room v2 (no sideboard, 2K) |
| 79 | 2026-10-01 22:12:32 | image | `openai/gpt-image-2.5-flare` | 0.0239 | cutout nia_present |
