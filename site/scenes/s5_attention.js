/* s5: attention arcs fan from "it" back to every earlier token (strongest to "trophy"); then the context window. */
SCENES.s5_attention = {
  build(root, W) {
    const { P, E, lerp, clamp, box, h, sprite } = ENG; const C = K.C;
    root.style.background = C.paper;
    const cam = K.world(root), L = cam.el;

    // ---- earlier conversation (seen once the camera pulls back): one chat column, assistant left / user right
    const ASST = '#DAE6DD';   // teal at 12% over paper
    const BUB = [[735, -411, 'a'], [1185, -201, 'u'], [735, 145, 'a'], [1185, 355, 'u']];   // [x, y, who]; first two end up outside the window
    const bubs = BUB.map(([x, y, who], i) => {
      const b = box(L, { w: 1300, h: 150, cls: 'card', style: { borderRadius: '28px', background: who === 'u' ? '#fff' : ASST, padding: '38px 44px', boxShadow: 'none' } });
      [0.92, 0.6 + 0.15 * ENG.rnd(i)].forEach(w => { const r = h('div', {}, b.el); Object.assign(r.style, { height: '22px', width: (w * 100) + '%', background: C.ink2, opacity: 0.4, borderRadius: '11px', marginBottom: '26px' }); });
      return b;
    });
    // the sentence becomes the newest (user) message once we pull back
    const SB = { x: 960, y: 560, w: 1750, h: 150 };
    const sentBub = box(L, { w: SB.w, h: SB.h, cls: 'card', style: { borderRadius: '28px', background: '#fff', boxShadow: 'none' } });
    const eyes = [0, 1].map(() => K.badge(L, 'eyeoff', { d: 120, bg: C.ink, color: '#fff' }));

    // ---- one line of tokens (mono, like s4)
    const WORDS = ['The', ' trophy', " didn't", ' fit', ' in', ' the', ' suitcase', ' because', ' it', ' was', ' too', ' big', '.'];
    const SZ = 34, GAP = 10, Y = 560, Y0 = 378;   // Y0: opening position (sentence + cut-outs centred on the content middle)
    const ph = WORDS.map(s => box(L, { w: K.tokW(s, SZ), h: SZ * 1.4 + 6, style: { background: C.paper2, borderRadius: '14px' } }));
    const svg = K.svg(L, 0);
    const pills = WORDS.map(s => K.tok(L, s, { size: SZ }));
    pills.forEach(p => p.showSpace(1));
    const total = pills.reduce((a, p) => a + p.w, 0) + GAP * (pills.length - 1);
    const xs = K.row(pills.map(p => p.w), (1920 - total) / 2, GAP);
    const PH = SZ * 1.4 + 6, TOP = Y - PH / 2 - 6;
    const IT = 8, TR = 1, SU = 6;
    const trophy = sprite('trophy', L, { h: 190, ay: 1 }), suitcase = sprite('suitcase', L, { h: 115, ay: 1 });   // the trophy is the one that's too big

    // attention arcs from "it" to every earlier token, weighted
    const arcs = pills.slice(0, IT).map(() => K.path(svg, { color: C.plum }));
    // endpoints spread across the top of "it" so the arcs don't knot
    const arcD = (i, top) => { const x0 = xs[IT] - 35 + i * 10, x1 = xs[i], d = Math.abs(x0 - x1); return K.arcD(x0, top, x1, top, 60 + d * 0.42); };
    const tf = K.label(L, '<span style="color:var(--plum)">Transformer</span>', { size: 44, ax: 0.5 });

    // ---- context window frame
    const frame = K.path(svg, { color: C.teal });
    const FR = { x: 46, y: -25, w: 1828, h: 699 };
    const r = 60, frD = `M${FR.x + r},${FR.y} H${FR.x + FR.w - r} Q${FR.x + FR.w},${FR.y} ${FR.x + FR.w},${FR.y + r} V${FR.y + FR.h - r} Q${FR.x + FR.w},${FR.y + FR.h} ${FR.x + FR.w - r},${FR.y + FR.h} H${FR.x + r} Q${FR.x},${FR.y + FR.h} ${FR.x},${FR.y + FR.h - r} V${FR.y + r} Q${FR.x},${FR.y} ${FR.x + r},${FR.y} Z`;
    const cwLab = K.chip(L, 'eye', 'context window', { size: 64, color: C.teal, ax: 0 });

    const sentStart = W.words.findIndex(x => ENG.norm(x.w) === 'sentence') + 1;
    const wordT = i => W.words[sentStart + Math.min(i, 11)].s + (i === 12 ? 0.25 : 0);
    const tEar = W('earlier words'), tIt = W('it means'), tTr2 = W('trophy', 2), tWeigh = W('weigh every'), tFocus = W('focus'), tTf = W('transformer'), tDesign = W('the design'),
      tText = W('The text the model'), tCW = W('called its context'), tConv = W('conversation so far'), tOut = W('Anything outside'), tSee = W("can't see");

    return t => {
      const gy = lerp(Y0, Y, P(t, tTr2 - 0.05, 0.5, E.io));   // the row makes room on the same frame the first arc starts; arcs track it
      const TOPd = gy - PH / 2 - 6;
      const kc = P(t, tText - 0.1, 0.9, E.io);   // one pull-back; the conversation fades in during it
      cam.set(lerp(1, 0.62, kc), 960, 1134);
      // placeholders: already there; they deepen left to right on "earlier words", then each word replaces its own
      ph.forEach((b, i) => {
        const kh = P(t, tEar - 0.1 + i * 0.05, 0.3, E.lin);
        b.el.style.background = kh > 0.5 ? C.line : C.paper2;
        b.set({ x: xs[i], y: gy, o: 1 - P(t, wordT(i) - 0.08, 0.2, E.lin) });
      });
      pills.forEach((p, i) => {
        const k = P(t, wordT(i) - 0.08, 0.3, E.outC);
        p.set({ x: xs[i], y: gy, s: lerp(0.94, 1, k), o: k > 0 ? Math.min(1, k * 2) : 0 });
        const isIt = i === IT && t >= tIt - 0.05, isTr = i === TR && t >= tTr2 - 0.05;
        p.style(isIt ? '#FBD9CE' : isTr ? '#DEDAF7' : '#fff', isIt ? C.coral : isTr ? C.plum : C.ink, C.ink);
      });
      // cut-outs sit under their words
      // before the pull-back the cut-outs, arcs and label clear, so the sentence reads as a plain message
      const clr = 1 - P(t, tText - 0.6, 0.4, E.lin);
      const kt = P(t, wordT(TR), 0.45, E.outC), ks = P(t, wordT(SU), 0.45, E.outC);
      trophy.set({ x: xs[TR], y: gy + PH / 2 + 24 + 190 + (1 - kt) * 20, o: (kt > 0 ? Math.min(1, kt * 2) : 0) * clr });
      suitcase.set({ x: xs[SU], y: gy + PH / 2 + 24 + 190 + (1 - ks) * 20, o: (ks > 0 ? Math.min(1, ks * 2) : 0) * clr });
      // arcs: the one that matters first, then every earlier token, then focus
      const kf = P(t, tFocus, 0.6, E.io);
      arcs.forEach((a, i) => {
        let k, w, o;
        if (i === TR) { k = P(t, tTr2 - 0.05, 0.7, E.io); w = lerp(8, 12, kf); o = 1; }
        if (i === TR) { a.set(arcD(i, TOPd), k, w, o * clr); return; }
        else { k = P(t, tWeigh + (IT - 1 - i) * 0.07, 0.5, E.io); w = i === SU ? lerp(2, 3.5, kf) : 1.5; o = i === SU ? lerp(0.4, 0.55, kf) : lerp(0.35, 0.25, kf); }
        a.set(arcD(i, TOPd), k, w, o * clr);
      });
      const kT = P(t, tTf - 0.05, 0.25, E.lin);
      tf.set({ x: 960, y: 192, o: kT * clr });
      // pull back: the sentence is the newest message in a conversation
      sentBub.set({ x: SB.x, y: SB.y, o: P(t, tText + 0.25, 0.4, E.lin) });
      frame.set(frD, P(t, tCW - 0.05, 1.1, E.io), 12, 1);
      const kl = P(t, tCW + 0.5, 0.45, E.outC);
      cwLab.set({ x: FR.x + 70, y: FR.y, s: lerp(0.92, 1, kl), o: kl > 0 ? Math.min(1, kl * 2) : 0 });
      const kO = P(t, tOut, 0.5);
      bubs.forEach((b, i) => {
        const k = P(t, tText + 0.3 + i * 0.06, 0.4, E.outC), outside = i < 2;   // during the second half of the pull-back
        b.set({ x: BUB[i][0], y: BUB[i][1], o: (k > 0 ? Math.min(1, k * 2) : 0) * (outside ? lerp(1, 0.35, kO) : 1) });
      });
      eyes.forEach((e, i) => {
        const p = K.pop(t, tSee - 0.1 + i * 0.12, 0.45);
        e.set({ x: BUB[i][0] + 650 - 30, y: BUB[i][1] - 75 + 10, s: p.s * 0.8, o: p.o });   // a badge on the hidden message's corner
      });
    };
  }
};
