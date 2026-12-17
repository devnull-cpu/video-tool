/* Player: segments, audio-driven clock, controls, captions, scoring. */
(function () {
  'use strict';
  const { h, E, P, clamp, ktext, sprite, box, makeW } = ENG;
  const NAR = window.NARRATION;

  // ---------- course structure
  const SEGS = [
    { id: 'title', type: 'title', name: 'Welcome', grp: 'Start' },
    { id: 's1_intro', type: 'scene', name: 'Why it matters', grp: 'Start' },
    { id: 's2_phishing', type: 'scene', name: 'Spot a phishing email', grp: '1 · Phishing' },
    { id: 'kc1', type: 'kc', name: 'Check: flag the warning signs', grp: '1 · Phishing', outcome: 1 },
    { id: 'kc2', type: 'kc', name: 'Check: where does the link go?', grp: '1 · Phishing', outcome: 1 },
    { id: 's3_respond', type: 'scene', name: 'Respond to a suspicious email', grp: '2 · Responding' },
    { id: 'kc3', type: 'kc', name: 'Check: what do you do with it?', grp: '2 · Responding', outcome: 2 },
    { id: 'kc4', type: 'kc', name: 'Check: already clicked', grp: '2 · Responding', outcome: 2 },
    { id: 's4_workspace', type: 'scene', name: 'Keep your workspace secure', grp: '3 · Workspace' },
    { id: 'kc5', type: 'kc', name: 'Check: coffee break', grp: '3 · Workspace', outcome: 3 },
    { id: 'kc6', type: 'kc', name: 'Check: desk audit', grp: '3 · Workspace', outcome: 3 },
    { id: 's5_classify', type: 'scene', name: 'Classifying information', grp: '4 · Classification' },
    { id: 'kc7', type: 'kc', name: 'Check: sort the documents', grp: '4 · Classification', outcome: 4 },
    { id: 'kc8', type: 'kc', name: 'Check: working at the weekend', grp: '4 · Classification', outcome: 4 },
    { id: 's6_social', type: 'scene', name: 'Social engineering', grp: '5 · Social engineering' },
    { id: 'kc9', type: 'kc', name: 'Check: the held door', grp: '5 · Social engineering', outcome: 5 },
    { id: 'kc10', type: 'kc', name: 'Check: the call from “IT”', grp: '5 · Social engineering', outcome: 5 },
    { id: 's7_wrap', type: 'scene', name: 'The essentials', grp: 'Finish' },
    { id: 'results', type: 'results', name: 'Your results', grp: 'Finish' },
  ];
  const OUTCOMES = {
    1: 'Spot a phishing email', 2: 'Respond to a suspicious email', 3: 'Keep your workspace secure',
    4: 'Handle information by its classification', 5: 'Recognise social engineering',
  };
  const PASS = 0.8;

  const state = { idx: -1, done: new Set(), answers: {}, cc: true, muted: false, retake: false };
  const url = new URLSearchParams(location.search);
  const SHOT = url.has('shot');

  // ---------- DOM refs
  const stage = document.getElementById('stage'), wrap = document.getElementById('stageWrap');
  const audio = document.getElementById('narration');
  // Hosts without HTTP range support (e.g. Workers static assets) make audio unseekable in Chromium.
  // Preload narration as blob URLs, which are always seekable; fall back to the direct URL from disk.
  const AUDIO = {};
  if (location.protocol !== 'file:') {
    Object.keys(window.NARRATION || {}).forEach(id => {
      fetch(`assets/audio/${id}.mp3`).then(r => r.ok ? r.blob() : null).then(b => { if (b) AUDIO[id] = URL.createObjectURL(b); }).catch(() => {});
    });
  }
  const playBtn = document.getElementById('playBtn'), replayBtn = document.getElementById('replayBtn'), muteBtn = document.getElementById('muteBtn');
  const nextBtn = document.getElementById('nextBtn'), prevBtn = document.getElementById('prevBtn'), ccBtn = document.getElementById('ccBtn');
  const scrub = document.getElementById('scrub'), scrubFill = document.getElementById('scrubFill'), scrubKnob = document.getElementById('scrubKnob');
  const timeEl = document.getElementById('time'), capBox = document.getElementById('captions'), capText = document.getElementById('capText');
  const progress = document.getElementById('progress'), menu = document.getElementById('menu'), menuBtn = document.getElementById('menuBtn');
  const wipe = document.getElementById('wipe');
  if (SHOT) document.body.classList.add('shot');

  const ICO_PLAY = '<span class="ico"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg></span>';
  const ICO_PAUSE = '<span class="ico"><svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor"/></svg></span>';
  const ICO_VOL = '<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg></span>';
  const ICO_MUTE = '<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg></span>';

  // ---------- stage scaling
  function fit() {
    const W = wrap.clientWidth, H = wrap.clientHeight;
    const k = Math.min(W / 1920, H / 1080);
    stage.style.transform = `translate(${(W - 1920 * k) / 2}px, ${(H - 1080 * k) / 2}px) scale(${k})`;
    stage._k = k;
  }
  window.addEventListener('resize', fit); fit();

  // ---------- clock: narration position, smoothed between currentTime updates
  let cur = null; // {seg, render, dur, W, sentences}
  let lastA = -1, lastP = 0;
  let forcedT = null; // review harness only
  function clockT() {
    if (!cur || !cur.dur) return 0;
    if (forcedT !== null) return forcedT;
    const a = audio.currentTime;
    if (audio.paused || audio.ended) { lastA = a; lastP = performance.now(); return a; }
    const n = performance.now();
    if (a !== lastA) { lastA = a; lastP = n; }
    return Math.min(cur.dur, a + Math.min(0.25, (n - lastP) / 1000) * audio.playbackRate);
  }

  // ---------- captions
  function buildSentences(words) {
    const out = []; let s = [];
    words.forEach((w, i) => { s.push(i); if (/[.?!]["”]?$/.test(w.w) || i === words.length - 1) { out.push(s); s = []; } });
    return out;
  }
  let capKey = '';
  function renderCaptions(t) {
    if (!cur || !cur.words) { if (capKey !== 'none') { capText.innerHTML = ''; capKey = 'none'; } return; }
    const words = cur.words;
    let si = cur.sentences.findIndex(s => t < words[s[s.length - 1]].e + 0.35);
    if (si < 0) si = cur.sentences.length - 1;
    const sen = cur.sentences[si];
    if (t < words[sen[0]].s - 0.6 && si > 0 && t > words[cur.sentences[si - 1].slice(-1)[0]].e + 0.35) { /* gap */ }
    let said = 0; sen.forEach(i => { if (words[i].s <= t) said = i; });
    const key = si + ':' + said;
    if (key === capKey) return; capKey = key;
    capText.innerHTML = sen.map(i => `<span class="${words[i].s <= t ? 'said' : ''}">${words[i].w}</span>`).join(' ');
  }

  // ---------- controls
  function fmt(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function setPlayIcon() { const p = !audio.paused && !audio.ended; playBtn.innerHTML = p ? ICO_PAUSE : ICO_PLAY; playBtn.title = p ? 'Pause (Space)' : 'Play (Space)'; playBtn.setAttribute('aria-label', p ? 'Pause' : 'Play'); }
  function setMuteIcon() { muteBtn.innerHTML = state.muted ? ICO_MUTE : ICO_VOL; audio.muted = state.muted; muteBtn.setAttribute('aria-label', state.muted ? 'Unmute' : 'Mute'); }
  setPlayIcon(); setMuteIcon();
  function togglePlay() {
    if (!cur || !cur.dur) return;
    if (audio.paused || audio.ended) { if (audio.ended || audio.currentTime >= cur.dur - 0.05) audio.currentTime = 0; audio.play().catch(() => {}); cancelAuto(); }
    else { audio.pause(); cancelAuto(); }
  }
  playBtn.onclick = togglePlay;
  replayBtn.onclick = () => { if (cur && cur.dur) { audio.currentTime = 0; audio.play().catch(() => {}); cancelAuto(); } else if (cur && cur.seg.type === 'kc') show(state.idx, true); };
  muteBtn.onclick = () => { state.muted = !state.muted; setMuteIcon(); };
  ccBtn.onclick = () => { state.cc = !state.cc; capBox.classList.toggle('off', !state.cc); ccBtn.classList.toggle('on', state.cc); ccBtn.setAttribute('aria-pressed', state.cc); };
  nextBtn.onclick = () => go(state.idx + 1);
  prevBtn.onclick = () => go(state.idx - 1);
  audio.addEventListener('play', setPlayIcon); audio.addEventListener('pause', setPlayIcon);
  audio.addEventListener('ended', () => { setPlayIcon(); sceneEnded(); });
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('button, input, [role=slider], .dragitem')) { if (e.code === 'Space' && e.target === document.body) {} else return; }
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    if (e.code === 'ArrowRight' && cur && cur.dur) { audio.currentTime = Math.min(cur.dur, audio.currentTime + 5); }
    if (e.code === 'ArrowLeft' && cur && cur.dur) { audio.currentTime = Math.max(0, audio.currentTime - 5); }
  });
  // scrubbing
  let scrubbing = false, wasPlaying = false;
  function scrubTo(ev) {
    const r = scrub.getBoundingClientRect(); const k = clamp((ev.clientX - r.left) / r.width);
    audio.currentTime = k * cur.dur; lastA = -1; frame(true);
  }
  scrub.addEventListener('pointerdown', ev => { if (!cur || !cur.dur) return; scrubbing = true; wasPlaying = !audio.paused; audio.pause(); scrub.setPointerCapture(ev.pointerId); scrubTo(ev); cancelAuto(); });
  scrub.addEventListener('pointermove', ev => { if (scrubbing) scrubTo(ev); });
  scrub.addEventListener('pointerup', () => { if (!scrubbing) return; scrubbing = false; if (wasPlaying) audio.play().catch(() => {}); });
  scrub.addEventListener('keydown', e => {
    if (!cur || !cur.dur) return;
    if (e.key === 'ArrowRight') { audio.currentTime = Math.min(cur.dur, audio.currentTime + 2); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 2); e.preventDefault(); }
  });
  menuBtn.onclick = () => { const o = menu.hidden; menu.hidden = !o; menuBtn.setAttribute('aria-expanded', String(o)); if (o) buildMenu(); };
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !menuBtn.contains(e.target)) { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); } });

  function buildProgress() {
    progress.innerHTML = '';
    SEGS.forEach((s, i) => {
      if (s.type === 'title') return;
      const b = h('button', { class: 'seg ' + (s.type === 'kc' ? 'kc ' : '') + (state.done.has(s.id) ? 'done ' : '') + (i === state.idx ? 'current' : ''), title: s.name, 'aria-label': s.name }, progress);
      b.onclick = () => go(i);
    });
  }
  function buildMenu() {
    menu.innerHTML = ''; let g = '';
    SEGS.forEach((s, i) => {
      if (s.grp !== g) { g = s.grp; h('div', { class: 'grp', text: g }, menu); }
      const b = h('button', { class: (s.type === 'kc' ? 'kcitem ' : '') + (state.done.has(s.id) ? 'done ' : '') + (i === state.idx ? 'current' : '') }, menu);
      h('span', { class: 'dot' }, b); h('span', { text: s.name }, b);
      b.onclick = () => { menu.hidden = true; go(i); };
    });
  }

  // ---------- auto-advance after a narrated scene ends
  let autoTimer = null;
  function cancelAuto() { if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; } nextBtn.classList.remove('pulse'); }
  function sceneEnded() {
    if (!cur || cur.seg.type !== 'scene') return;
    markDone(cur.seg.id);
    nextBtn.classList.add('pulse');
    const myIdx = state.idx;
    autoTimer = setTimeout(() => { if (state.idx === myIdx && audio.ended) go(myIdx + 1); }, 1800);
  }
  function markDone(id) { state.done.add(id); buildProgress(); updateNav(); }
  function updateNav() {
    prevBtn.disabled = state.idx <= 0;
    const s = SEGS[state.idx];
    let canNext = state.idx < SEGS.length - 1;
    if (s && s.type === 'kc' && !(s.id in state.answers)) canNext = false;
    if (s && s.type === 'title') canNext = true;
    nextBtn.disabled = !canNext;
    nextBtn.textContent = s && s.type === 'kc' ? 'Continue' : 'Next';
  }

  // ---------- transitions
  let busy = false;
  function go(i) {
    if (i < 0 || i >= SEGS.length || busy) return;
    if (SHOT) { show(i); return; }
    busy = true; cancelAuto(); audio.pause();
    // The original two-panel wipe as one continuous sweep (it used to stop mid-screen while the scene built).
    // Panels are slightly wider and the green trails further, so together they cover the stage from
    // ~475–590ms while still moving; the scene swaps behind them at 533ms.
    const a = wipe.children[0], b = wipe.children[1];
    a.style.width = '100%'; b.style.width = '95%';
    const kf = [{ transform: 'translateX(-160%) skewX(-14deg)' }, { transform: 'translateX(220%) skewX(-14deg)' }];
    const opts = { duration: 1000, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' };
    b.animate(kf, opts);
    a.animate(kf, Object.assign({}, opts, { delay: 150 })).onfinish = () => { busy = false; };
    setTimeout(() => show(i), 533);
  }

  function show(i, force) {
    const seg = SEGS[i];
    if (cur && cur.cleanup) try { cur.cleanup(); } catch (e) {}
    stage.innerHTML = ''; capKey = '';
    state.idx = i; cur = { seg };
    audio.pause();
    const root = h('div', { class: 'layer' }, stage);
    if (seg.type === 'scene') {
      const nar = NAR[seg.id];
      const W = makeW(nar);
      cur.dur = nar.dur; cur.words = nar.words; cur.sentences = buildSentences(nar.words);
      cur.render = SCENES[seg.id].build(root, W);
      audio.src = AUDIO[seg.id] || `assets/audio/${seg.id}.mp3`;
      audio.currentTime = 0; lastA = -1;
      scrub.classList.remove('disabled'); playBtn.disabled = false; replayBtn.disabled = false;
      buildTicks(nar);
      if (!SHOT) audio.play().catch(() => {});
    } else {
      audio.removeAttribute('src'); audio.load();
      cur.dur = 0; cur.render = null;
      scrub.classList.add('disabled'); playBtn.disabled = true;
      replayBtn.disabled = seg.type !== 'kc';
      scrub.querySelectorAll('.tick').forEach(x => x.remove());
      if (seg.type === 'kc') {
        const api = {
          answer(correct, detail) {
            if (!(seg.id in state.answers) || state.retake) state.answers[seg.id] = !!correct;
            markDone(seg.id); updateNav();
          },
          answered: () => seg.id in state.answers,
          next: () => go(state.retake ? SEGS.length - 1 : i + 1),
          retry: () => show(i),
          index: SEGS.filter(s => s.type === 'kc').findIndex(s => s.id === seg.id) + 1,
          total: SEGS.filter(s => s.type === 'kc').length,
          outcome: OUTCOMES[seg.outcome],
        };
        const r = CHECKS[seg.id](root, api);
        if (r && r.tick) cur.tick = r.tick;
        if (typeof r === 'function') cur.cleanup = r;
      } else if (seg.type === 'title') buildTitle(root);
      else if (seg.type === 'results') { markDone('results'); buildResults(root); }
    }
    buildProgress(); updateNav(); setPlayIcon();
    frame(true);
  }
  function buildTicks(nar) {
    scrub.querySelectorAll('.tick').forEach(x => x.remove());
    // tick marks at sentence starts help learners scrub to a point
    buildSentences(nar.words).forEach((s, k) => { if (k === 0) return; const tk = h('div', { class: 'tick' }, scrub); tk.style.left = (100 * nar.words[s[0]].s / nar.dur) + '%'; });
  }

  // ---------- main loop
  function frame(once) {
    if (cur && cur.render) {
      const t = clockT();
      cur.render(t);
      const k = cur.dur ? t / cur.dur : 0;
      scrubFill.style.width = (k * 100) + '%'; scrubKnob.style.left = (k * 100) + '%';
      scrub.setAttribute('aria-valuenow', String(Math.round(k * 100)));
      timeEl.textContent = fmt(t) + ' / ' + fmt(cur.dur);
      renderCaptions(t);
      const cs = progress.querySelector('.seg.current'); if (cs) cs.style.setProperty('--p', (k * 100) + '%');
    } else {
      scrubFill.style.width = '0%'; scrubKnob.style.left = '0%'; timeEl.textContent = '–';
      renderCaptions(0);
      if (cur && cur.tick) cur.tick(performance.now() / 1000);
    }
    if (once !== true) requestAnimationFrame(frame);
  }

  // ---------- title screen (idle animation driven by wall clock; not narrated)
  function buildTitle(root) {
    root.style.background = 'var(--gradient)';
    const t0 = performance.now() / 1000;
    const L = h('div', { class: 'layer' }, root);
    // stage furniture on the right, composed from cut-outs
    const floor = box(L, { cls: 'floor', w: 1100, h: 14, ax: 0.5, ay: 0.5, style: { borderRadius: '7px', background: 'rgba(38,255,190,0.35)' } });
    const desk = sprite('desk', L, { h: 300 });
    const mon = sprite('monitor', L, { h: 260 });
    const lockS = box(L, { cls: 'lockscr', w: 320, h: 180, ax: 0.5, ay: 0.5, html: ICON('lock') + '<span>Locked</span>' });
    const plant = sprite('plant', L, { h: 360 });
    const sam = sprite('sam_happy', L, { h: 700 });
    const pad = sprite('padlock', L, { h: 170 });
    const eyebrow = box(L, { cls: 'eyebrow', ax: 0, ay: 0, html: 'New starter course' });
    const title = ktext(L, 'Information|Security|*Essentials*', { size: 130 });
    const meta = box(L, { cls: 'uilabel', ax: 0, ay: 0, style: { color: 'var(--grey-4)', fontSize: '28px' }, html: 'About 10 minutes · 5 short chapters · 10 quick checks' });
    const ol = box(L, { tag: 'ul', cls: 'outlist', ax: 0, ay: 0, style: { margin: 0, padding: 0, width: '860px' } });
    ol.el.innerHTML = Object.entries(OUTCOMES).map(([n, s]) => `<li><span class="n">${n}</span><span>${s}</span></li>`).join('');
    const btnA = box(L, { ax: 0, ay: 0 });
    const btn = h('button', { class: 'start-cta', html: ICON('arrowR') + '<span>Start the course</span>' }, btnA.el);
    btnA.el.style.pointerEvents = 'auto';
    btn.onclick = () => go(1);
    title.at([0.25, 0.7]);
    cur.tick = (now) => {
      const t = now - t0;
      eyebrow.set({ x: 120, y: 118, o: P(t, 0.1, 0.5) });
      title.render(t, { x: 120, y: 160 });
      meta.set({ x: 124, y: 590, o: P(t, 0.9, 0.5), });
      ol.set({ x: 120, y: 650 + (1 - P(t, 1.1, 0.6)) * 30, o: P(t, 1.1, 0.6) });
      btnA.set({ x: 120, y: 900 + (1 - P(t, 1.5, 0.6, E.outBack)) * 40, o: P(t, 1.5, 0.4) });
      floor.set({ x: 1450, y: 942, sx: P(t, 0.2, 0.8), o: 1 });
      desk.set({ x: 1330, y: 940 + (1 - P(t, 0.3, 0.6, E.outBack)) * 400 });
      mon.set({ x: 1300, y: 690 - (1 - P(t, 0.6, 0.6, E.outBack)) * 600, o: P(t, 0.6, 0.2) });
      lockS.set({ x: 1300, y: 527, o: P(t, 1.3, 0.4), s: 0.9 + 0.1 * P(t, 1.3, 0.4, E.outBack) });
      plant.set({ x: 1040, y: 940, s: P(t, 0.5, 0.6, E.outBack), r: Math.sin(t * 1.3) * 1.2 });
      const walk = P(t, 0.8, 1.2, E.outC);
      sam.set({ x: 1700 + (1 - walk) * 500, y: 950 - Math.abs(Math.sin(walk * Math.PI * 3)) * 14 * (1 - walk) + Math.sin(t * 2) * 2, sy: 1 + Math.sin(t * 2) * 0.004 });
      pad.set({ x: 1500, y: 280 + Math.sin(t * 1.6) * 10, r: Math.sin(t * 1.1) * 6, s: P(t, 1.6, 0.6, E.outBackS) });
    };
    setTimeout(() => btn.focus(), 50);
  }

  // ---------- results
  function buildResults(root) {
    root.style.background = 'var(--gradient)';
    const ids = SEGS.filter(s => s.type === 'kc');
    const n = ids.filter(s => state.answers[s.id] === true).length;
    const answered = ids.filter(s => s.id in state.answers).length;
    const pct = Math.round(100 * n / ids.length);
    const pass = n / ids.length >= PASS;
    const L = h('div', { class: 'layer' }, root);
    const t0 = performance.now() / 1000;
    const big = box(L, { ax: 0, ay: 0, html: `<div class="chapter-num" style="font-size:260px">${answered === 0 ? `0/${ids.length}` : pct + '%'}</div>` });
    const head = ktext(L, answered === 0 ? 'Ready when|*you are.*' : (pass ? 'You passed.|*Nice work.*' : 'Not quite there|*yet.*'), { size: 92 });
    head.at([0.3, 0.8]);
    const left = ids.length - answered;
    const msg = answered === 0
      ? `You haven’t answered any checks yet. The pass mark is 80%.`
      : `You got <b style="color:#fff">${n} of ${ids.length}</b> checks right. The pass mark is 80%.` + (left ? ` You’ve still got ${left} check${left > 1 ? 's' : ''} to answer.` : '') + (pass ? '' : ' Retake the checks marked on the right. You can rewatch any chapter from Contents.');
    const sub = box(L, { cls: 'uilabel', ax: 0, ay: 0, style: { fontSize: '30px', color: 'var(--grey-4)', whiteSpace: 'normal', width: '760px', lineHeight: '1.35' }, html: msg });
    const firstMiss = ids.find(s => state.answers[s.id] !== true);
    const cta = box(L, { ax: 0, ay: 0 }); cta.el.style.pointerEvents = 'auto';
    if (!pass && firstMiss) { const b = h('button', { class: 'start-cta', html: ICON('arrowR') + `<span>${answered === 0 ? 'Start the checks' : 'Retake missed checks'}</span>` }, cta.el); b.onclick = () => { state.retake = true; go(SEGS.indexOf(firstMiss)); }; }
    const list = box(L, { ax: 0, ay: 0, style: { width: '820px' } });
    ids.forEach(s => {
      const ok = state.answers[s.id] === true, un = !(s.id in state.answers);
      const r = h('div', { class: 'res-row' }, list.el);
      r.innerHTML = `<span class="${ok ? 'ok' : (un ? 'un' : 'no')}">${ICON(ok ? 'check' : (un ? 'question' : 'cross'))}</span><span>${(n => n.charAt(0).toUpperCase() + n.slice(1))(s.name.replace('Check: ', ''))}<br><small style="color:var(--grey-4);font-size:20px">Outcome ${s.outcome}: ${OUTCOMES[s.outcome]}</small></span>`;
      if (!ok) { const b = h('button', { class: 'kbtn ghost', text: un ? 'Answer' : 'Retake', style: { fontSize: '20px', padding: '10px 20px' } }, r); b.onclick = () => { state.retake = true; go(SEGS.indexOf(s)); }; }
    });
    list.el.style.pointerEvents = 'auto';
    cur.tick = now => {
      const t = now - t0;
      big.set({ x: 110, y: 90, o: P(t, 0.1, 0.5), s: 0.9 + 0.1 * P(t, 0.1, 0.6, E.outBack) });
      head.render(t, { x: 120, y: 360 });
      sub.set({ x: 124, y: 580, o: P(t, 0.9, 0.5) });
      cta.set({ x: 124, y: 800 + (1 - P(t, 1.2, 0.6, E.outBack)) * 30, o: P(t, 1.2, 0.4) });
      list.set({ x: 1000, y: 80 + (1 - P(t, 0.5, 0.7)) * 40, o: P(t, 0.5, 0.6) });
    };
  }

  // ---------- debug / review hooks
  window.__show = (id, t) => {
    const i = SEGS.findIndex(s => s.id === id); if (i < 0) return false;
    if (state.idx !== i) show(i);
    audio.pause(); forcedT = t || 0;
    if (cur.render) { cur.render(t || 0); renderCaptions(t || 0); }
    return true;
  };
  window.__state = state; window.__SEGS = SEGS;

  // ---------- boot
  capBox.classList.toggle('off', !state.cc);
  const startSeg = url.get('seg');
  const i0 = startSeg ? Math.max(0, SEGS.findIndex(s => s.id === startSeg)) : 0;
  document.fonts && document.fonts.ready.then(() => { show(i0); if (url.get('t') && cur.render) window.__show(startSeg, parseFloat(url.get('t'))); });
  if (!document.fonts) show(i0);
  requestAnimationFrame(frame);
})();
