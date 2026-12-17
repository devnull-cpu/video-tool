/* s7: the whole loop in one diagram, attention over it, and the closing thought.
   Layout: the pipeline builds from the centre of the free area (left of Nia); each node arrival re-flows the row
   and eases its scale 1.3 -> 1. Then context tokens + attention above, the loop below, and the closing panel. */
SCENES.s7_summary = {
  build(root, W) {
    const { P, E, lerp, clamp, box, h, ktext } = ENG; const C = K.C;
    root.classList.add('plated');
    K.plate(root, 'bg_room');
    const L = h('div', { class: 'layer' }, root);
    const svg = K.svg(L, 0);

    const LAY = window.LAYOUT_ROOM || {};
    // Nia on the unlit left floor (the plate's sun patch is on the right half); the diagram centred in the free area right of her
    const NIAX = 330, NIAF = 880, NIAH = 668;
    const CX = 1127;
    const NW = 210, NH = 156, G = 48;
    const NODES = [['text', 'Text', C.ink2], ['grid', 'Tokens', C.coral], ['chart', 'Patterns', C.teal], ['arrowR', 'Next token', C.plum]];
    const nodes = NODES.map(([ic, s, col]) => {
      const b = box(L, { w: NW, h: NH, cls: 'card', style: { boxShadow: 'none' } });
      b.el.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:10px"><span class="ico" style="width:56px;height:56px;color:${col}">${ICONS[ic]}</span><span style="font-weight:800;font-size:34px">${s}</span></div>`;
      return b;
    });
    const arrows = [0, 1, 2].map(() => K.path(svg, { color: C.ink })), heads = [0, 1, 2].map(() => K.path(svg, { color: C.ink }));
    const loop = K.path(svg, { color: C.coral }), loopHead = K.path(svg, { color: C.coral });
    const loopLab = K.label(L, 'add it, and repeat', { size: 32, weight: 700, color: C.coral, ax: 0.5 });
    const bracket = K.path(svg, { color: C.plum }), attArrow = K.path(svg, { color: C.plum }), attHead = K.path(svg, { color: C.plum });
    const attLab = K.label(L, 'attention: the whole context', { size: 26, weight: 700, color: C.plum, ax: 0 });
    const CTX = ['The', ' cat', ' sat', ' on', ' the', ' mat'];
    const ctx = CTX.map(s => { const p = K.tok(L, s, { size: 32 }); p.showSpace(1); return p; });
    const FULLW = 4 * NW + 3 * G, PL = CX - FULLW / 2;   // final pipeline left edge
    const cx = K.row(ctx.map(p => p.w), PL, 10);
    const ES = 42, PH = 132;
    const panel = box(L, { ax: 0.5, ay: 0, w: 0, h: PH, style: { background: 'rgba(255,255,255,.92)', border: '1px solid rgba(0,0,0,.08)', borderRadius: '24px' } });
    const end1 = ktext(L, 'So capable,', { size: ES, color: C.ink, width: 4 * 210 + 3 * 48 - 88, align: 'center' });
    const end2 = ktext(L, 'and sometimes *sure of something untrue.*', { size: ES, color: C.ink, width: 4 * 210 + 3 * 48 - 88, align: 'center' });
    const nShadow = K.shadow(L, K.footW('nia_stand', NIAH), 'room');
    const nia = K.character(L, ['nia_stand', 'nia_point'], NIAH);
    K.tint(root, '#E8DBCC', 0.06);

    const tN = [W('turns text'), W('into tokens'), W('uses patterns'), W('predict the most')], tAdd = W('adds it'), tRep = W('and repeats'),
      tAtt = W('Attention'), tWhole = W('whole context'), tCap = W('so capable'), tSure = W('sound sure');
    end1.at([tCap - 0.05, tCap + 0.4]);
    end2.at([tSure - 0.35, tSure + 0.9]);

    return t => {
      // row state from the integer count n of nodes present: existing nodes tween to their new slots; the newcomer fades in at its slot
      // two states only: "Text" alone, big and centred -> one move to the final grid; later nodes fade into reserved slots
      const kG = P(t, tN[1] - 0.3, 0.6, E.io), sc = lerp(1.6, 1, kG);
      const fin = [0, 1, 2, 3].map(i => PL + NW / 2 + i * (NW + G));
      const ka = tN.map((tt, i) => i === 0 ? P(t, tt - 0.12, 0.45, E.io) : P(t, Math.max(tt - 0.05, i === 1 ? tN[1] + 0.3 : 0), 0.35, E.io));   // Tokens waits for Text to land
      const NY = 392;   // the whole stack (context, nodes, loop, panel) is laid out once and held
      const xs = fin.map((x, i) => i === 0 ? lerp(CX, x, kG) : x);
      nodes.forEach((nd, i) => { const k = ka[i]; nd.set({ x: xs[i], y: NY, s: (i === 0 ? sc : 1) * lerp(0.94, 1, k), o: k > 0 ? Math.min(1, k * 2) : 0 }); });
      arrows.forEach((a, i) => {
        const x0 = xs[i] + (NW / 2 + 12) * (i === 0 ? sc : 1), x1 = xs[i + 1] - (NW / 2 + 14), k = P(t, Math.max(tN[i + 1] + 0.2, i === 0 ? tN[1] + 0.6 : 0), 0.3, E.outC);
        a.set(`M${x0.toFixed(1)},${NY} L${x1.toFixed(1)},${NY}`, k, 5, 1);
        heads[i].set(`M${(x1 - 13).toFixed(1)},${NY - 12} L${x1.toFixed(1)},${NY} L${(x1 - 13).toFixed(1)},${NY + 12}`, k >= 1 ? 1 : 0, 5, 1);
      });
      // the loop: from "next token" back round to "tokens"
      const yB = NY + NH / 2, yL = yB + 70;
      const kl = P(t, tAdd - 0.1, 0.9, E.io);
      loop.set(`M${xs[3]},${yB + 12} V${yL - 26} Q${xs[3]},${yL} ${xs[3] - 26},${yL} H${xs[1] + 26} Q${xs[1]},${yL} ${xs[1]},${yL - 26} V${yB + 16}`, kl, 6, 1);
      loopHead.set(`M${xs[1] - 13},${yB + 29} L${xs[1]},${yB + 14} L${xs[1] + 13},${yB + 29}`, kl >= 1 ? 1 : 0, 6, 1);
      const kr = P(t, tRep - 0.05, 0.45);
      loopLab.set({ x: (xs[1] + xs[3]) / 2, y: yL + 34, o: kr }); K.reveal(loopLab, kr);
      // context tokens above, left-aligned with the first node; attention arcs in separate lanes into "next token"
      const CTXY = NY - 190;
      ctx.forEach((p, i) => { const k = P(t, tAtt - 0.25 + i * 0.05, 0.4, E.outC); p.set({ x: cx[i], y: CTXY + (1 - k) * 20, o: k > 0 ? Math.min(1, k * 2.5) : 0 }); });
      // attention: a bracket under the whole context, one arrow into "next token"
      const bx0 = cx[0] - ctx[0].w / 2, bx1 = cx[5] + ctx[5].w / 2, by = CTXY + 25 + 14, bmid = (bx0 + bx1) / 2;
      bracket.set(`M${bx0},${by} v14 H${bx1} v-14`, P(t, tAtt + 0.1, 0.5, E.io), 4, 1);
      const ty = NY - NH / 2 - 10, ka2 = P(t, tAtt + 0.55, 0.5, E.io);
      attArrow.set(`M${bmid},${by + 14} C${bmid},${by + 60} ${xs[3]},${ty - 50} ${xs[3]},${ty}`, ka2, 4, 1);
      attHead.set(`M${xs[3] - 12},${ty - 14} L${xs[3]},${ty} L${xs[3] + 12},${ty - 14}`, ka2 >= 1 ? 1 : 0, 4, 1);
      const kat = P(t, tWhole - 0.1, 0.45);
      attLab.set({ x: cx[5] + ctx[5].w / 2 + 13, y: CTXY, o: kat }); K.reveal(attLab, kat);
      // closing panel below the loop label, aligned to the pipeline's edges
      const kp = P(t, tCap - 0.2, 0.4, E.outC), PY = yL + 34 + 18 + 30;
      panel.el.style.width = FULLW + 'px'; panel.el.style.height = lerp(72, PH, P(t, tSure - 0.95, 0.35, E.io)).toFixed(1) + 'px';   // grown before line 2's first word
      panel.set({ x: CX, y: PY, o: kp > 0 ? 1 : 0 }); K.reveal(panel, kp);
      end1.render(t, { x: PL + 44, y: PY + 16 });
      end2.render(t, { x: PL + 44, y: PY + 70 });
      // Nia presents toward the diagram
      nia.set({ x: NIAX, y: NIAF }); nShadow.set(NIAX, NIAF - K.ground(NIAH));
      nia.pose(t, [[-99, 'nia_stand'], [tN[0] - 0.2, 'nia_point']]);
    };
  }
};
