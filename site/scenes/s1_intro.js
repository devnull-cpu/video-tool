/* s1: what an LLM is. Nia asks a chat assistant; the monitor (the model) predicts what comes next. */
SCENES.s1_intro = {
  build(root, W) {
    const { P, E, lerp, box, h } = ENG; const C = K.C;
    root.classList.add('plated');
    K.plate(root, 'bg_room');
    const L = h('div', { class: 'layer' }, root);

    // bg_room: wall/floor line y≈856, sideboard x<230, glazed door x>1570. Nia stands on open floor; the desk is in the foreground.
    const NX = 560, NFOOT = 880, NH = 668;   // (880-544) * 1.63 / 0.82
    const nShadow = K.shadow(L, K.footW('nia_phone', NH), 'room');
    const nia = K.character(L, ['nia_phone'], NH);
    const bub = box(L, { ax: 0, ay: 1, cls: 'card', style: { padding: '22px 30px', width: (Math.ceil(K.measure('Can you help me write a thank-you note?', 32, 600) / 2) + 25 + 60) + 'px', textWrap: 'balance', fontSize: '32px', fontWeight: 600, lineHeight: 1.25, borderRadius: '24px' }, html: 'Can you help me write a thank‑you note?' });
    const tail = h('div', {}, bub.el); Object.assign(tail.style, { position: 'absolute', left: '6px', bottom: '-14px', width: '30px', height: '30px', background: '#fff', transform: 'rotate(45deg)', borderRadius: '4px' });

    // text pouring into the top edge of the monitor (clipped there, so it disappears into it)
    const MX = 1291, MH = 218;   // monitor ≈0.45 m at the desk's depth (desk front at y≈941)
    // camera 0.82 m, desk 0.75 m, front at y 1000: top front y = 544 + 0.07*556 = 583; back (0.6 m deeper) ≈ 577
    const desk = K.desk(L, 1039, 1543, 573, 'room', 964, 544, 5, 941);
    const TOPY = desk.surf - MH;
    const pour = h('div', {}, L); Object.assign(pour.style, { position: 'absolute', left: (MX - 130) + 'px', top: 0, width: '260px', height: (TOPY - 14) + 'px', overflow: 'hidden', WebkitMaskImage: 'linear-gradient(#000 70%, transparent)', maskImage: 'linear-gradient(#000 70%, transparent)' });
    const SNIP = ['Dear Sam,', 'def area(r):', 'Once upon a', 'Chapter one', 'Thanks so much', 'Add the flour', 'Hi all,', 'return a + b'];
    const snips = SNIP.map((s, i) => { const d = h('div', { text: s }, pour); Object.assign(d.style, { position: 'absolute', left: '130px', top: 0, transform: 'translateX(-50%)', font: '500 22px var(--mono)', color: C.ink, opacity: 0.65, whiteSpace: 'nowrap' }); return d; });

    // chips slide out from behind the monitor (created first so the monitor covers them)
    const chipQ = K.chip(L, 'chat', 'Answering questions', { ax: 1, size: 26 });
    const chipC = K.chip(L, 'code', 'Writing code', { ax: 1, size: 26 });
    const mShadow = K.shadow(L, 150, 'room', 0.8);
    const mach = K.machine(L, MH);

    // screen: "LLM", then a fixed three-line layout (line 3 arrives later; nothing reflows)
    const scr = mach.screen; scr.style.display = 'block';
    const llm = h('div', { text: 'LLM' }, scr);
    Object.assign(llm.style, { position: 'absolute', left: 0, right: 0, top: '50%', textAlign: 'center', fontSize: Math.round(mach.sh * 0.5) + 'px', fontWeight: 700, letterSpacing: '0.04em', lineHeight: 1, color: C.ink });
    const pitch = mach.sh / 3.3, FS = Math.min(pitch * 0.62, mach.sw * 0.84 / (11 * 0.6));
    const lines = h('div', {}, scr);
    Object.assign(lines.style, { position: 'absolute', left: ((mach.sw - 11 * 0.6 * FS) / 2) + 'px', top: ((mach.sh - pitch * 3) / 2) + 'px', fontSize: FS + 'px', fontWeight: 500, lineHeight: pitch + 'px', whiteSpace: 'pre', color: C.ink });
    lines.innerHTML = '<div>The cat sat</div><div>on the <span class="b1">mat</span></div><div class="l3">and <span class="b2">purred</span></div>';
    const b1 = lines.querySelector('.b1'), b2 = lines.querySelector('.b2'), l3 = lines.querySelector('.l3');
    [b1, b2].forEach(b => Object.assign(b.style, { borderRadius: '6px', outlineOffset: '4px', fontWeight: 700 }));

    const tChat = W('chat assistant'), tLLM = W('large language model'), tAbbr = W('LLM.'), tHuge = W('huge amount'), tGiven = W('given some text'),
      tPred = W('predict what'), tNext = W('next.'), tAns = W('answering'), tCode = W('writing code'), tRep = W('repeatedly'), tBit = W('next bit');
    let ks = '';
    return t => {
      // Nia is already standing in the room (a static pose sliding across the floor read as floating)
      nia.set({ x: NX, y: NFOOT }); nia.pose(t, [[0, 'nia_phone']]); nShadow.set(NX, NFOOT - K.ground(NH));
      const pb = K.pop(t, tChat - 0.1, 0.45);
      bub.set({ x: NX + 10, y: NFOOT - NH - 20, s: pb.s, o: pb.o });
      // the monitor settles onto the desk
      const km = P(t, tLLM - 0.15, 0.5, E.outC);
      mach.set({ x: MX, y: desk.surf, s: lerp(0.96, 1, km), o: km > 0 ? Math.min(1, km * 2) : 0 });
      mShadow.set(MX, desk.surf + 2, km);
      // text pours in (one sweep), then is gone
      const kp = P(t, tHuge - 0.1, 1.8, E.io);
      snips.forEach((d, i) => { const y = lerp(-60 - i * 37, TOPY + 340 - i * 37, kp); d.style.transform = `translate(-50%, ${y.toFixed(1)}px)`; d.style.visibility = kp > 0 && kp < 1 ? 'visible' : 'hidden'; });
      // screen
      const kL = P(t, tAbbr - 0.05, 0.35), kLo = P(t, tGiven - 0.25, 0.35, E.inQ);
      llm.style.transform = `translateY(${(-50 + (1 - kL) * 40 - kLo * 140).toFixed(1)}%)`; llm.style.opacity = kL > 0 && kLo < 1 ? 1 : 0;
      const kS = P(t, tGiven - 0.1, 0.4);
      lines.style.opacity = kS.toFixed(3); lines.style.transform = `translateY(${((1 - kS) * 16).toFixed(1)}px)`;
      const f1 = t >= tNext - 0.05, f2 = t >= tBit, show1 = t >= tPred;
      const key = [f1, f2, show1].join('|');
      if (key !== ks) {
        ks = key;
        b1.style.color = f1 ? C.coral : 'transparent'; b1.style.outline = !f1 && show1 ? `3px dashed ${C.grey}` : 'none';
        b2.style.color = f2 ? C.coral : 'transparent'; b2.style.outline = f2 ? 'none' : `3px dashed ${C.grey}`;
      }
      l3.style.opacity = P(t, tRep, 0.3).toFixed(3);
      // chips slide out from behind the monitor, one at a time
      const mLeft = MX - mach.w / 2;
      const sTop = desk.surf - MH + mach.screenRect.y + MH;
      chipQ.set({ x: lerp(mLeft + 260, mLeft - 40, P(t, tAns - 0.1, 0.6)), y: sTop + 13, o: t > tAns - 0.1 ? 1 : 0 });
      chipC.set({ x: lerp(mLeft + 220, mLeft - 40, P(t, tCode - 0.1, 0.6)), y: sTop + 13 + 88, o: t > tCode - 0.1 ? 1 : 0 });
    };
  }
};
