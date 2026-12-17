/* Engine: time-driven animation helpers. Every scene is a pure function of narration time t. */
(function () {
  'use strict';
  const SW = 1920, SH = 1080;

  // ---------- maths & easing
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    lin: k => k,
    inQ: k => k * k,
    outQ: k => 1 - (1 - k) * (1 - k),
    inC: k => k * k * k,
    outC: k => 1 - Math.pow(1 - k, 3),
    io: k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    outBack: k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
    outBackS: k => { const c1 = 2.6, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
    outElastic: k => (k === 0 || k === 1) ? k : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (2 * Math.PI) / 3) + 1,
    outExpo: k => (k === 1 ? 1 : 1 - Math.pow(2, -10 * k)),
  };
  // progress of t through [t0, t0+d], eased
  const P = (t, t0, d = 0.5, ease = E.outC) => ease(clamp((t - t0) / d));
  // in/out envelope: rises at tin over din, falls at tout over dout
  const env = (t, tin, tout = 1e9, din = 0.45, dout = 0.4) => Math.min(P(t, tin, din, E.outC), 1 - P(t, tout, dout, E.inQ));
  // keyframes: [[time, value], ...]; values numbers
  function kf(t, frames, ease = E.io) {
    if (t <= frames[0][0]) return frames[0][1];
    for (let i = 1; i < frames.length; i++) {
      const [t1, v1] = frames[i];
      if (t <= t1) {
        const [t0, v0] = frames[i - 1];
        const e = frames[i][2] || ease;
        return lerp(v0, v1, e(clamp((t - t0) / Math.max(1e-6, t1 - t0))));
      }
    }
    return frames[frames.length - 1][1];
  }
  // damped spring-like wobble that starts at t0 (for "reactions")
  const wobble = (t, t0, amp = 1, freq = 3.2, decay = 4) => {
    const d = t - t0; if (d < 0) return 0;
    return amp * Math.exp(-decay * d) * Math.sin(d * freq * 2 * Math.PI);
  };
  // deterministic pseudo-random
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------- DOM
  function h(tag, props, parent) {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (k === 'style') Object.assign(e.style, v);
      else if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    if (parent) parent.appendChild(e);
    return e;
  }

  // Actor: absolutely positioned element with an anchor point; set() is idempotent.
  class Actor {
    constructor(el, ax = 0.5, ay = 0.5) {
      this.el = el; this.ax = ax; this.ay = ay; this._t = ''; this._o = ''; this._f = '';
      el.style.position = 'absolute'; el.style.left = '0'; el.style.top = '0';
      el.style.transformOrigin = `${ax * 100}% ${ay * 100}%`;
      // no will-change: forcing a layer per element made Firefox draw hairline seams on scaled rounded boxes
    }
    set(p) {
      const s = p.s == null ? 1 : p.s;
      const sx = (p.sx == null ? 1 : p.sx) * s, sy = (p.sy == null ? 1 : p.sy) * s;
      const tr = `translate(${(p.x || 0).toFixed(2)}px,${(p.y || 0).toFixed(2)}px) translate(${-this.ax * 100}%,${-this.ay * 100}%)` +
        (p.r ? ` rotate(${p.r.toFixed(3)}deg)` : '') + (p.skx ? ` skewX(${p.skx.toFixed(3)}deg)` : '') +
        ` scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
      if (tr !== this._t) { this.el.style.transform = tr; this._t = tr; }
      const o = p.o == null ? 1 : clamp(p.o);
      const os = o.toFixed(3);
      if (os !== this._o) { this.el.style.opacity = os; this.el.style.visibility = o <= 0.002 ? 'hidden' : 'visible'; this._o = os; }
      const f = p.f || '';
      if (f !== this._f) { this.el.style.filter = f; this._f = f; }
      return this;
    }
  }

  // image sprite from generated assets, height (or width) in stage px
  function sprite(name, parent, opt = {}) {
    const a = (window.ASSETS || {})[name] || { w: 100, h: 100 };
    let hgt = opt.h, wid = opt.w;
    if (hgt && !wid) wid = hgt * a.w / a.h; else if (wid && !hgt) hgt = wid * a.h / a.w; else if (!wid) { wid = a.w; hgt = a.h; }
    const el = h('img', { src: (window.IMGSRC || {})[name] || `assets/img/${name}.webp`, alt: '', draggable: 'false', class: 'sprite' + (opt.cls ? ' ' + opt.cls : '') }, parent);
    el.style.width = wid + 'px'; el.style.height = hgt + 'px';
    const act = new Actor(el, opt.ax == null ? (a.fx == null ? 0.5 : a.fx) : opt.ax, opt.ay == null ? 1 : opt.ay);
    act.w = wid; act.h = hgt;
    return act;
  }
  // generic box actor
  function box(parent, opt = {}) {
    const el = h(opt.tag || 'div', { class: opt.cls || '', html: opt.html || '' }, parent);
    if (opt.style) Object.assign(el.style, opt.style);
    if (opt.w != null) el.style.width = opt.w + 'px';
    if (opt.h != null) el.style.height = opt.h + 'px';
    const a = new Actor(el, opt.ax == null ? 0.5 : opt.ax, opt.ay == null ? 0.5 : opt.ay);
    return a;
  }

  // ---------- narration word cues
  const norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9']/g, '');
  function makeW(nar) {
    const words = nar.words; const toks = words.map(w => norm(w.w));
    function find(phrase, n = 1) {
      const p = phrase.split(/\s+/).map(norm).filter(Boolean);
      let c = 0;
      for (let i = 0; i <= toks.length - p.length; i++) {
        let ok = true;
        for (let j = 0; j < p.length; j++) if (toks[i + j] !== p[j]) { ok = false; break; }
        if (ok && ++c === n) return [i, p.length];
      }
      console.warn('[cue not found]', phrase, n); return null;
    }
    const W = (phrase, n = 1) => { const r = find(phrase, n); return r ? words[r[0]].s : 0; };
    W.e = (phrase, n = 1) => { const r = find(phrase, n); return r ? words[r[0] + r[1] - 1].e : 0; };
    W.list = (phrase, n = 1) => { const r = find(phrase, n); if (!r) return []; return words.slice(r[0], r[0] + r[1]).map(w => w.s); };
    W.dur = nar.dur; W.words = words;
    return W;
  }

  // ---------- kinetic type: words rise out of masks, each at its own time
  // text: lines separated by '|'. Wrap a word in *asterisks* to mark it (class .hl)
  function ktext(parent, text, opt = {}) {
    const el = h('div', { class: 'ktext ' + (opt.cls || '') }, parent);
    Object.assign(el.style, { fontSize: (opt.size || 72) + 'px', color: opt.color || '#fff', width: opt.width ? opt.width + 'px' : 'auto', textAlign: opt.align || 'left' });
    if (opt.font) el.style.fontFamily = opt.font;
    const spans = []; let inHl = false;
    text = text.replace(/'/g, '’');
    text.split('|').forEach(line => {
      const ln = h('div', { class: 'kline' }, el);
      line.trim().split(/\s+/).forEach((w, i, arr) => {
        const m = h('span', { class: 'kmask' }, ln);
        // *highlight* may span several words; trailing punctuation stays un-highlighted
        let core = w, open = inHl;
        if (core.startsWith('*')) { open = true; core = core.slice(1); }
        const mm = core.match(/^(.*?)(\*?)([.,:;?!…]*)$/);
        const inner = h('span', { class: 'kword' }, m);
        if (open) { h('span', { class: 'hl', text: mm[1] }, inner); if (mm[3]) inner.appendChild(document.createTextNode(mm[3])); }
        else inner.textContent = mm[1] + mm[3];
        inHl = open && !mm[2];
        spans.push(inner);
        if (i < arr.length - 1) ln.appendChild(document.createTextNode(' '));
      });
    });
    const act = new Actor(el, opt.ax == null ? 0 : opt.ax, opt.ay == null ? 0 : opt.ay);
    act.spans = spans; act.times = spans.map(() => 0);
    // times: array (per word) or [start, end] to spread
    act.at = function (times) {
      if (typeof times === 'number') times = spans.map((_, i) => times + i * 0.06);
      else if (times.length === 2 && spans.length !== 2) { const [a, b] = times; times = spans.map((_, i) => lerp(a, b, spans.length > 1 ? i / (spans.length - 1) : 0)); }
      while (times.length < spans.length) times.push(times[times.length - 1] + 0.12);
      this.times = times; return this;
    };
    act.render = function (t, p = {}) {
      const tout = p.out == null ? 1e9 : p.out;
      spans.forEach((s, i) => {
        const k = P(t, this.times[i] - 0.05, 0.42, E.outC);
        const ko = P(t, tout + i * 0.025, 0.35, E.inC);
        const y = (1 - k) * 60 - ko * 135;
        const tr = `translateY(${y.toFixed(1)}%)`;
        if (s._tr !== tr) { s.style.transform = tr; s._tr = tr; }
        const vis = (k <= 0.001 || ko >= 0.999) ? 'hidden' : 'visible';
        if (s._vis !== vis) { s.style.visibility = vis; s._vis = vis; }
      });
      const fo = 1 - P(t, tout + 0.15, 0.3, E.lin);
      this.set(Object.assign({ x: p.x || 0, y: p.y || 0 }, p, { o: (p.o == null ? 1 : p.o) * fo }));
    };
    return act;
  }

  // SVG line that draws on (for underlines, arrows, paths)
  function drawPath(parent, d, opt = {}) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', SW); svg.setAttribute('height', SH); svg.setAttribute('viewBox', `0 0 ${SW} ${SH}`);
    svg.style.position = 'absolute'; svg.style.left = '0'; svg.style.top = '0'; svg.style.overflow = 'visible'; svg.style.pointerEvents = 'none';
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', opt.color || '#EE6A45');
    p.setAttribute('stroke-width', opt.width || 8); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    if (opt.dash) p.setAttribute('stroke-dasharray', opt.dash);
    svg.appendChild(p);
    let head = null;
    if (opt.arrow) { head = document.createElementNS(NS, 'path'); head.setAttribute('fill', opt.color || '#EE6A45'); head.setAttribute('d', 'M0,-14 L26,0 L0,14 Z'); svg.appendChild(head); }
    parent.appendChild(svg);
    const len = p.getTotalLength ? p.getTotalLength() : 1000;
    if (!opt.dash) { p.style.strokeDasharray = `${len} ${len}`; }
    return {
      svg, path: p, len,
      render(k, o = 1) {
        k = clamp(k);
        if (!opt.dash) p.style.strokeDashoffset = String(len * (1 - k));
        else p.style.opacity = k > 0 ? 1 : 0;
        svg.style.opacity = String(o * (k > 0.001 ? 1 : 0));
        if (head) {
          const L = Math.max(0.001, k * len);
          const pt = p.getPointAtLength(L), pt0 = p.getPointAtLength(Math.max(0, L - 2));
          const ang = Math.atan2(pt.y - pt0.y, pt.x - pt0.x) * 180 / Math.PI;
          head.setAttribute('transform', `translate(${pt.x},${pt.y}) rotate(${ang})`);
          head.style.opacity = k > 0.02 ? 1 : 0;
        }
      },
      pointAt(k) { return p.getPointAtLength(clamp(k) * len); }
    };
  }

  // point along a quadratic arc from a to b with lift
  function arc(a, b, k, lift = 200) {
    const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - lift;
    const u = 1 - k;
    return [u * u * a[0] + 2 * u * k * mx + k * k * b[0], u * u * a[1] + 2 * u * k * my + k * k * b[1]];
  }

  window.ENG = { SW, SH, clamp, lerp, E, P, env, kf, wobble, rnd, h, Actor, sprite, box, makeW, ktext, drawPath, arc, norm };
})();
