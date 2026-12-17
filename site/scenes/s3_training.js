/* s3: training. Layout states (each change is one continuous re-flow):
   A  monitor alone, centred; sources arrive on the left floor
   B  "internal settings": monitor slides to the middle of a three-zone row; parameter card enters right,
      its group always vertically centred on the screen's centre line as it grows
   C  "On top of that": sources leave left, card leaves right, monitor moves right, Nia enters; the pair is centred */
SCENES.s3_training = {
  build(root, W) {
    const { P, E, lerp, clamp, box, h, sprite } = ENG; const C = K.C;
    root.classList.add('plated');
    // the room (plate, furniture, Nia) is one world layer that pans; diagram overlays re-flow in screen space
    const world = h('div', { class: 'layer' }, root); world.style.overflow = 'visible';
    // plate oversized 1.16 for the single pan: its horizon is then y≈262 and its floor line y≈847
    const OVER = 1.32, HOR = 540 + (300 - 540) * OVER, FLOOR = 540 + (805 - 540) * OVER;   // oversize covers the largest pan incl. parallax
    const plate = K.plate(world, 'bg_library', OVER);
    plate.style.filter = 'saturate(0.5) contrast(0.8) blur(1.2px)';
    const veil = h('div', { class: 'layer' }, world); Object.assign(veil.style, { background: C.paper, inset: '-20%' });
    const L = h('div', { class: 'layer' }, root);
    const svg = K.svg(L, 5);
    const fmt = v => (v < 0 ? '-' : ' ') + Math.abs(v).toFixed(2);   // fixed width so decimals line up

    // ---- sources: the text itself. A ream of plain pages builds on "enormous amounts"; then a document of each kind
    //      lands on top on its word, fanned from a bottom-centre pivot so every header stays visible
    const SRCW = 600, DOCW = 180, DOCH = 232;
    const srcG = h('div', { class: 'layer' }, L);
    const REAM = 24;
    const mkSheet = (sc) => box(srcG, { w: DOCW * sc, h: DOCH * sc, ax: 0.5, ay: 1, style: { background: 'repeating-linear-gradient(#F6F1E8 0 22px, #E9E2D5 22px 25px)', backgroundPosition: '0 26px', border: '1.5px solid #CFC6B4', borderRadius: (14 * sc) + 'px' } });
    const ream2 = [...Array(12)].map(() => mkSheet(0.7)), ream = [...Array(REAM)].map(() => mkSheet(1));
    const DOCS = ['book', 'web', 'article', 'code'].map(tp => K.doc(srcG, tp, DOCW, DOCH, 0.5, 1));
    const FAN = [[-165, -12], [-55, -4], [55, 4], [165, 12]];   // dx from the centre, rotation (deg) about the bottom-centre
    const feedArrow = K.path(svg, { color: C.teal }), feedHead = K.path(svg, { color: C.teal });

    // ---- foreground table + monitor (moves as one unit between layout states)
    // Nia is created first so the foreground desk correctly occludes her where they overlap
    // on the floor in front of the shelves; height from the horizon (her eyes on it)
    const NFOOT = FLOOR + 50, NH = Math.round((NFOOT - HOR) * 1.068);
    const nShadow = K.shadow(world, K.footW('nia_present', NH), 'library', 1, 1);
    const nia = K.character(world, ['nia_present'], NH);
    // library horizon ≈ y300 (her eye line): a desk close to camera — top plane 763→904, legs run out of frame
    const MH = 320, DW = 640;
    const unit = h('div', { class: 'layer' }, world); unit.style.overflow = 'visible';
    const desk = K.desk(unit, 960 - DW / 2, 960 + DW / 2, 763, 'library', 960, HOR, 141, 1438);
    const mShadow = K.shadow(unit, 150, 'library', 0.7);
    const mach = K.machine(unit, MH);
    const MY = desk.surf, sr = mach.screenRect, SCY = MY + sr.y + sr.h / 2;
    const scr = mach.screen; scr.style.display = 'block';
    const FS = Math.round(mach.sh * 0.17), MK = Math.round(FS * 1.05);
    // text being "shown" scrolls past on the screen before the guessing starts
    const feedWrap = h('div', {}, scr); Object.assign(feedWrap.style, { position: 'absolute', inset: 0, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(transparent, #000 18%, #000 82%, transparent)', maskImage: 'linear-gradient(transparent, #000 18%, #000 82%, transparent)' });
    const feed = h('div', {}, feedWrap); Object.assign(feed.style, { position: 'absolute', left: '10%', right: '10%', top: 0 });
    for (let i = 0; i < 18; i++) { const b = h('div', {}, feed); Object.assign(b.style, { height: '8px', width: (55 + 40 * ENG.rnd(i + 70)) + '%', background: C.grey, opacity: 0.45, borderRadius: '4px', marginBottom: '14px' }); }
    const qa = h('div', {}, scr);
    Object.assign(qa.style, { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: FS + 'px', fontWeight: 500, lineHeight: 1.15, whiteSpace: 'pre' });
    qa.innerHTML = '<div style="display:flex;flex-direction:column;gap:' + Math.round(FS * 0.45) + 'px"><div>Once upon a</div><div style="display:flex;align-items:center;gap:' + Math.round(FS * 0.5) + 'px"><span class="g">pizza</span><span class="mk"></span></div></div>';
    const g = qa.querySelector('.g'), mk = qa.querySelector('.mk');
    Object.assign(g.style, { borderRadius: '6px', outlineOffset: '4px', fontWeight: 700 });
    Object.assign(mk.style, { display: 'flex', alignItems: 'center', justifyContent: 'center', width: MK + 'px', height: MK + 'px', borderRadius: '50%', color: '#fff', flex: 'none' });
    const rate = h('div', {}, scr);
    Object.assign(rate.style, { position: 'absolute', left: '7%', right: '7%', top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px' });
    const rows = [['thumbdown', C.coral, [0.9, 0.55]], ['thumbup', C.teal, [0.8, 0.95]], ['pen', C.plum, [0.7, 0.4]]].map(([ic, col, ws]) => {
      const r = h('div', {}, rate); Object.assign(r.style, { display: 'flex', alignItems: 'center', gap: '14px', height: (mach.sh * 0.25) + 'px', borderRadius: '8px', padding: '0 14px' });
      const bars = h('div', {}, r); Object.assign(bars.style, { flex: 1, display: 'flex', flexDirection: 'column', gap: '7px' });
      ws.forEach(w => { const b = h('div', {}, bars); Object.assign(b.style, { height: '9px', width: (w * 100) + '%', background: C.ink2, borderRadius: '5px', opacity: 0.6 }); });
      const IS = Math.round(mach.sh * 0.19), ico = h('div', { html: ICON(ic) }, r); Object.assign(ico.style, { width: IS + 'px', height: IS + 'px', color: col, flex: 'none' }); ico.firstChild.style.width = ico.firstChild.style.height = IS + 'px';
      return { r, ico };
    });

    // ---- parameter card: one 32px inset; 5x3 knobs; label + counter; 2-column chips; positioned by its group centre
    // opens at its final size with reserved slots (label/counter row, chips) so nothing re-flows inside it
    const COLS = 5, ROWS = 3, DS = 62, IN = 26, CW = COLS * DS + 2 * IN, KH = ROWS * DS;
    const CH0 = KH + 2 * IN, CH1 = CH0 + 34 + 6 + 34 + 20, CHIPH = 40, GAP = 20;
    const H_A = CH1 + GAP + 2 * CHIPH + GAP, H_B = H_A, H_C = H_A;
    const cardG = h('div', { class: 'layer' }, L);
    const panel = box(cardG, { ax: 0, ay: 0, w: CW, h: CH1, cls: 'card', style: { boxShadow: 'none' } });
    const NUDGE = { 1: 34, 6: -28, 8: 38, 13: -30 }, NK = Object.keys(NUDGE).map(Number);
    const dials = [], nums = [], rings = [];
    for (let i = 0; i < COLS * ROWS; i++) {
      rings.push(box(cardG, { w: 54, h: 54, style: { borderRadius: '50%', border: `3px solid ${C.teal}` } }));
      const el = h('div', {}, cardG);
      el.innerHTML = `<svg viewBox="0 0 100 100" width="46" height="46"><path d="M22 78 A40 40 0 1 1 78 78" fill="none" stroke="${C.line}" stroke-width="5" stroke-linecap="round"/><circle class="dk" cx="50" cy="50" r="31" fill="#E6E0D4"/><g class="nd"><line x1="50" y1="50" x2="50" y2="25" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/></g></svg>`;
      const a = new ENG.Actor(el, 0.5, 0.5), nd = el.querySelector('.nd'), dk = el.querySelector('.dk'), ln = el.querySelector('line'); let lr = null, lk = null;
      a.turn = deg => { if (deg !== lr) { nd.setAttribute('transform', `rotate(${deg.toFixed(2)} 50 50)`); lr = deg; } };
      a.ink = on => { if (on !== lk) { dk.setAttribute('fill', on ? C.ink : '#E6E0D4'); ln.setAttribute('stroke', on ? C.paper : C.ink); lk = on; } };
      dials.push(a);
      const n = h('div', { class: 'num', text: fmt(ENG.rnd(i + 40) * 2 - 1) }, cardG);
      Object.assign(n.style, { fontSize: '18px', fontWeight: 700, whiteSpace: 'pre', width: DS + 'px', textAlign: 'center' });
      nums.push(new ENG.Actor(n, 0.5, 0.5));
    }
    const base = dials.map((_, i) => (ENG.rnd(i + 11) * 220 - 110));
    const pLab = K.label(cardG, 'parameters', { size: 30 });
    const counter = K.label(cardG, '', { size: 30, color: C.coral });
    counter.el.style.fontFamily = 'var(--mono)'; counter.el.style.fontWeight = 700;
    const CHW = (CW - 20) / 2;
    const CHL = [['Grammar', 'text'], ['Common facts', 'book'], ['Writing styles', 'pen'], ['Reasoning', 'target']];
    const chips = CHL.map(([s, ic]) => { const c = K.chip(cardG, ic, s, { size: 19, ax: 0, color: C.teal }); Object.assign(c.el.style, { width: CHW + 'px', height: CHIPH + 'px', padding: '0 10px', gap: '8px', borderRadius: '12px', boxShadow: 'none', fontSize: '17px' }); const ii = c.el.querySelector('.ico'); ii.style.width = ii.style.height = '22px'; ii.style.flex = 'none'; return c; });
    // "not a copy of the text": a document glyph in a disc above the card, struck through
    const copy = K.badge(cardG, 'doc', { d: 60, color: C.ink2, bg: C.paper });
    copy.el.querySelector('.ico').style.width = '28px'; copy.el.querySelector('.ico').style.height = '34px';
    const strikeEl = h('div', {}, copy.el); Object.assign(strikeEl.style, { position: 'absolute', left: '50%', top: '50%', width: '4px', height: '48px', background: C.coral, borderRadius: '2px', transformOrigin: '50% 50%' });
    const link = K.path(svg, { color: C.ink, dash: '6 8' });

    K.tint(root, '#E9DCC8', 0.05);

    const tShown = W('shown'), tEnorm = W('enormous'), tBooks = W('books'), tSrc = [W('websites'), W('articles'), W('code.')], tPass = W('start of a passage'), tPred = W('predict the next'),
      tWrong = W('guesses wrong'), tSet = W('internal settings'), tNudge = W('nudged'), tRight = W('right answer'), tParam = W('called parameters'),
      tBill = W('billions'), tChips = [W('grammar'), W('facts'), W('styles'), W('reasoning')], tLib = W('like a library'), tNum = W('as numbers'),
      tTop = W('On top'), tChat = W('chat assistants'), tRate = W('rate'), tDemo = W('demonstrate'), tHelp = W('more helpful');
    let gk = '';
    const MW = mach.w;
    // zone geometry for state B: sources | monitor | card with equal gaps
    // A2 (sources + monitor, centred pair) and B (sources | monitor | card, equal gaps)
    const GA = 150, SRC_A = 960 - (SRCW + GA + MW) / 2, MX_A = SRC_A + SRCW + GA + MW / 2;
    const GAPB = 137, SRC_B = (1920 - (SRCW + MW + CW + 2 * GAPB)) / 2, MX_B = SRC_B + SRCW + GAPB + MW / 2;
    const MX_B2 = 960 - (GAPB + CW) / 2;   // after the documents go: monitor + card as a centred pair
    // C: Nia + monitor centred as a pair; her hand stops ~30px short of the bezel
    // her palm ends at the bezel's top-left; the table occludes her near foot (no tangent)
    const HAND = 0.269 * NH, BODYL = 0.14 * NH, MX_C = 960 + (-10 + HAND + BODYL) / 2 + 24, NX_C = MX_C - MW / 2 + 10 - HAND - 88;   // clear of the table corner

    return t => {
      veil.style.opacity = (0.45 + 0.1 * P(t, tLib - 0.1, 0.5)).toFixed(3);
      const kB = P(t, tSet - 0.6, 0.7, E.io), kC = P(t, tTop - 0.1, 0.8, E.io);
      // camera: monitor centred -> sources + monitor as a centred pair -> three zones -> monitor + Nia
      const kA = P(t, tEnorm - 0.55, 0.6, E.io);
      const kB2 = P(t, tLib + 0.4, 0.7, E.io);
      const MX = lerp(lerp(lerp(lerp(960, MX_A, kA), MX_B, kB), MX_B2, kB2), MX_C, kC);
      const pan = MX - 960; world.style.transform = `translateX(${pan.toFixed(1)}px)`;
      plate.style.transform = `translateX(${(-pan * 0.2).toFixed(1)}px)`;   // slight parallax: the wall moves less than the desk
      mach.set({ x: 960, y: MY }); mShadow.set(960, MY + 2);

      // sources: the ream builds on "enormous amounts"; each document lands on its word; the group re-flows with the row
      const kSo = P(t, tTop - 0.1, 0.6, E.inQ);
      const SX = lerp(lerp(SRC_A, SRC_B, kB), SRC_B - 700, kSo), SCX = SX + SRCW / 2, BOT = SCY + DOCH / 2;
      const kGone = P(t, tLib + 0.1, 0.7, E.io);   // no stored copies: the documents go entirely
      srcG.style.opacity = ((1 - kSo) * (1 - kGone)).toFixed(3);
      const kRo = 1 - P(t, tSrc[2] + 0.5, 0.5, E.lin);   // once all four are dealt the blank ream goes, leaving a flat fan
      ream2.forEach((b, i) => { const k = P(t, tEnorm + 0.05 + i * 0.025, 0.12, E.lin) * kRo; b.set({ x: SCX - 70 - i * 1.5, y: BOT - 30 - i * 1.5, r: (ENG.rnd(i + 90) - 0.5) * 3, o: k }); });
      ream.forEach((b, i) => { const k = P(t, tEnorm + i * 0.025, 0.12, E.lin) * kRo; b.set({ x: SCX - i * 2 + 24, y: BOT - i * 2 + 24, r: (ENG.rnd(i + 30) - 0.5) * 3, o: k }); });
      [tBooks, ...tSrc].forEach((tt, i) => {
        const k = P(t, tt - 0.1, 0.4, E.outC), [dx, r] = FAN[i];
        DOCS[i].set({ x: SCX + dx - (1 - k) * 140, y: BOT, r: r * k, o: P(t, tt - 0.1, 0.15, E.lin) });
      });
      // the text feeds into the model
      const fx0 = SX + SRCW + 20, fx1 = MX - MW / 2 - 20, ka2 = P(t, tSrc[2] + 0.3, 0.45, E.io), fo = (1 - kSo) * (1 - kGone);
      feedArrow.set(`M${fx0.toFixed(1)},${SCY} L${fx1.toFixed(1)},${SCY}`, ka2, 5, fo);
      feedHead.set(`M${(fx1 - 14).toFixed(1)},${SCY - 13} L${fx1.toFixed(1)},${SCY} L${(fx1 - 14).toFixed(1)},${SCY + 13}`, ka2 >= 1 ? 1 : 0, 5, fo);

      // screen
      const fOn = t >= tShown - 0.1 && t < tPass - 0.1;
      feed.style.display = fOn ? 'block' : 'none';
      if (fOn) feed.style.transform = `translateY(${(mach.sh - (t - tShown) * 60).toFixed(1)}px)`;
      const qOn = t >= tPass - 0.1 && t < tTop;
      qa.style.display = qOn ? 'flex' : 'none';
      qa.style.clipPath = `inset(0 ${((1 - P(t, tPass - 0.1, 0.5, E.lin)) * 100).toFixed(1)}% 0 0)`;
      const st = t >= tRight ? 'right' : t >= tWrong ? 'wrong' : t >= tPred - 0.05 ? 'blank' : 'none';
      if (st !== gk) {
        gk = st;
        g.textContent = st === 'right' ? 'time' : 'pizza';
        g.style.color = st === 'right' ? C.teal : st === 'wrong' ? C.grey : 'transparent';
        g.style.outline = st === 'blank' ? `3px dashed ${C.grey}` : 'none';
        mk.innerHTML = st === 'right' || st === 'wrong' ? ICON(st === 'right' ? 'check' : 'cross') : '';
        mk.style.background = st === 'right' ? C.teal : C.coral; mk.style.visibility = st === 'right' || st === 'wrong' ? 'visible' : 'hidden';
        const ic = mk.querySelector('.ico'); if (ic) { ic.style.width = ic.style.height = Math.round(MK * 0.6) + 'px'; }
      }
      const rOn = t >= tChat - 0.2;
      rate.style.display = rOn ? 'flex' : 'none';
      rows.forEach((r, i) => {
        const tt = [tChat - 0.2, tRate - 0.15, tDemo - 0.1][i];
        r.r.style.clipPath = `inset(0 ${((1 - P(t, tt, 0.4, E.lin)) * 100).toFixed(1)}% 0 0)`;
        r.ico.style.opacity = P(t, tt + 0.25, 0.3).toFixed(3);
      });
      rows[1].r.style.background = t >= tHelp ? '#CDEBE6' : 'transparent';

      // card group: height follows its content; its centre stays on the screen's centre line
      const kp = P(t, tSet - 0.1, 0.5, E.outC), kg = P(t, tParam - 0.15, 0.4, E.io), kh = P(t, tChips[0] - 0.3, 0.4, E.io);
      // card alone is centred on the screen line; when the chips arrive the group re-centres and lifts clear of the floor
      const kcnt = P(t, tBill - 0.25, 0.3, E.io), CHn = lerp(CH1 - 40, CH1, kcnt);
      const GH = lerp(CHn, CHn + GAP + 2 * CHIPH + GAP, kh), PY = SCY - GH / 2 - 30 * kh, PX = MX + MW / 2 + GAPB;   // the card travels with the monitor   // lifted clear of the floor line
      const kx = P(t, tTop - 0.1, 0.6, E.inQ);
      cardG.style.transform = `translateX(${(kx * 760 + (1 - kp) * 60).toFixed(1)}px)`;
      cardG.style.opacity = kp.toFixed(3);
      panel.el.style.height = CHn.toFixed(1) + 'px';
      panel.set({ x: PX, y: PY });
      dials.forEach((d, i) => {
        const x = PX + IN + DS / 2 + (i % COLS) * DS, y = PY + IN + DS / 2 + Math.floor(i / COLS) * DS, ni = NK.indexOf(i);
        const kn = ni >= 0 ? P(t, tNudge + ni * 0.08, 0.4, E.io) : 0;
        const kf = P(t, tNum - 0.2 + (i % COLS) * 0.04, 0.25, E.inQ), kxn = P(t, tNum + 0.05 + (i % COLS) * 0.04, 0.25, E.outC);
        d.turn(base[i] + (NUDGE[i] || 0) * kn); d.ink(kn > 0);
        d.set({ x, y, o: kf < 1 ? 1 : 0, sy: 1 - kf });
        const rp = ni >= 0 ? P(t, tNudge + ni * 0.08, 0.7, E.lin) : 0;
        rings[i].set({ x, y, o: rp > 0 && rp < 1 ? (1 - rp) : 0, s: lerp(0.95, 1.15, rp) });
        nums[i].set({ x, y, sy: kxn, o: kxn > 0 ? 1 : 0 });
      });
      const kl = P(t, tParam, 0.45);
      pLab.set({ x: PX + IN + (DS - 46) / 2, y: PY + IN + KH + 18 + 17, o: 1 });
      const kc = P(t, tBill - 0.15, 1.0, E.outC);
      const v = Math.round(15 * Math.pow(10, kc * Math.log10(1e9 / 15)));
      counter.el.textContent = kc >= 1 ? '1,000,000,000+' : v.toLocaleString('en-GB');
      counter.set({ x: PX + IN + (DS - 46) / 2, y: PY + IN + KH + 18 + 34 + 6 + 17, o: kc > 0 ? 1 : 0 });
      chips.forEach((c, i) => { const p = K.pop(t, tChips[i] - 0.08, 0.4); c.set({ x: PX + (i % 2) * (CHW + 20), y: PY + CHn + GAP + CHIPH / 2 + Math.floor(i / 2) * (CHIPH + GAP), s: p.s, o: p.o }); });
      const kcp = K.pop(t, tLib - 0.15, 0.4), kst = P(t, tLib + 0.25, 0.35, E.outC), kco = 1 - P(t, tNum + 0.4, 0.4, E.lin);
      copy.set({ x: 0, y: 0, o: 0 });
      strikeEl.style.transform = `translate(-50%,-50%) rotate(45deg) scaleY(${kst.toFixed(3)})`;
      // the wrong guess links to the knobs it nudges (gone once the answer is right)
      const mkX = MX + sr.x + sr.w / 2 + 2.2 * FS, mkY = SCY + 0.7 * FS;
      link.set(`M${(MX + MW / 2 + 8).toFixed(1)},${SCY.toFixed(1)} L${(PX - 10).toFixed(1)},${SCY.toFixed(1)}`, P(t, tNudge - 0.15, 0.4, E.io), 2.5, 1 - P(t, tRight, 0.25, E.lin));

      // Nia slides in from the left and points at the screen
      // she fades in where she stands (a rigid pose gliding across the floor reads as floating)
      const kn = P(t, tTop + 0.35, 0.25, E.lin);   // appears while the camera settles, no empty hold
      nia.set({ x: NX_C - pan, y: NFOOT, o: kn }); nia.pose(t, [[0, 'nia_present']]); nShadow.set(NX_C - pan + 24, NFOOT - K.ground(NH), kn);
    };
  }
};
