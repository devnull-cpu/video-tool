/* s2: tokens. Layout: one centre axis. The sentence starts large and centred, then moves up/shrinks as more arrives;
   when the monitor enters, the whole group shifts left in the same movement. */
SCENES.s2_tokens = {
  build(root, W) {
    const { P, E, lerp, clamp, box, h, arc } = ENG; const C = K.C;
    root.style.background = C.paper;
    const L = h('div', { class: 'layer' }, root);
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`; };
    const LIGHT = { coral: '#FBD9CE', teal: '#CDEBE6', sun: '#FCEBC5' };
    const fmt = v => (v < 0 ? '-' : ' ') + Math.abs(v).toFixed(2);

    // ---- sentence -> token pills (laid out around their own centre; placed by axis/scale each frame)
    const SZ = 60, ADV = SZ * 0.6, PADX = SZ * 0.28 + 3, GAP = 22;
    const TOKS = ['The', ' cat', ' sat', ' on', ' the', ' mat', '.'];
    const pills = TOKS.map(s => K.tok(L, s, { size: SZ }));
    const rowW = pills.reduce((a, p) => a + p.w, 0) + GAP * (pills.length - 1);
    const split = K.row(pills.map(p => p.w), -rowW / 2, GAP);                    // relative to the row centre
    const TXT = TOKS.join('').length * ADV;
    let chars = 0;
    const contig = pills.map(p => { const c = -TXT / 2 + chars * ADV - PADX + p.w / 2; chars += p.text.length; return c; });
    const spLab = K.label(L, '<span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:var(--coral);vertical-align:3px;margin-right:10px"></span>= a space', { size: 26, weight: 600, color: C.ink2, ax: 0.5 });
    const VALS = pills.map((_, i) => [0, 1, 2, 3].map(k => ENG.rnd(i * 7 + k) * 2.4 - 1.2));
    const cols = pills.map((p, i) => {
      const el = h('div', { class: 'card' }, L);
      Object.assign(el.style, { padding: '10px 0', width: '100px', textAlign: 'center', fontFamily: 'var(--mono)', fontSize: '20px', lineHeight: '30px', color: C.ink2, whiteSpace: 'pre', boxShadow: 'none', border: `2px solid ${C.line}` });
      el.textContent = VALS[i].map(fmt).join('\n') + '\n  ...';
      return new ENG.Actor(el, 0.5, 0);
    });

    // ---- "unbelievable" in pieces (centred on the axis)
    const PSZ = 96, PADV = PSZ * 0.6, PPAD = PSZ * 0.28 + 3;
    const PIECES = [['un', 'coral'], ['believ', 'teal'], ['able', 'sun']];
    const pcs = PIECES.map(([s]) => K.tok(L, s, { size: PSZ }));
    let pc = 0;
    const pcX = pcs.map(p => { const c = -6 * PADV + pc * PADV - PPAD + p.w / 2; pc += p.text.length; return c; });
    const cutLbl = K.label(L, 'rare word → 3 tokens', { size: 30, weight: 600, color: C.ink2, ax: 0.5 });

    // ---- ratio: about 4 tokens to 3 words (block centred on the axis; labels hang left)
    const RW = 520;
    const tb = [0, 1, 2, 3].map(() => box(L, { ax: 0, ay: 0.5, h: 50, w: (RW - 30) / 4, style: { background: '#fff', border: `3px solid ${C.ink}`, borderRadius: '12px' } }));
    const wb = [0, 1, 2].map(() => box(L, { ax: 0, ay: 0.5, h: 50, w: (RW - 20) / 3, style: { background: LIGHT.teal, border: `3px solid ${C.teal}`, borderRadius: '12px' } }));
    const tLab = K.label(L, '4 tokens', { size: 34, ax: 1, weight: 800 });
    const wLab = K.label(L, '≈ 3 words', { size: 34, ax: 1, weight: 800 });

    // ---- the model (monitor only in this diagram scene); its screen lights a grid of the same values
    const MX = 1603, MY = 650;
    const mach = K.machine(L, 300);
    const grid = h('div', {}, mach.screen);
    Object.assign(grid.style, { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '5px', width: '90%', height: '82%' });
    const cells = [];
    for (let k = 0; k < 4; k++) for (let i = 0; i < 7; i++) {
      const v = VALS[i][k], c = h('div', {}, grid);
      Object.assign(c.style, { borderRadius: '4px', opacity: 0, background: v >= 0 ? rgba(C.teal, 0.25 + 0.6 * Math.min(1, v / 1.2)) : rgba(C.coral, 0.25 + 0.6 * Math.min(1, -v / 1.2)) });
      cells.push([c, i]);
    }

    const tSplit = W('splits'), tLonger = W('longer'), tUn = W('un,'), tBel = W('believ,'), tAble = W('able.'),
      tSpaces = W('Spaces'), tPunct = W('punctuation'), tEng = W('In English'), tRough = W('roughly'), tQuart = W('three-quarters'), tEach = W('each token'),
      tList = W('list of numbers'), tModel = W('the model can');
    const sr = mach.screenRect;
    const LAUNCH = i => tModel - 0.6 + (6 - i) * 0.1, FLYD = 0.55;   // right to left, so no card ever passes over one still waiting

    return t => {
      // layout state: sentence alone (big, centred) -> moves up for the rest -> group shifts left when the monitor enters
      // stage A sentence alone (centred) -> B + pieces (centred) -> C + ratio (moves up 104) -> D row + monitor (re-centred)
      const kUp = P(t, tLonger - 0.45, 0.7, E.io), kR = P(t, tRough - 0.3, 0.7, E.io), kM = P(t, tList - 0.7, 0.7, E.io);
      const dyB = 104, SCYm = MY + sr.y + sr.h / 2, kE = P(t, tEng - 0.1, 0.5, E.io);
      const AX = lerp(960, 771, kM), sc = lerp(1.3, 1, kUp);   // scale locked after the first shrink
      const rowY = lerp(lerp(lerp(470, 354, kUp), 330, kE), SCYm, kM);   // with the monitor, the row sits on the screen's centre line
      const kclr = P(t, tEach - 0.15, 0.45, E.inQ), fade = 1 - kclr;
      // sentence splits into pills: gaps open first, then outlines and fills (pills never overlap visibly)
      pills.forEach((p, i) => {
        const k = P(t, tSplit - 0.05 + i * 0.05, 0.6, E.io), kb = P(t, tSplit + 0.3 + i * 0.05, 0.35);
        const x = AX + lerp(contig[i], split[i], k) * sc;
        p.set({ x, y: rowY, s: sc }); p.el.style.zIndex = 5;
        const isPunct = p.text === '.', fillPunct = t >= tPunct;
        p.style(isPunct && fillPunct ? LIGHT.coral : rgba('#FFFFFF', kb), isPunct && fillPunct ? C.coral : rgba(C.ink, kb), C.ink);
        if (p.sp) { p.showSpace(kb > 0.5 ? 1 : 0); p.sp.style.color = t >= tSpaces ? C.coral : C.grey; p.sp.style.fontWeight = t >= tSpaces ? 700 : 500; }
        // number columns drop out of each pill; then, right to left, each travels on its own arc into the screen
        const kd = P(t, tList - 0.1 + i * 0.08, 0.45, E.outC);
        const kw = P(t, LAUNCH(i), FLYD, E.io);
        const from = [x, rowY + 34 * sc + 26];
        const colX = MX + sr.x + sr.w * (0.05 + 0.9 * (i + 0.5) / 7), colY = from[1];   // a flat lane below the row, already within the screen's height
        // shrinks as it travels, so it is small before it reaches the bezel; gone as it enters its column
        const ke = E.io(kw), ky = E.io(clamp((kw - 0.3) / 0.7));
        const fx = lerp(from[0], colX, ke), fy = kw > 0 ? lerp(from[1], colY, ky) : lerp(rowY + 10, from[1], kd);
        const edge = 1 - clamp((fx + 50 * lerp(1, 0.22, ke) - (MX - mach.w / 2 - 70)) / 40);   // gone before its leading edge reaches the bezel
        cols[i].set({ x: fx, y: fy, s: lerp(1, 0.22, ke), o: kd > 0 ? Math.min(1, kd * 3) * edge : 0 });
        cols[i].el.style.zIndex = kw > 0 ? '3' : '1';   // in flight above the parked cards, still under the tokens
      });
      const kS = P(t, tSpaces, 0.4);
      spLab.set({ x: AX, y: rowY + 76, o: kS * fade }); K.reveal(spLab, kS);
      // "unbelievable": the pieces separate together on "un"; each colours on its own word; dims once the ratio starts
      const ka = P(t, tLonger - 0.45, 0.7, E.io), kc = P(t, tUn - 0.1, 0.45, E.io), dim = 1 - P(t, tEng - 0.1, 0.3, E.lin);
      pcs.forEach((p, i) => {
        const tc = [tUn, tBel, tAble][i], col = PIECES[i][1];
        const dx = (i === 0 ? -1 : i === 2 ? 1 : 0) * (2 * PPAD + 18);
        p.set({ x: AX + pcX[i] + dx * kc, y: 500 + dyB + (1 - ka) * 40, o: ka * fade * dim });
        const kb = P(t, tc - 0.05, 0.3);
        p.style(kb > 0 ? LIGHT[col] : 'rgba(0,0,0,0)', kb > 0 ? rgba(C[col], kb) : 'rgba(0,0,0,0)', C.ink);
      });
      const kl = P(t, tAble + 0.3, 0.5);
      cutLbl.set({ x: AX, y: 604 + dyB, o: kl * fade * dim }); K.reveal(cutLbl, kl);
      // ratio rows (centred block)
      const RX = AX - RW / 2 + 93;   // the group (labels + bars) centred on the axis
      const kt = P(t, tRough - 0.1, 0.5), kq = P(t, tQuart - 0.05, 0.5);
      tb.forEach((b, i) => { const k = P(t, tRough - 0.1 + i * 0.08, 0.35, E.outC); b.set({ x: RX + i * ((RW - 30) / 4 + 10), y: 560, s: lerp(0.9, 1, k), o: Math.min(1, k * 2) * fade }); });
      wb.forEach((b, i) => { const k = P(t, tQuart + i * 0.1, 0.35, E.outC); b.set({ x: RX + i * ((RW - 20) / 3 + 10), y: 634, s: lerp(0.9, 1, k), o: Math.min(1, k * 2) * fade }); });
      tLab.set({ x: RX - 28, y: 560, o: kt * fade }); K.reveal(tLab, kt);
      wLab.set({ x: RX - 28, y: 634, o: kq * fade }); K.reveal(wLab, kq);
      // the monitor slides in from the right as the group makes room
      const mx = MX + (1 - kM) * 480;
      mach.set({ x: mx, y: MY, o: kM > 0 ? 1 : 0 });
      cells.forEach(([c, i]) => { const v = P(t, LAUNCH(i) + FLYD - 0.1, 0.2, E.lin).toFixed(3); if (c._o !== v) { c.style.opacity = v; c._o = v; } });
    };
  }
};
