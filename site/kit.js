/* Diagram kit shared by the scenes. Everything is positioned in stage px and set as a pure function of t. */
(function () {
  'use strict';
  const { h, Actor, P, E, clamp, lerp, box } = ENG;
  const NS = 'http://www.w3.org/2000/svg';
  const C = { paper: '#F4F0E8', paper2: '#EAE4D8', ink: '#1D2033', ink2: '#3A3E57', coral: '#EE6A45', teal: '#1E9C8C', sun: '#F3B43F', plum: '#6B5BD6', mist: '#DCE6EE', grey: '#8A8C99', line: '#CFC7B8' };
  const K = { C };
  const src = n => (window.IMGSRC || {})[n] || `assets/img/${n}.webp`;
  window.SCENES = window.SCENES || {};

  // ---------- text measurement (fonts are loaded before scenes build)
  const cv = document.createElement('canvas').getContext('2d');
  K.measure = (text, size, weight = 800, fam = 'Jakarta') => { cv.font = `${weight} ${size}px ${fam}`; return cv.measureText(text).width; };
  const MONO_ADV = 0.6; // JetBrains Mono advance width per em

  // ---------- background plate and camera
  K.plate = (root, name, over = 1) => { const im = h('img', { class: 'plate', src: src(name), alt: '' }, root); if (over > 1) Object.assign(im.style, { width: (1920 * over) + 'px', height: (1080 * over) + 'px', left: (-(over - 1) * 960) + 'px', top: (-(over - 1) * 540) + 'px' }); return im; };
  K.world = (root) => {
    const el = h('div', { class: 'layer' }, root); el.style.transformOrigin = '0 0'; el.style.overflow = 'visible';
    let last = '';
    return { el, set(s = 1, fx = 960, fy = 540, dx = 0, dy = 0) {
      const tr = `translate(${(fx * (1 - s) + dx).toFixed(2)}px,${(fy * (1 - s) + dy).toFixed(2)}px) scale(${s.toFixed(4)})`;
      if (tr !== last) { el.style.transform = tr; last = tr; }
    } };
  };

  // ---------- token pill (monospace, so width is exact). Leading space shown as a dim middle dot when showSpace.
  K.tokW = (text, size) => text.length * size * MONO_ADV + size * 0.56 + 6;
  K.tok = (parent, text, opt = {}) => {
    const size = opt.size || 56;
    const el = h('div', { class: 'tok' }, parent);
    el.style.fontSize = size + 'px'; el.style.padding = `${size * 0.2}px ${size * 0.28}px`;
    const lead = text.startsWith(' ');
    el.innerHTML = (lead ? '<span class="sp"> </span>' : '') + esc(lead ? text.slice(1) : text);
    el.style.width = K.tokW(text, size) + 'px'; el.style.textAlign = 'left';
    const a = new Actor(el, 0.5, 0.5);
    a.w = K.tokW(text, size); a.text = text; a.size = size; a.sp = el.querySelector('.sp');
    let st = '';
    a.style = (fill, stroke, color) => { const k = fill + stroke + color; if (k === st) return; st = k; el.style.background = fill; el.style.borderColor = stroke; el.style.color = color; };
    a.showSpace = k => { if (a.sp) a.sp.textContent = k > 0.5 ? '·' : ' '; };
    return a;
  };
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  // lay out widths in a row: returns centre x of each item
  K.row = (widths, x0, gap) => { let x = x0; return widths.map(w => { const c = x + w / 2; x += w + gap; return c; }); };

  // ---------- word pill (proportional font)
  K.wordPill = (parent, text, opt = {}) => {
    const size = opt.size || 54;
    const el = h('div', { class: 'tok' }, parent);
    Object.assign(el.style, { fontFamily: 'var(--sans)', fontWeight: 800, fontSize: size + 'px', padding: `${size * 0.22}px 0`, textAlign: 'center' });
    el.textContent = text.replace(/'/g, '’');
    const a = new Actor(el, 0.5, 0.5);
    a.w = Math.ceil(K.measure(text.replace(/'/g, '’'), size, 800) + size * 0.6 + 6); a.hgt = size * 1.44 + 6;
    el.style.width = a.w + 'px';   // pin the box to the measured width so row layout is exact
    let st = '';
    a.style = (fill, stroke, color) => { const k = fill + stroke + color; if (k === st) return; st = k; el.style.background = fill; el.style.borderColor = stroke; el.style.color = color; };
    return a;
  };

  // ---------- plain label / multi-line text
  K.label = (parent, html, opt = {}) => {
    const el = h('div', { class: opt.cls || 'label', html }, parent);
    el.style.fontSize = (opt.size || 48) + 'px'; if (opt.color) el.style.color = opt.color; if (opt.weight) el.style.fontWeight = opt.weight;
    if (opt.width) { el.style.width = opt.width + 'px'; el.style.whiteSpace = 'normal'; }
    if (opt.align) el.style.textAlign = opt.align;
    if (opt.lh) el.style.lineHeight = opt.lh;
    return new Actor(el, opt.ax == null ? 0 : opt.ax, opt.ay == null ? 0.5 : opt.ay);
  };
  // left-to-right reveal via clip-path (for labels, lines of text)
  K.reveal = (actor, k) => { const v = `inset(-20% ${((1 - clamp(k)) * 100).toFixed(2)}% -20% -2%)`; if (actor._clip !== v) { actor.el.style.clipPath = v; actor._clip = v; } };

  // ---------- chip with icon
  K.chip = (parent, icon, text, opt = {}) => {
    const el = h('div', { class: 'chip', html: ICON(icon) + `<span>${text}</span>` }, parent);
    if (opt.size) el.style.fontSize = opt.size + 'px';
    if (opt.color) el.querySelector('.ico').style.color = opt.color;
    if (opt.bg) el.style.background = opt.bg;
    return new Actor(el, opt.ax == null ? 0.5 : opt.ax, 0.5);
  };
  // round icon badge
  K.badge = (parent, icon, opt = {}) => {
    const d = opt.d || 120;
    const el = h('div', { class: 'card', html: ICON(icon) }, parent);
    Object.assign(el.style, { width: d + 'px', height: d + 'px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: opt.bg || '#fff', boxShadow: 'none' });
    const ic = el.querySelector('.ico'); ic.style.width = ic.style.height = (d * 0.5) + 'px'; ic.style.color = opt.color || C.ink;
    return new Actor(el, 0.5, 0.5);
  };

  // ---------- SVG overlay and lines
  K.svg = (parent, z) => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('width', 1920); s.setAttribute('height', 1080); s.setAttribute('viewBox', '0 0 1920 1080');
    Object.assign(s.style, { position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' });
    if (z != null) s.style.zIndex = z;
    parent.appendChild(s); return s;
  };
  // a path that draws on: set(d, k drawn 0..1, width, opacity)
  K.path = (svg, opt = {}) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('fill', opt.fill || 'none'); p.setAttribute('stroke', opt.color || C.ink);
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    if (opt.dash) p.setAttribute('stroke-dasharray', opt.dash);
    svg.appendChild(p);
    let d0 = '', len = 0, last = '';
    return { el: p, set(d, k = 1, w = 6, o = 1, color) {
      if (d !== d0) { p.setAttribute('d', d); d0 = d; len = p.getTotalLength(); last = ''; }   // geometry changed: re-apply the dash pattern
      const key = [k.toFixed(4), w.toFixed(2), o.toFixed(3), color || ''].join('|');
      if (key === last) return; last = key;
      p.setAttribute('stroke-width', w); p.style.opacity = k <= 0.001 ? 0 : o;
      if (color) p.setAttribute('stroke', color);
      if (!opt.dash) { p.style.strokeDasharray = `${len} ${len}`; p.style.strokeDashoffset = String(len * (1 - clamp(k))); }
    } };
  };
  K.arcD = (x1, y1, x2, y2, lift) => `M${x1},${y1} Q${(x1 + x2) / 2},${Math.min(y1, y2) - lift} ${x2},${y2}`;

  // ---------- the machine (cut-out) with its measured screen as an overlay region
  // deskH/deskW: a code-drawn desk under the monitor; the actor's anchor is the desk top (monitor foot)
  K.machine = (parent, hgt, deskH = 0, deskW = 0) => {
    const a = window.ASSETS.machine, sc = a.screen;
    const w = hgt * a.w / a.h;
    const el = h('div', {}, parent); Object.assign(el.style, { width: w + 'px', height: hgt + 'px' });
    if (deskH) {
      const dk = h('div', {}, el); Object.assign(dk.style, { position: 'absolute', left: ((w - deskW) / 2) + 'px', top: hgt + 'px', width: deskW + 'px', height: deskH + 'px' });
      dk.innerHTML = `<div style="position:absolute;left:0;right:0;top:0;height:20px;border-radius:6px;background:${C.ink}"></div><div style="position:absolute;left:28px;right:28px;top:20px;bottom:0;background:${C.ink2};border-radius:0 0 6px 6px"></div><div style="position:absolute;left:50px;right:50px;top:${deskH * 0.42}px;height:4px;border-radius:2px;background:${C.ink};opacity:.5"></div>`;
    }
    h('img', { class: 'sprite', src: src('machine'), alt: '', style: { left: 0, top: 0, width: w + 'px', height: hgt + 'px' } }, el);
    // inset a little from the measured edge so overlays never touch the rounded bezel
    const ins = 0.07, insY = 0.1;
    // a lit screen fill over the measured panel, so it never reads as a hole in the wall behind
    const fill = h('div', {}, el);
    Object.assign(fill.style, { position: 'absolute', left: (sc.x * w) + 'px', top: (sc.y * hgt) + 'px', width: (sc.w * w) + 'px', height: (sc.h * hgt) + 'px', background: '#FBF9F4', boxShadow: 'inset 0 0 0 2px #E3DDD2' });
    const scr = h('div', { class: 'screen' }, el);
    const sx = (sc.x + sc.w * ins) * w, sy = (sc.y + sc.h * insY) * hgt, sw = sc.w * (1 - 2 * ins) * w, sh = sc.h * (1 - 2 * insY) * hgt;
    Object.assign(scr.style, { left: sx + 'px', top: sy + 'px', width: sw + 'px', height: sh + 'px' });
    const act = new Actor(el, 0.5, 1);
    act.w = w; act.h = hgt; act.screen = scr; act.sw = sw; act.sh = sh;
    act.slot = { x: (a.slot.x - 0.5) * w, y: -hgt + a.slot.y * hgt };    // relative to the foot anchor
    act.screenRect = { x: sx - w / 2, y: sy - hgt, w: sw, h: sh };       // relative to the foot anchor
    return act;
  };

  // ---------- character with several poses sharing one foot anchor (no hopping between poses)
  // foot span (px) of a pose at a given height, for sizing its contact shadow
  K.footW = (pose, hgt) => { const a = window.ASSETS[pose]; return hgt * a.w / a.h * (a.fw || 0.5); };
  // 3/4 stance: the back sole is ~3% of her height above the front toe; the ground contact sits between them
  K.ground = hgt => hgt * 0.016;
  K.character = (parent, poses, hgt) => {
    const el = h('div', {}, parent); Object.assign(el.style, { width: '0px', height: '0px' });
    const imgs = {};
    poses.forEach(p => {
      const a = window.ASSETS[p], w = hgt * a.w / a.h, fx = a.fx == null ? 0.5 : a.fx;
      imgs[p] = h('img', { class: 'sprite', src: src(p), alt: '', style: { left: (-fx * w) + 'px', top: (-hgt) + 'px', width: w + 'px', height: hgt + 'px' } }, el);
    });
    const act = new Actor(el, 0, 0);
    // schedule: [[t0, pose], [t1, pose], ...]; quick crossfade at each switch
    act.pose = (t, schedule, xf = 0.22) => {
      let cur = schedule[0][1], prev = null, k = 1;
      for (let i = 1; i < schedule.length; i++) if (t >= schedule[i][0]) { prev = schedule[i - 1][1]; cur = schedule[i][1]; k = clamp((t - schedule[i][0]) / xf); }
      for (const p in imgs) {
        const o = p === cur ? 1 : (p === prev ? 1 - k : 0);
        const v = o.toFixed(3); if (imgs[p]._o !== v) { imgs[p].style.opacity = v; imgs[p].style.visibility = o > 0.001 ? 'visible' : 'hidden'; imgs[p]._o = v; }
      }
    };
    return act;
  };

  // ---------- parameter dial
  K.dial = (parent, d) => {
    const el = h('div', {}, parent);
    el.innerHTML = `<svg viewBox="0 0 100 100" width="${d}" height="${d}"><circle cx="50" cy="50" r="44" fill="#fff" stroke="${C.ink}" stroke-width="6"/><g class="nd"><line x1="50" y1="50" x2="50" y2="14" stroke="${C.coral}" stroke-width="9" stroke-linecap="round"/></g><circle cx="50" cy="50" r="7" fill="${C.ink}"/></svg>`;
    const nd = el.querySelector('.nd');
    const a = new Actor(el, 0.5, 0.5);
    let lr = null;
    a.turn = deg => { if (deg !== lr) { nd.setAttribute('transform', `rotate(${deg.toFixed(2)} 50 50)`); lr = deg; } };
    return a;
  };

  // ---------- grounding: soft two-layer contact shadow (tone matched to the plate's own shadows)
  K.TONES = { room: '110,80,55', library: '110,80,55', studio: '100,95,90', paper: '60,58,70' };
  K.shadow = (parent, w, tone = 'room', k = 1, dir = -1) => {   // dir: -1 = light from the right (shadow falls left), +1 = light from the left
    const mk = (ww, hh, a, blur) => { const d = h('div', {}, parent); Object.assign(d.style, { position: 'absolute', width: ww + 'px', height: hh + 'px', borderRadius: '50%', background: `rgba(${K.TONES[tone]},${(a * k).toFixed(3)})`, filter: `blur(${blur}px)` }); return new Actor(d, 0.5, 0.5); };
    const soft = mk(w * 1.9, Math.max(16, w * 0.22), 0.22, 9), core = mk(w * 1.0, Math.max(10, w * 0.13), 0.46, 2.5);
    // centred on the sole line so the feet overlap the shadow's upper half
    return { set(x, y, o = 1) { soft.set({ x: x + 10 * dir, y: y - 1, o }); core.set({ x: x + 4 * dir, y: y - 1, o }); } };
  };
  // ---------- foreground desk, cropped by the bottom of the frame (so a readable monitor is justified by depth)
  // [top, front edge, front legs/apron, back legs/side (in shade, darker)]
  K.DESK = { room: ['#EAD6BC', '#C9A67F', '#B98E64', '#96714D'], library: ['#E6CFB0', '#C29E77', '#B08660', '#8E6A47'], studio: ['#E4DED4', '#C2BAAD', '#ADA497', '#8E867A'] };
  // a table seen from the plate's camera: the top plane recedes toward the vanishing point (vpX, horizon),
  // so the side nearer the centre of view shows a narrow side face; front edge, apron with lip shadow, legs off the bottom of frame
  K.desk = (parent, x0, x1, top, tone = 'room', vpX = 960, horizon = 550, D = 46, floorY = 1200) => {
    // perspective: r = (back - horizon) / (front - horizon) for the top plane; the same ratio scales the back legs' floor contact and x
    const [tp, ed, lg, sd] = K.DESK[tone], f = D / Math.max(1, top + D - horizon);
    const bx0 = x0 + (vpX - x0) * f, bx1 = x1 + (vpX - x1) * f, fy = top + D;
    const svgNS = 'http://www.w3.org/2000/svg';
    const el = document.createElementNS(svgNS, 'svg');
    el.setAttribute('width', 1920); el.setAttribute('height', 1080); el.setAttribute('viewBox', '0 0 1920 1080');
    Object.assign(el.style, { position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' });
    const side = vpX > x1 ? 'right' : vpX < x0 ? 'left' : null;
    const P_ = (pts, fill, op = 1) => `<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="${fill}" opacity="${op}"/>`;
    let g = '';
    // legs (front pair) and the far leg on the visible side
    const legW = 30, legY = fy + 14;
    // far legs end higher (further away); front legs meet the floor at floorY, each with a contact shadow
    const farY = horizon + (floorY - horizon) * (1 - f);
    // both back legs: set in toward the vanishing point, shorter, in the shade tone (drawn first, so they sit behind)
    const bw = legW * 0.8, showBR = Math.abs((bx1 - 14) - (x1 - 18)) > 26;
    g += P_([[bx0 + 14, top + 8], [bx0 + 14 + bw, top + 8], [bx0 + 14 + bw, farY], [bx0 + 14, farY]], sd);
    if (showBR) g += P_([[bx1 - 14 - bw, top + 8], [bx1 - 14, top + 8], [bx1 - 14, farY], [bx1 - 14 - bw, farY]], sd);   // skip a back leg that would only show as a sliver
    if (floorY < 1080) [bx0 + 14 + bw / 2, ...(showBR ? [bx1 - 14 - bw / 2] : [])].forEach(lx => { g += `<ellipse cx="${lx - 5}" cy="${farY - 2}" rx="${bw * 1.3}" ry="5" fill="rgba(${K.TONES[tone]},.25)"/>`; });
    if (floorY < 1080) [x0 + 18 + legW / 2, x1 - 18 - legW / 2].forEach(lx => { g += `<ellipse cx="${lx - 6}" cy="${floorY - 2}" rx="${legW * 1.4}" ry="7" fill="rgba(${K.TONES[tone]},.3)"/>` + P_([[lx - legW / 2, floorY], [lx + legW / 2, floorY], [lx + legW / 2 - 70, floorY - 16], [lx - legW / 2 - 70, floorY - 16]], `rgba(${K.TONES[tone]},.16)`); });
    g += P_([[x0 + 18, legY], [x0 + 18 + legW, legY], [x0 + 18 + legW, floorY], [x0 + 18, floorY]], lg);
    g += P_([[x1 - 18 - legW, legY], [x1 - 18, legY], [x1 - 18, floorY], [x1 - 18 - legW, floorY]], lg);
    // apron under the top, with the lip's shadow
    g += P_([[x0 + 18, legY], [x1 - 18, legY], [x1 - 18, legY + 34], [x0 + 18, legY + 34]], lg);
    g += P_([[x0 + 18, legY], [x1 - 18, legY], [x1 - 18, legY + 7], [x0 + 18, legY + 7]], '#000', 0.12);
    // top plane, side face of the slab, front edge
    g += P_([[bx0, top], [bx1, top], [x1, fy], [x0, fy]], tp);
    if (side === 'left') g += P_([[bx0, top], [x0, fy], [x0, fy + 14], [bx0, top + 14]], sd);
    if (side === 'right') g += P_([[bx1, top], [x1, fy], [x1, fy + 14], [bx1, top + 14]], sd);
    g += P_([[x0, fy], [x1, fy], [x1, fy + 14], [x0, fy + 14]], ed);
    el.innerHTML = g;
    parent.appendChild(el);
    const act = new Actor(el, 0, 0); act.top = top; act.surf = top + Math.max(D * 0.62, 4);
    return act;
  };
  // plate scenes: a faint multiply tint of the wall colour over everything ties cut-outs to the plate's light
  K.tint = (root, color, a = 0.08) => { const d = h('div', {}, root); Object.assign(d.style, { position: 'absolute', inset: 0, background: color, mixBlendMode: 'multiply', opacity: a, pointerEvents: 'none', zIndex: 30 }); return d; };

  // ---------- document cards (code-drawn, no real text): book page, web page, article, code
  K.doc = (parent, type, w = 210, hh = 270, ax = 0.5, ay = 0.5) => {
    const bars = (spec) => spec.map(([wd, col, ht, ml, mt]) => `<div style="height:${ht || 8}px;width:${wd}%;background:${col};border-radius:4px;margin:${mt || 9}px 0 0 ${ml || 0}px"></div>`).join('');
    const ink = C.ink2, gr = '#C9C3B6';
    let html = '', bg = '#fff';
    if (type === 'book') {
      bg = '#FBF6EC';
      html = `<div style="position:absolute;left:0;top:0;bottom:0;width:10px;background:linear-gradient(90deg,rgba(0,0,0,.08),rgba(0,0,0,0))"></div><div style="padding:30px 26px">${bars([[40, ink, 10, 0, 0], [100, gr], [96, gr], [100, gr], [88, gr], [100, gr], [94, gr], [100, gr], [70, gr], [100, gr], [92, gr], [60, gr]])}<div style="position:absolute;bottom:16px;left:50%;width:14px;height:6px;margin-left:-7px;border-radius:3px;background:${gr}"></div></div>`;
    } else if (type === 'web') {
      html = `<div style="height:30px;background:${C.mist};border-radius:16px 16px 0 0;display:flex;align-items:center;gap:6px;padding:0 12px">${[C.coral, C.sun, C.teal].map(c => `<span style="width:9px;height:9px;border-radius:50%;background:${c}"></span>`).join('')}<span style="flex:1;height:10px;border-radius:5px;background:#fff;margin-left:8px"></span></div>` +
        `<div style="padding:16px 20px">${bars([[70, ink, 12, 0, 0]])}<div style="height:70px;margin-top:12px;border-radius:8px;background:${C.mist}"></div>${bars([[100, gr], [90, gr], [96, gr], [60, gr]])}</div>`;
    } else if (type === 'article') {
      html = `<div style="padding:24px 20px">${bars([[90, ink, 14, 0, 0], [60, ink, 14, 0, 8]])}<div style="display:flex;gap:14px;margin-top:10px"><div style="flex:1">${bars([[100, gr], [100, gr], [90, gr], [100, gr], [80, gr], [100, gr], [70, gr]])}</div><div style="flex:1">${bars([[100, gr], [95, gr], [100, gr], [85, gr], [100, gr], [100, gr], [50, gr]])}</div></div></div>`;
    } else {   // code
      bg = C.ink;
      const ln = [[45, C.coral, 0], [60, '#8FA3C7', 18], [40, C.teal, 36], [55, '#8FA3C7', 36], [30, C.sun, 18], [50, C.teal, 18], [35, '#8FA3C7', 36], [25, C.coral, 0], [55, '#8FA3C7', 0]];
      html = `<div style="padding:26px 22px">${ln.map(([wd, col, ml], i) => `<div style="height:8px;width:${wd}%;background:${col};opacity:.9;border-radius:4px;margin:${i ? 12 : 0}px 0 0 ${ml}px"></div>`).join('')}</div>`;
    }
    const el = h('div', { html }, parent);
    Object.assign(el.style, { position: 'absolute', width: w + 'px', height: hh + 'px', background: bg, borderRadius: '16px', overflow: 'hidden', border: `2px solid ${type === 'code' ? C.ink : '#E3DDD2'}` });
    return new Actor(el, ax, ay);
  };

  // arrival helpers: progress values only; scenes decide the movement
  K.k = (t, t0, d = 0.5, e = E.outC) => P(t, t0, d, e);
  K.pop = (t, t0, d = 0.45) => ({ s: lerp(0.9, 1, P(t, t0, d, E.outC)), o: P(t, t0, d * 0.5, E.lin) });   // calm settle, no overshoot

  window.K = K;
})();
