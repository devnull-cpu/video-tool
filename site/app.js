/* Player: one continuous narration track; every scene is a pure function of narration time.
   The two-panel wipe between scenes is also driven by the timeline, so frame capture is deterministic. */
(function () {
  'use strict';
  const { h, clamp, lerp, makeW } = ENG;
  const NAR = window.NARRATION, TL = window.TIMELINE;
  const url = new URLSearchParams(location.search);
  const SHOT = url.has('shot');
  if (SHOT) document.body.classList.add('shot');

  const stage = document.getElementById('stage'), wrap = document.getElementById('stageWrap');
  const scenesEl = document.getElementById('scenes'), wipe = document.getElementById('wipe');
  const audio = document.getElementById('narration');
  const playBtn = document.getElementById('playBtn'), ccBtn = document.getElementById('ccBtn');
  const scrub = document.getElementById('scrub'), scrubFill = document.getElementById('scrubFill'), scrubKnob = document.getElementById('scrubKnob');
  const timeEl = document.getElementById('time'), chapEl = document.getElementById('chapter');
  const capBox = document.getElementById('captions'), capText = document.getElementById('capText');
  const startOverlay = document.getElementById('startOverlay');

  // audio: base64 in the bundled build (converted to a blob URL so it is always seekable), a file otherwise
  if (window.AUDIO_B64) {
    const bin = atob(window.AUDIO_B64), u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    audio.src = URL.createObjectURL(new Blob([u8], { type: 'audio/mpeg' }));
  } else audio.src = 'assets/audio/full.mp3';

  const ICO_PLAY = '<span class="ico"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg></span>';
  const ICO_PAUSE = '<span class="ico"><svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor"/></svg></span>';

  function fit() {
    const W = wrap.clientWidth, H = wrap.clientHeight, k = Math.min(W / 1920, H / 1080);
    stage.style.transform = `translate(${(W - 1920 * k) / 2}px, ${(H - 1080 * k) / 2}px) scale(${k})`;
  }
  window.addEventListener('resize', fit); fit();

  let S = [], B = [];
  // ---------- wipe: the house two-panel sweep as one continuous movement, fully covering the stage at the boundary
  function bez(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = u => ((ax * u + bx) * u + cx) * u, Y = u => ((ay * u + by) * u + cy) * u, dX = u => (3 * ax * u + 2 * bx) * u + cx;
    return x => { let u = x; for (let i = 0; i < 8; i++) { const d = dX(u); if (Math.abs(d) < 1e-6) break; u -= (X(u) - x) / d; } return Y(clamp(u)); };
  }
  const wEase = bez(0.4, 0, 0.6, 1);
  const wa = wipe.querySelector('.wa'), wb = wipe.querySelector('.wb');
  let wKey = '';
  function renderWipe(T) {
    let kb = -1, ka = -1;
    for (const b of B) {
      const w0 = b - 0.5;
      if (T > w0 - 0.01 && T < w0 + 1.1) { kb = clamp(T - w0); ka = kb; break; }
    }
    const key = kb.toFixed(4) + ka.toFixed(4);
    if (key === wKey) return; wKey = key;
    const on = kb > 0 && ka < 1;
    wipe.style.display = on ? 'block' : 'none';
    if (!on) return;
    const nx = lerp(-3300, 2340, wEase(kb));
    wb.style.transform = `translateX(${nx.toFixed(1)}px) skewX(-14deg)`;
    wa.style.transform = `translateX(${(nx - 470).toFixed(1)}px) skewX(-14deg)`;
  }

  // ---------- captions (a sentence at a time; spoken words brighten)
  let capKey = '';
  function renderCaptions(sc, t) {
    let key = 'none', html = '';
    if (sc && t > sc.words[0].s - 0.25) {
      const words = sc.words;
      // the current phrase is the last one that has (nearly) started; it holds until the next begins, or 1.2s after it ends
      let si = -1; sc.sentences.forEach((s, k) => { if (words[s[0]].s - 0.3 <= t) si = k; });
      if (si >= 0 && t > words[sc.sentences[si].slice(-1)[0]].e + 1.2) si = -1;
      if (si >= 0) {
        const sen = sc.sentences[si];
        let said = -1; sen.forEach(i => { if (words[i].s <= t) said = i; });
        key = sc.id + si + ':' + said;
        html = sen.map(i => `<span class="${words[i].s <= t ? 'said' : ''}">${words[i].w.replace(/'/g, '’')}</span>`).join(' ');
      }
    }
    if (key === capKey) return;
    const sameText = capKey.split(':')[0] === key.split(':')[0];
    capKey = key; capText.innerHTML = html;
    // shrink the box to the wrapped lines (balanced wrapping leaves the box at max-width otherwise)
    if (!sameText) {
      capText.style.width = '';
      const sp = capText.querySelectorAll('span');
      if (sp.length) { let l = 1e9, r = -1e9; sp.forEach(s => { const b = s.getBoundingClientRect(); l = Math.min(l, b.left); r = Math.max(r, b.right); });
        const k = stage.getBoundingClientRect().width / 1920; capText.style.width = Math.ceil((r - l) / k + 50) + 'px'; }
    }
  }

  // ---------- render the whole piece at global time T
  let active = -1;
  function sceneAt(T) { let i = 0; while (i < B.length && T >= B[i]) i++; return i; }
  function renderAt(T) {
    const i = sceneAt(T);
    if (i !== active) { S.forEach((s, k) => { s.root.style.display = k === i ? 'block' : 'none'; }); active = i; }
    const sc = S[i];
    sc.render(T - sc.start);
    renderWipe(T);
    renderCaptions(sc, T - sc.start);
    const k = T / TL.total;
    scrubFill.style.width = (k * 100) + '%'; scrubKnob.style.left = (k * 100) + '%';
    scrub.setAttribute('aria-valuenow', String(Math.round(k * 100)));
    timeEl.textContent = fmt(T) + ' / ' + fmt(TL.total);
    if (chapEl.textContent !== sc.title) chapEl.textContent = sc.title;
  }

  // ---------- clock: narration position, smoothed between currentTime updates
  let forcedT = null, lastA = -1, lastP = 0;
  function clockT() {
    if (forcedT !== null) return forcedT;
    const a = audio.currentTime;
    if (audio.paused || audio.ended) { lastA = a; lastP = performance.now(); return a; }
    const n = performance.now();
    if (a !== lastA) { lastA = a; lastP = n; }
    return Math.min(TL.total, a + Math.min(0.25, (n - lastP) / 1000) * audio.playbackRate);
  }
  function loop() { renderAt(clockT()); requestAnimationFrame(loop); }

  // ---------- controls
  function fmt(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function setPlayIcon() { const p = !audio.paused && !audio.ended; playBtn.innerHTML = p ? ICO_PAUSE : ICO_PLAY; playBtn.setAttribute('aria-label', p ? 'Pause' : 'Play'); playBtn.title = (p ? 'Pause' : 'Play') + ' (Space)'; }
  function togglePlay() {
    startOverlay.style.display = 'none';
    if (audio.paused || audio.ended) { if (audio.ended) audio.currentTime = 0; audio.play().catch(() => {}); } else audio.pause();
  }
  setPlayIcon();
  playBtn.onclick = togglePlay; startOverlay.onclick = togglePlay;
  stage.addEventListener('click', togglePlay);
  audio.addEventListener('play', setPlayIcon); audio.addEventListener('pause', setPlayIcon); audio.addEventListener('ended', setPlayIcon);
  function setCC(on) { capBox.classList.toggle('off', !on); ccBtn.setAttribute('aria-pressed', String(on)); }
  ccBtn.onclick = () => setCC(ccBtn.getAttribute('aria-pressed') !== 'true');
  document.addEventListener('keydown', e => {
    if (e.target === scrub && (e.code === 'ArrowRight' || e.code === 'ArrowLeft')) e.preventDefault();
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (e.code === 'ArrowRight') { audio.currentTime = Math.min(TL.total, audio.currentTime + 5); }
    else if (e.code === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 5); }
    else if (e.key === 'c' || e.key === 'C') ccBtn.onclick();
  });
  let scrubbing = false, wasPlaying = false;
  function scrubTo(ev) { const r = scrub.getBoundingClientRect(); audio.currentTime = clamp((ev.clientX - r.left) / r.width) * TL.total; lastA = -1; }
  scrub.addEventListener('pointerdown', ev => { scrubbing = true; wasPlaying = !audio.paused; audio.pause(); scrub.setPointerCapture(ev.pointerId); scrubTo(ev); startOverlay.style.display = 'none'; });
  scrub.addEventListener('pointermove', ev => { if (scrubbing) scrubTo(ev); });
  scrub.addEventListener('pointerup', () => { if (!scrubbing) return; scrubbing = false; if (wasPlaying) audio.play().catch(() => {}); });

  function buildAll() {
  // ---------- build every scene up front
  S = TL.scenes.map(sc => {
    const root = h('div', { class: 'layer' }, scenesEl);
    const nar = NAR[sc.id];
    const W = makeW(nar);
    const render = SCENES[sc.id].build(root, W);
    const words = nar.words, sentences = [];
    let s = [];
    words.forEach((w, k) => { s.push(k); if (/[.?!]["”]?$/.test(w.w) || k === words.length - 1) { sentences.push(s); s = []; } });
    // chunk long sentences for captions: break at clause punctuation or before a conjunction/preposition,
    // never leave an article or preposition dangling at the end of a chunk
    const MAX = 66, len = c => c.reduce((a, i) => a + words[i].w.length + 1, 0), bare = i => words[i].w.toLowerCase().replace(/[^a-z']/g, '');
    const BAD_END = new Set(['a', 'an', 'the', 'of', 'on', 'in', 'to', 'into', 'and', 'or', 'is', 'its', 'it', 'as', 'at', 'with', 'from', 'like', 'by', 'for', 'that', 'can', 'no', 'has', 'have', 'builtin', 'will', 'your', 'my', 'whether', 'lets', 'why', 'fit', 'called', 'sound', 'turned', 'roughly', "didn't", 'didnt', 'produces', 'get', 'out', 'sometimes', 'work', 'reads', 'model', 'slightly', 'right', 'same', 'built', 'most', "it's", 'its', 'different', 'so']);
    const GOOD_START = new Set(['on', 'in', 'to', 'into', 'and', 'or', 'but', 'which', 'where', 'so', 'because', 'from', 'unless', 'until', 'like', 'each', 'with', 'for', 'to']);
    // optimal segmentation of a sentence into caption chunks (dynamic programming over break points)
    const cost = (sen, i, j) => {   // chunk = sen[i..j] inclusive; next word (if any) = sen[j+1]
      const L = len(sen.slice(i, j + 1)); if (L > 78) return 1e9;
      let c = Math.pow((L - 52) / 10, 2);
      const last = words[sen[j]].w, nxt = j + 1 < sen.length ? bare(sen[j + 1]) : null;
      if (nxt !== null) {
        c += /[,:;]["”]?$/.test(last) ? -45 : 25;
        if (BAD_END.has(bare(sen[j]))) c += 80;
        if (/-/.test(last)) c += 60;
        if (['of', 'at', 'is', 'are'].includes(nxt)) c += 40;
        if (['can', 'could', 'will', 'would', 'may', 'might', 'must', 'should', 'has', 'was'].includes(nxt)) c += 80;   // never split a subject from its verb
        if (GOOD_START.has(nxt)) c -= 10;
      }
      if (L < 18) c += 150; else if (L < 24) c += 25;
      return c;
    };
    const split = sen => {
      const n = sen.length, best = new Array(n + 1).fill(1e18), from = new Array(n + 1).fill(-1); best[0] = 0;
      for (let j = 1; j <= n; j++) for (let i = 0; i < j; i++) { const v = best[i] + cost(sen, i, j - 1); if (v < best[j]) { best[j] = v; from[j] = i; } }
      const out = []; for (let j = n; j > 0; j = from[j]) out.unshift(sen.slice(from[j], j));
      return out;
    };
    const chunks = [], sid = []; sentences.forEach((sen, si) => split(sen).forEach(c => { chunks.push(c); sid.push(si); }));
    for (let k = 0; k < chunks.length; k++) {
      if (len(chunks[k]) >= 22) continue;
      // merge within a sentence; only a very short whole sentence ("Training.") may join a neighbour
      const whole = k === 0 || sid[k - 1] !== sid[k], alone = whole && (k + 1 >= chunks.length || sid[k + 1] !== sid[k]);
      const okN = k + 1 < chunks.length && (sid[k + 1] === sid[k] || (alone && len(chunks[k]) < 12));
      const okP = k > 0 && (sid[k - 1] === sid[k] || (alone && len(chunks[k]) < 12));
      if (okN && len(chunks[k]) + len(chunks[k + 1]) <= 70) { chunks.splice(k, 2, chunks[k].concat(chunks[k + 1])); sid.splice(k + 1, 1); k--; }
      else if (okP && len(chunks[k - 1]) + len(chunks[k]) <= 70) { chunks.splice(k - 1, 2, chunks[k - 1].concat(chunks[k])); sid.splice(k, 1); k -= 2; }
    }
    sentences.length = 0; chunks.forEach(c => sentences.push(c));
    return { id: sc.id, title: sc.title, start: sc.start, dur: sc.dur, root, render, words, sentences };
  });
  // wipe boundary between scene i and i+1: middle of the gap
  B = S.slice(0, -1).map((s, i) => (s.start + s.dur + S[i + 1].start) / 2);

    S.slice(1).forEach(s => { const tk = h('div', { class: 'tick', title: s.title }, scrub); tk.style.left = (100 * s.start / TL.total) + '%'; });
  }

  // ---------- review / capture hooks
  window.__T = T => { audio.pause(); forcedT = T; renderAt(T); return true; };
  window.__show = (id, t) => { const s = S.find(x => x.id === id); if (!s) return false; return window.__T(s.start + (t || 0)); };
  window.TLINE = { total: TL.total, scenes: TL.scenes };

  const boot = () => {
    buildAll();
    if (SHOT) { const seg = url.get('seg'); if (seg) window.__show(seg, parseFloat(url.get('t') || '0')); else window.__T(parseFloat(url.get('T') || '0')); }
    else { renderAt(0); requestAnimationFrame(loop); }
    Promise.all([...document.images].map(im => (im.decode ? im.decode() : Promise.resolve()).catch(() => {}))).then(() => { window.__ready = true; });
  };
  // fonts.ready resolves before unused faces load, so canvas measurement would fall back to a system font:
  // load every face explicitly before any scene is built or measured
  if (document.fonts) Promise.all(['400 20px Jakarta', '600 20px Jakarta', '800 20px Jakarta', '500 20px JBMono', '700 20px JBMono'].map(f => document.fonts.load(f)))
    .then(() => document.fonts.ready).then(boot, boot);
  else boot();
})();
