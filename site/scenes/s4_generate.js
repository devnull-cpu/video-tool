/* s4: generating text one token at a time. Everything on one axis (x=960).
   The prompt starts large and centred, rises to make room for the bars, re-centres as each token lands;
   rounds cross-fade in place; when the bars leave, the finished text (and its alternative) re-centre in the frame. */
SCENES.s4_generate = {
  build(root, W) {
    const { P, E, lerp, clamp, box, h, kf, arc } = ENG; const C = K.C;
    root.style.background = C.paper;
    const L = h('div', { class: 'layer' }, root);
    const svg = K.svg(L, 1);
    const AX = 960, MIDY = 483;

    const SZ = 54, GAP = 14, BASE = ['The', ' cat', ' sat', ' on', ' the'];
    const ADD1 = [' mat', ' and', ' purred', '.'], ADD2 = [' mat', ' and', ' slept', '.'];
    const mk = s => { const p = K.tok(L, s, { size: SZ }); p.showSpace(1); return p; };
    const s2 = [...BASE, ...ADD2].map(mk), s1 = [...BASE, ...ADD1].map(mk);   // row 2 first: it slides out from beneath row 1
    const slot = box(L, { w: 100, h: SZ * 1.4 + 6, style: { border: `3px dashed ${C.grey}`, borderRadius: '14px' } });
    const read = K.path(svg, { color: C.coral });
    const CHK = 64;
    const done = K.badge(L, 'check', { d: CHK, bg: C.teal, color: '#fff' }), done2 = K.badge(L, 'check', { d: CHK, bg: C.teal, color: '#fff' });
    // row layout: centres of the first n tokens (+ the slot of the next one) centred on AX
    const rowX = (toks, n, withSlot) => {
      const ws = toks.slice(0, n).map(p => p.w); if (withSlot && n < toks.length) ws.push(toks[n].w);
      const tot = ws.reduce((a, b) => a + b, 0) + GAP * (ws.length - 1);
      return K.row(ws, AX - tot / 2, GAP);
    };

    // ---- probability bars: fixed symmetric columns (labels | track | descriptors), 120px row pitch
    const ROWY = [500, 620, 740], LR = 620, BX = 652, BW = 680, DX = 1372;   // block centred on the strip's axis
    const ROUNDS = [
      { toks: [' mat', ' sofa', ' volcano'], p: [0.88, 0.5, 0.035], desc: ['very likely', 'fairly likely', 'very unlikely'] },
      { toks: [' and', '.', ' all'], p: [0.62, 0.55, 0.18] },
      { toks: [' purred', ' slept', ' sat'], p: [0.66, 0.52, 0.12] },
      { toks: ['.', '!', ' and'], p: [0.8, 0.28, 0.16] },
    ];
    const tracks = ROWY.map(() => box(L, { ax: 0, ay: 0.5, w: BW, h: 54, style: { background: C.paper2, borderRadius: '12px' } }));
    const bars = ROWY.map((_, j) => box(L, { ax: 0, ay: 0.5, w: BW, h: 54, style: { background: j === 0 ? C.coral : C.ink2, borderRadius: '12px' } }));
    const labs = ROUNDS.map(r => r.toks.map(s => { const p = K.tok(L, s, { size: 44 }); p.showSpace(1); return p; }));
    const DESC = r => r.p.map(p => p > 0.7 ? 'very likely' : p > 0.45 ? 'fairly likely' : p > 0.1 ? 'less likely' : 'very unlikely');
    const descs = ROUNDS.map((r, k) => (k === 0 ? r.desc : DESC(r)).map(s => K.label(L, s, { size: 30, weight: 600, color: C.ink2 })));
    const SELX = LR - labs[0][0].w - 16, SELH = 44 * 1.4 + 6 + 32;
    const sel = box(L, { ax: 0, ay: 0.5, w: BX + BW + 16 - SELX, h: SELH, style: { border: `5px solid ${C.coral}`, borderRadius: '20px' } });
    s1.forEach((p, i) => { if (i >= 5) p.el.style.zIndex = 10; });

    const tSend = W('send a message'), tRead = W('reads all'), tList = W('list of possible'), tAfter = W('After,'),
      tGrow0 = [W('mat'), W('sofa'), W('volcano')], tPick = W('One token'), tRand = W('randomness'), tAdd = W('added'),
      tN1 = W('The next token'), tN2 = W('and the next'), tComp = W('complete.'), tWhy = W("That's why"), tSame = W('same question'), tDiff = W('slightly different');
    const R = [
      { s: tList - 0.1, g: tGrow0, f: tAdd - 0.1 },
      { s: tN1 - 0.3, g: [tN1, tN1 + 0.1, tN1 + 0.2], f: tN1 + 0.65 },
      { s: tN2 - 0.3, g: [tN2, tN2 + 0.1, tN2 + 0.2], f: tN2 + 0.65 },
      { s: tComp - 0.6, g: [tComp - 0.3, tComp - 0.2, tComp - 0.1], f: tComp + 0.35 },
    ];
    const FLY = 0.5;
    // a round's labels wait until the previous pick has cleared the top row
    const S0 = k => k === 0 ? R[0].s - 0.2 : Math.max(R[k].s - 0.2, R[k - 1].f + 0.35);
    const live = (k, t) => t >= S0(k) && (k === 3 || t < S0(k + 1));   // round k owns the block (cross-fade at the hand-over)

    return t => {
      // vertical layout of the strip: big+centred -> top (bars) -> centred pair at the end
      const kUp = P(t, tList - 0.6, 0.6, E.io), kDown = P(t, tWhy - 0.2, 0.6, E.io), kFork = P(t, tSame - 0.2, 0.6, E.io);
      const sc0 = lerp(1.3, 1, kUp);
      const y1 = lerp(lerp(MIDY - 40, 220, kUp), MIDY - 65, kDown);
      const y2 = MIDY + 65;
      // horizontal: the strip re-centres as each token lands (continuous between landed counts)
      const landed = R.map(rd => P(t, rd.f + FLY - 0.05, 0.3, E.io));
      const nf = 5 + landed.reduce((a, b) => a + b, 0), n0 = Math.floor(nf), fr = nf - n0;
      const showSlot = nf < 9;
      const A = rowX(s1, n0, showSlot), Bx = rowX(s1, Math.min(9, n0 + 1), showSlot && n0 + 1 < 9);
      const xRound = i => (i < A.length ? A[i] : A[A.length - 1]) * (1 - fr) + (i < Bx.length ? Bx[i] : (Bx[Bx.length - 1] || A[A.length - 1])) * fr;
      const W1 = s1.reduce((a, p) => a + p.w, 0) + GAP * 8, W2 = s2.reduce((a, p) => a + p.w, 0) + GAP * 8;
      const LX0 = AX - (Math.max(W1, W2) + 24 + CHK) / 2;   // shared left edge of the final block
      const leftX = (toks, i) => LX0 + toks.slice(0, i).reduce((a, p) => a + p.w + GAP, 0) + toks[i].w / 2;
      // once the bars arrive the strip takes its final left-aligned layout (slots reserved), so appends never re-centre it
      const xAt = i => lerp(xRound(i), leftX(s1, Math.min(i, 8)), kUp);
      const scx = x => AX + (x - AX) * sc0;
      s1.forEach((p, i) => {
        if (i < 5) { const k = P(t, -0.9 + i * 0.06, 0.45, E.outC); p.set({ x: scx(xAt(i)), y: y1 + (1 - k) * 30, s: sc0, o: k > 0 ? Math.min(1, k * 2.5) : 0 }); p.style('#fff', C.ink, C.ink); return; }
        const r = i - 5, rd = R[r], kf_ = P(t, rd.f, FLY, E.io), lab = labs[r][0];
        const target = [xAt(i), y1];
        const x0 = LR - lab.w / 2, y0 = ROWY[0], above = y1 - 130;   // fully clear of the sentence row
        const x = lerp(x0, target[0], E.io(clamp(kf_ / 0.85))), y = kf_ < 0.7 ? lerp(y0, above, E.io(kf_ / 0.7)) : lerp(above, target[1], E.io((kf_ - 0.7) / 0.3));
        p.set({ x, y, o: kf_ > 0 ? 1 : 0, s: lerp(44 / 54, 1, kf_) });
        const diff = r === 2 && t >= tDiff;
        p.style(diff ? '#FCEBC5' : '#fff', diff ? C.sun : C.ink, C.ink);
      });
      const ry = y1 + 48 * sc0;
      read.set(`M${scx(xAt(0) - s1[0].w / 2).toFixed(1)},${ry.toFixed(1)} L${scx(xAt(4) + s1[4].w / 2).toFixed(1)},${ry.toFixed(1)}`, P(t, tRead, 0.9, E.io), 6, 1 - P(t, tList - 0.7, 0.3, E.lin));
      const nNext = 5 + R.filter(rd => t >= rd.f + FLY).length;
      if (nNext < 9) slot.el.style.width = s1[nNext].w + 'px';
      const ks = P(t, tAfter - 0.1, 0.35, E.outC);
      slot.set({ x: nNext < 9 ? scx(xAt(nNext)) : 0, y: y1, s: sc0, o: nNext < 9 ? P(t, -0.6, 0.4, E.lin) : 0 });
      const kd = K.pop(t, R[3].f + FLY, 0.4);
      done.set({ x: LX0 + W1 + 24 + CHK / 2, y: y1, s: kd.s, o: kd.o });

      // bars: the current round owns the block; hand-over is a cross-fade in place
      const out = P(t, tWhy - 0.35, 0.35, E.lin);
      ROWY.forEach((y, j) => {
        let tro = 0, w = 0, bo = 0;
        R.forEach((rd, k) => {
          if (!live(k, t)) return;
          const kin = P(t, S0(k) + j * 0.05, 0.25, E.lin);
          tro = Math.max(tro, k === 0 ? kin : 1);
          w = ROUNDS[k].p[j] * P(t, rd.g[j], 0.5, E.outC); bo = kin;
        });
        tracks[j].set({ x: BX, y, o: tro * (1 - out) });
        bars[j].el.style.width = (Math.max(0.0001, w) * BW).toFixed(1) + 'px';
        const pk = j === 0 ? Math.max(...R.map((rd, k) => live(k, t) ? P(t, rd.f, 0.25, E.lin) : 0)) : 0;
        bars[j].set({ x: BX, y, o: w > 0.0005 ? bo * (1 - out) * (1 - pk) : 0 });
        labs.forEach((row, k) => {
          const kin = P(t, S0(k) + j * 0.05, 0.25, E.lin), picked = j === 0 && t >= R[k].f;
          row[j].set({ x: LR - row[j].w / 2, y, o: live(k, t) && !picked ? kin * (1 - out) : 0 });
          row[j].style('#fff', C.ink, C.ink);
        });
        // every round keeps its descriptors so the block stays centred on the axis
        descs.forEach((row, k) => { const kdsc = P(t, (k === 0 ? tGrow0[j] : R[k].g[j]) + 0.25, 0.4); row[j].set({ x: DX, y, o: kdsc * (live(k, t) ? 1 : 0) * (j === 0 ? 1 - P(t, R[k].f, 0.25, E.lin) : 1) * (1 - out) }); K.reveal(row[j], kdsc); });
      });
      // selector: on the top row; leans to the second on "randomness"; fades before the pick lifts
      const ys = kf(t, [[tRand - 0.1, ROWY[0]], [tRand + 0.3, ROWY[1]], [tRand + 1.4, ROWY[1]], [tRand + 1.8, ROWY[0]]], E.io);
      sel.set({ x: SELX, y: ys, o: P(t, tPick - 0.05, 0.25, E.lin) * (1 - P(t, R[0].f - 0.2, 0.15, E.lin)) });

      // the same prompt, a different ending: a second row slides out beneath; the pair is centred
      s2.forEach((p, i) => {
        const k = P(t, tSame - 0.2 + i * 0.03, 0.6, E.io);
        p.set({ x: leftX(s2, i), y: lerp(y1, y2, k), o: clamp((k - 0.35) / 0.4) * (i !== 7 ? lerp(1, 0.4, P(t, tDiff, 0.4)) : 1) });   // hidden until it clears row 1
        const diff = i === 7 && t >= tDiff;
        p.style(diff ? '#FCEBC5' : '#fff', diff ? C.sun : C.ink, C.ink);
      });
      const kd2 = K.pop(t, tSame + 0.5, 0.4);
      done2.set({ x: LX0 + W2 + 24 + CHK / 2, y: y2, s: kd2.s, o: kd2.o });
    };
  }
};
