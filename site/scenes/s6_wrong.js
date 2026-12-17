/* s6: fluent, confident and sometimes wrong; the training cut-off; what to do about it.
   Layout: Nia left; desk + monitor centre-left; everything else on one right-hand axis (x≈1390, clear of the lamp).
   Lists re-flow so whatever is on screen stays vertically centred. */
SCENES.s6_wrong = {
  build(root, W) {
    const { P, E, lerp, clamp, box, h, sprite } = ENG; const C = K.C;
    root.classList.add('plated');
    // the room (plate, desk, Nia) is one world layer that pans; diagram overlays live in screen space
    const world = h('div', { class: 'layer' }, root); world.style.overflow = 'visible';
    K.plate(world, 'bg_studio');
    const L = h('div', { class: 'layer' }, root);
    const svg = K.svg(L, 3);
    const AXR = 1370, MIDY = 470;   // right-hand axis and the vertical centre of the content area

    // ---- Nia
    // forward, beside the desk at the same depth (so the desk top meets her at the hip)
    const NX = 330, NFOOT = 1040, NH = 680;
    const nShadow = K.shadow(world, K.footW('nia_think', NH), 'studio', 0.75);
    const nia = K.character(world, ['nia_think', 'nia_point'], NH);

    // ---- foreground desk + monitor; a prompt bar on screen from the start, then confident text writes itself
    const MX = 805, MH = 230;   // ≈0.55 m-wide screen at the desk's depth
    const dg = h('div', { class: 'layer' }, world); dg.style.overflow = 'visible';
    const desk = K.desk(dg, 560, 1050, 712, 'studio', 960, 520, 40, 1060);   // top at her hip
    const mShadow = K.shadow(dg, 140, 'studio', 0.7);
    const mach = K.machine(dg, MH);
    const scr = mach.screen; scr.style.display = 'block';
    const INS = mach.sw * 0.08, top0 = mach.sh * 0.14;
    const SL = [[0.55, 12, C.ink], [0.92, 7, C.grey], [0.84, 7, C.grey], [0.95, 7, C.grey], [0.7, 7, C.grey]];
    let yy = top0;
    const tlines = SL.map(([w, hh, col], i) => { const d = h('div', {}, scr); const H_ = i === 0 ? Math.max(6, mach.sh * 0.07) : Math.max(4, mach.sh * 0.045); const y_ = mach.sh * (i === 0 ? 0.12 : 0.17 + i * 0.12); Object.assign(d.style, { position: 'absolute', left: INS + 'px', top: y_ + 'px', height: H_ + 'px', width: (w * (mach.sw - 2 * INS)) + 'px', borderRadius: (H_ / 2) + 'px', background: col }); d._w = w * (mach.sw - 2 * INS); d._y = y_; return d; });   // proportional to the screen, clear of the prompt bar
    const caret = h('div', {}, scr); Object.assign(caret.style, { position: 'absolute', width: '3px', height: '16px', background: C.coral });
    const prompt = h('div', {}, scr); Object.assign(prompt.style, { position: 'absolute', left: INS + 'px', right: INS + 'px', bottom: (mach.sh * 0.06) + 'px', height: (mach.sh * 0.15) + 'px', borderRadius: '13px', border: `2px solid ${C.line}`, background: '#fff' });
    const pdot = h('div', {}, prompt); Object.assign(pdot.style, { position: 'absolute', right: '3px', top: '2px', width: (mach.sh * 0.15 - 8) + 'px', height: (mach.sh * 0.15 - 8) + 'px', borderRadius: '50%', background: C.coral });

    // ---- made-up outputs: cards come out of the screen into a column on the right axis
    const CW = 500, CH = 132, CSTEP = 170;
    // the answer: a large card on the right that writes itself alongside the screen; the made-up claims break out of it
    const ans = box(L, { w: 520, h: 300, cls: 'card', style: { boxShadow: 'none', padding: '40px 44px' } });
    const ansLines = [[0.5, 14, C.ink], [0.95, 9], [0.88, 9], [0.97, 9], [0.8, 9], [0.92, 9], [0.6, 9]].map(([w, hh, col], i) => { const d = h('div', {}, ans.el); Object.assign(d.style, { height: hh + 'px', width: (w * 100) + '%', background: col || C.grey, borderRadius: (hh / 2) + 'px', marginBottom: (i ? 22 : 30) + 'px' }); return d; });
    const ansCaret = h('div', {}, ans.el); Object.assign(ansCaret.style, { position: 'absolute', width: '3px', height: '22px', background: C.coral });
    const card = html => { const b = box(L, { w: CW, h: CH, cls: 'card', html, style: { boxShadow: 'none' } }); Object.assign(b.el.style, { display: 'flex', alignItems: 'center', gap: '22px', padding: '0 30px' }); return b; };
    const barsHTML = ws => `<div style="flex:1;display:flex;flex-direction:column;gap:14px;padding-right:195px">${ws.map(w => `<div style="height:12px;width:${w}%;background:${C.ink2};opacity:.5;border-radius:6px"></div>`).join('')}</div>`;
    const cards = [
      card(`<div style="font:800 96px/0.6 var(--sans);color:${C.coral};height:44px;margin-top:-6px;width:58px;text-align:center">“</div>` + barsHTML([100, 80, 45])),
      card(`<div style="font:700 38px var(--mono);color:${C.coral};width:58px">87%</div>` + barsHTML([100, 60])),
      card(`<span class="ico" style="width:58px;height:58px;color:${C.coral}">${ICONS.book}</span>` + barsHTML([100, 70, 35])),
    ];
    const stamps = cards.map(c => { const s = h('div', { text: 'made up' }, c.el); Object.assign(s.style, { position: 'absolute', right: '30px', top: '50%', font: '800 26px var(--sans)', color: C.coral, border: `4px solid ${C.coral}`, borderRadius: '10px', padding: '2px 12px', letterSpacing: '0.05em', textTransform: 'uppercase', background: '#fff' }); return s; });
    const hal = K.label(L, 'Hallucination', { size: 56, color: C.coral, ax: 0.5 });

    // ---- training cut-off timeline (centred on the right axis), extra information wired into the unknown part
    const TLW = 540, TX0 = AXR - TLW / 2, TCUT = TX0 + 350, TX1 = TX0 + TLW;
    let TY = 360;
    const tl = h('div', { class: 'layer' }, L);
    const tsvg = K.svg(tl, 0);
    const known = box(tl, { ax: 0, ay: 0.5, h: 40, w: TCUT - TX0, style: { background: C.teal, borderRadius: '20px 0 0 20px' } });
    const unknown = box(tl, { ax: 0, ay: 0.5, h: 40, w: TX1 - TCUT, style: { background: `repeating-linear-gradient(135deg, ${C.line} 0 12px, ${C.paper2} 12px 24px)`, borderRadius: '0 20px 20px 0' } });
    const unkTint = box(tl, { ax: 0, ay: 0.5, h: 40, w: TX1 - TCUT, style: { background: C.teal, borderRadius: '0 20px 20px 0' } });
    const tdLab = K.label(tl, 'training data', { size: 32, weight: 700, color: C.teal });
    const cut = box(tl, { w: 8, h: 104, style: { background: C.coral, borderRadius: '4px' } });
    const cutLab = K.label(tl, 'cut-off', { size: 32, weight: 700, color: C.coral, ax: 1 });
    const q = K.label(tl, '?', { size: 56, color: C.grey, ax: 0.5 });
    const xInfo = K.chip(tl, 'doc', 'info in your conversation', { size: 26, ax: 1, color: C.teal });
    const xSearch = K.chip(tl, 'search', 'tools like search', { size: 26, ax: 1, color: C.teal });
    [xInfo, xSearch].forEach(c => { c.el.style.boxShadow = 'none'; });
    const BUSX = (TCUT + TX1) / 2;
    const links = [0, 1].map(() => K.path(tsvg, { color: C.teal, dash: '8 10' }));

    // ---- tips: one line each, flat badges, block centred in the space right of Nia
    const TIPS = ['Check important facts, figures and sources.', 'Give it the information it needs in your message.', 'Be clear and specific about what you want.'];
    const TS = 32, BD = 76, TG = 28, TW = 520;
    const TWe = Math.min(TW, Math.max(...TIPS.map(s => K.measure(s, TS, 600) / 2)) + 30);
    const tipT = TIPS.map(s => { const l = K.label(L, s, { size: TS, weight: 600, width: TWe, lh: 1.2 }); l.el.style.textWrap = 'balance'; return l; });
    const TIPX = Math.round(AXR - (BD + TG + TWe) / 2) + 22;
    const tipI = [K.badge(L, 'search', { d: BD, color: C.coral }), K.badge(L, 'text', { d: BD, color: C.teal }), K.badge(L, 'target', { d: BD, color: C.plum })];
    K.tint(root, '#D9E3EB', 0.06);

    const tPl = W('plausible-sounding'), tConf = W('confident'), tQuote = W('made-up quote'), tStat = W('statistic'), tRef = W('reference.'),
      tHal = W('hallucination.'), tAlso = W('also only knows'), tTD = W('training data'), tCut = W('cut-off date'), tExtra = W('extra information'),
      tConn = W('connected'), tChk = W('check important'), tGive = W('Give it'), tClear = W('be clear');
    const sr = mach.screenRect;
    // re-flow: y of item i when n (continuous) items are present, centred on MIDY
    const flow = (i, n, step) => MIDY + (i - (n - 1) / 2) * step;

    return t => {
      nia.set({ x: NX, y: NFOOT }); nShadow.set(NX, NFOOT - K.ground(NH));
      nia.pose(t, [[-99, 'nia_think'], [tChk - 0.3, 'nia_point']]);
      // exit, in order: timeline fades, then desk + monitor leave, then the pose changes, then tip 1
      const kTL = P(t, tChk - 0.9, 0.25, E.lin);
      tl.style.opacity = (1 - kTL).toFixed(3);
      // camera: monitor centred at first, pans to the working layout just before the first card (furniture never slides on the floor)
      const dgx = 0;
      // the answer card writes itself, then gives way to the claims that break out of it
      const kA = P(t, tPl - 0.3, 0.4, E.outC), kAo = P(t, tQuote - 0.45, 0.3, E.lin);
      ans.set({ x: AXR, y: MIDY, s: lerp(0.96, 1, kA), o: kA * (1 - kAo) });
      let acar = null;
      ansLines.forEach((d, i) => { const k = P(t, tPl + i * 0.45, 0.45, E.lin); d.style.clipPath = `inset(0 ${((1 - k) * 100).toFixed(1)}% 0 0)`; if (i > 0) d.style.background = t >= tConf ? C.ink2 : C.grey; if (k > 0 && k < 1) acar = [44 + d.offsetWidth * k + 4, d.offsetTop - 6]; });
      ansCaret.style.visibility = acar ? 'visible' : 'hidden'; if (acar) { ansCaret.style.left = acar[0] + 'px'; ansCaret.style.top = acar[1] + 'px'; }
      mach.set({ x: MX, y: desk.surf }); mShadow.set(MX, desk.surf + 2);
      let caretAt = null;
      tlines.forEach((d, i) => {
        const k = P(t, tPl + i * 0.35, 0.35, E.lin);
        d.style.clipPath = `inset(0 ${((1 - k) * 100).toFixed(1)}% 0 0)`;
        if (i > 0) d.style.background = t >= tConf ? C.ink2 : C.grey;
        if (k > 0 && k < 1) caretAt = [INS + d._w * k + 4, d._y - 4];
      });
      caret.style.visibility = caretAt ? 'visible' : 'hidden';
      if (caretAt) { caret.style.left = caretAt[0] + 'px'; caret.style.top = caretAt[1] + 'px'; }
      // cards: each flies out of the screen; the column re-flows to stay centred; stamps after "hallucination"
      const kCO = P(t, tAlso - 0.1, 0.4, E.lin);
      const tc = [tQuote, tStat, tRef];
      const ks = tc.map(tt => P(t, tt - 0.1, 0.6, E.io)), n = ks.reduce((a, b) => a + b, 0);
      const scx = AXR, scy = MIDY;   // claims come out of the answer card
      const cardY = i => MIDY - 16 + (i - 1) * CSTEP, hy = cardY(0) - CH / 2 - 52;   // fixed slots
      cards.forEach((c, i) => {
        const k = ks[i];
        c.set({ x: lerp(scx, AXR, k) + kCO * 40, y: lerp(scy, cardY(i), k), s: lerp(0.6, 1, k), o: (k > 0 ? Math.min(1, k * 3) : 0) * (1 - kCO) });
        const ps = P(t, tHal + 0.15 + i * 0.12, 0.3, E.outC);
        stamps[i].style.transform = `translateY(-50%) rotate(-6deg) scale(${lerp(1.12, 1, ps).toFixed(3)})`; stamps[i].style.opacity = Math.min(1, ps * 2).toFixed(3);
      });
      const khl = P(t, tHal - 0.05, 0.5);
      hal.set({ x: AXR, y: hy, o: khl * (1 - kCO) }); K.reveal(hal, khl);
      // timeline: centred alone, then lifts as the chips arrive beneath it
      TY = lerp(MIDY, 330, P(t, tExtra - 0.35, 0.6, E.io));
      const CY1 = TY + 150, CY2 = TY + 244;
      const kk = P(t, tTD - 0.1, 0.7, E.io);
      known.set({ x: TX0, y: TY, o: kk > 0 ? 1 : 0 }); known.el.style.clipPath = `inset(0 ${((1 - kk) * 100).toFixed(1)}% 0 0)`;
      tdLab.set({ x: TX0, y: TY - 60, o: kk }); K.reveal(tdLab, kk);
      const kcut = P(t, tCut - 0.05, 0.4, E.outC);
      cut.set({ x: TCUT, y: TY, sy: kcut, o: kcut > 0 ? 1 : 0 });
      cutLab.set({ x: TCUT - 16, y: TY + 60, o: P(t, tCut + 0.1, 0.4) });
      const ku = P(t, tCut + 0.45, 0.5, E.io);
      unknown.set({ x: TCUT, y: TY, o: ku > 0 ? 1 : 0 }); unknown.el.style.clipPath = `inset(0 ${((1 - ku) * 100).toFixed(1)}% 0 0)`;
      const kq = K.pop(t, tCut + 0.8, 0.4);
      q.set({ x: (TCUT + TX1) / 2, y: TY - 70, s: kq.s, o: kq.o });
      const ke = P(t, tExtra - 0.1, 0.5, E.outC), kse = P(t, tConn - 0.1, 0.5, E.outC);
      xInfo.set({ x: TX1 + (1 - ke) * 50, y: CY1, o: ke > 0 ? Math.min(1, ke * 2.5) : 0 });
      xSearch.set({ x: TX1 + (1 - kse) * 50, y: CY2, o: kse > 0 ? Math.min(1, kse * 2.5) : 0 });
      // links: from each chip's right end along to a shared vertical bus that rises into the unknown segment
      // one straight bus: bar -> first chip -> second chip (both chips span the bus x)
      links[0].set(`M${BUSX},${TY + 24} V${CY1 - 30}`, P(t, tExtra + 0.35, 0.35, E.io), 3, 0.9);
      links[1].set(`M${BUSX},${CY1 + 30} V${CY2 - 30}`, P(t, tConn + 0.35, 0.3, E.io), 3, 0.9);
      unkTint.set({ x: TCUT, y: TY, o: 0.4 * P(t, tExtra + 0.8, 0.4) });
      // tips, one at a time; the block re-flows to stay centred
      const tt3 = [tChk, tGive - 0.05, tClear - 0.05];
      const kt = tt3.map(tt => P(t, tt, 0.5, E.outC)), m = kt.reduce((a, b) => a + b, 0);
      tt3.forEach((tt, i) => {
        const k = kt[i], y = MIDY - 50 + (i - 1) * 150;   // fixed slots on the same centre line as the claims
        tipT[i].set({ x: TIPX + BD + TG + (1 - k) * 40, y, o: k > 0 ? Math.min(1, k * 2.5) : 0 });
        const p = K.pop(t, tt, 0.4);
        tipI[i].set({ x: TIPX + BD / 2, y, s: p.s, o: p.o });
      });
    };
  }
};
