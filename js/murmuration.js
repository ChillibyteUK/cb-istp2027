/*!
 * cb-istp2027 v1.0.0 (https://github.com/ChillibyteUK/cb-istp2027)
 * Copyright 2026 Chillibyte - DS
 * Licensed under GPL-3.0
 */
(function () {
  'use strict';

  /**
   * Hero murmuration — the ISTP27 brand flock animation, drawn on a <canvas>.
   *
   * The engine below (everything down to the FLOCK/cfg settings) is lifted
   * verbatim from the identity file "ISTP27_ International Summit on the
   * Teaching Profession.html" (the "Murmuration mark maker" engine, Brand
   * version settings). It is DOM-free: build() / animInit() / frameMarks() /
   * drawMarks() only compute and paint. Don't hand-tune it here — re-extract
   * from the identity file if the brand animation changes.
   *
   * Only setup() is ours: it wires the engine to each [data-murmuration] hero
   * (blocks/hero), instead of the identity file's single #murmur element. It
   * starts paused for prefers-reduced-motion, pauses off-screen / in a hidden
   * tab, and provides the Pause/Play button WCAG 2.2.2 asks for.
   *
   * Bundled to js/murmuration.min.js on its own (not theme.min.js) and enqueued
   * by blocks/hero/render.php only when a hero has the murmuration switched on.
   */
  const TAU = Math.PI * 2,
    PI = Math.PI;
  const f = v => +v.toFixed(2);
  const g5 = v => +v.toFixed(5);
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function makeNoise(seed) {
    const h = (a, b) => {
      let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(seed, 1013904223) | 0;
      n = Math.imul(n ^ n >>> 13, 1274126177);
      n ^= n >>> 16;
      return (n >>> 0) / 4294967296;
    };
    const L = (a, b, t) => a + (b - a) * t;
    return (x, y) => {
      const xi = Math.floor(x),
        yi = Math.floor(y),
        xf = x - xi,
        yf = y - yi,
        u = xf * xf * (3 - 2 * xf),
        v = yf * yf * (3 - 2 * yf);
      return L(L(h(xi, yi), h(xi + 1, yi), u), L(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
    };
  }
  const rot = (p, a) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
  };

  /* Ribbon forms: a graceful centre line c(t) with a width profile w(t). The seed nudges the proportions. */
  const FORMS = {
    wave: q => {
      const fr = 0.9 + 0.6 * q[0],
        ph = q[1] * TAU,
        amp = 0.2 + 0.2 * q[2],
        tilt = (q[3] - 0.5) * 0.5,
        sk = 0.75 + 0.6 * q[3];
      return {
        c: t => rot([-0.95 + 1.9 * t, amp * Math.sin(t * TAU * fr + ph) * (0.5 + 0.5 * Math.sin(PI * t))], tilt),
        w: t => 0.05 + 0.32 * Math.pow(Math.sin(PI * Math.pow(t, sk)), 1.1)
      };
    },
    swirl: q => {
      const turns = 1.8 + 1.2 * q[0],
        a0 = q[1] * TAU,
        dir = q[2] < 0.5 ? 1 : -1,
        r0 = 0.06 + 0.1 * q[3];
      return {
        c: t => {
          const a = a0 + dir * t * turns * PI,
            r = r0 + 0.8 * t;
          return [r * Math.cos(a), r * Math.sin(a)];
        },
        w: t => 0.04 + 0.17 * Math.pow(Math.sin(PI * Math.min(1, t * 1.1)), 0.8)
      };
    },
    plume: q => {
      const a0 = -2.9 + 0.5 * q[0],
        span = 2.9 + 0.8 * q[1],
        ry = 0.62 + 0.14 * q[2],
        m = q[3] < 0.5 ? 1 : -1,
        sk = 0.55 + 0.3 * q[2];
      return {
        c: t => {
          const a = a0 + t * span;
          return [m * 0.78 * Math.cos(a), ry * Math.sin(a)];
        },
        w: t => 0.025 + 0.36 * Math.sin(PI * Math.pow(t, sk))
      };
    },
    pour: q => {
      const m = q[3] < 0.5 ? 1 : -1;
      const P = [[-0.6 + 0.2 * (q[0] - 0.5), -0.7], [0.9, -0.5 + 0.3 * (q[1] - 0.5)], [-0.9, 0.35 + 0.3 * (q[2] - 0.5)], [0.7, 0.75]];
      return {
        c: t => {
          const u = 1 - t,
            a = u * u * u,
            b = 3 * u * u * t,
            c = 3 * u * t * t,
            d = t * t * t;
          return [m * (a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0]), a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]];
        },
        w: t => 0.03 + 0.4 * Math.pow(1 - t, 1.5) * Math.min(1, Math.sqrt(t / 0.08))
      };
    },
    arch: q => {
      const sp = PI * (0.92 + 0.12 * q[0]),
        tilt = (q[1] - 0.5) * 0.4,
        wv = 0.75 + 0.35 * q[2];
      return {
        c: t => {
          const a = 1.5 * PI + (t - 0.5) * sp;
          return rot([0.82 * Math.cos(a), 0.82 * Math.sin(a) + 0.42], tilt);
        },
        w: t => 0.05 + 0.1 * wv * Math.pow(Math.sin(PI * t), 0.6)
      };
    },
    crescent: q => {
      const span = 4.1 + 0.5 * q[0],
        d = PI * (0.8 + 0.4 * q[1]);
      return {
        c: t => {
          const a = d + (t - 0.5) * span;
          return [0.78 * Math.cos(a), 0.78 * Math.sin(a)];
        },
        w: t => 0.025 + 0.3 * Math.pow(Math.sin(PI * t), 0.9)
      };
    },
    cshape: q => {
      const span = 5.0 + 0.5 * q[0],
        d = q[1] * TAU;
      return {
        c: t => {
          const a = d + 0.5 * (TAU - span) + t * span;
          return [0.74 * Math.cos(a), 0.74 * Math.sin(a)];
        },
        w: t => 0.05 + 0.06 * Math.pow(Math.sin(PI * t), 0.7)
      };
    },
    halo: q => {
      const d = q[1] * TAU,
        turn = TAU * (1.0 + 0.08 * q[0]);
      return {
        c: t => {
          const a = d + t * turn,
            r = 0.82 - 0.16 * t;
          return [r * Math.cos(a), r * Math.sin(a)];
        },
        w: t => 0.02 + 0.1 * Math.pow(Math.sin(PI * t), 0.8)
      };
    },
    comet: q => {
      const tilt = -0.45 + 0.3 * q[0];
        0.015 + 0.02 * q[1];
      return {
        c: t => rot([-0.85 + 1.7 * t, 0.1 * Math.sin(PI * t)], tilt),
        w: t => 0.03 + 0.4 * Math.pow(1 - t, 1.3) * Math.min(1, Math.sqrt(t / 0.12))
      };
    },
    drop: q => {
      const tilt = (q[0] - 0.5) * 0.7;
      return {
        c: t => rot([0.04 * Math.sin(TAU * t), -0.88 + 1.76 * t], tilt),
        w: t => 0.02 + 0.46 * Math.pow(t, 0.9) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 6)))
      };
    },
    lens: q => {
      const tilt = (q[0] - 0.5) * 0.9,
        bow = 0.08 + 0.12 * q[1];
      return {
        c: t => rot([-0.9 + 1.8 * t, bow * Math.sin(PI * t)], tilt),
        w: t => 0.02 + 0.4 * Math.pow(Math.sin(PI * t), 0.85)
      };
    },
    chevron: q => {
      const k = 0.1 + 0.1 * q[0],
        tilt = (q[1] - 0.5) * 0.3;
      return {
        c: t => {
          const x = -0.88 + 1.76 * t;
          return rot([x, 0.62 - 1.25 * Math.hypot(x / 0.88, k)], tilt);
        },
        w: t => 0.05 + 0.1 * Math.pow(Math.sin(PI * t), 0.7)
      };
    },
    stroke: q => {
      const rise = 0.4 + 0.15 * q[0],
        lp = 0.12 + 0.06 * q[1],
        tilt = (q[2] - 0.5) * 0.3;
      const cap = t => Math.min(1, Math.sqrt(t / 0.07)) * Math.min(1, Math.sqrt((1 - t) / 0.07));
      return {
        c: t => {
          const e = Math.max(0, (t - 0.5) / 0.5);
          return rot([-0.9 + 1.8 * t, 0.12 - rise * Math.pow(e, 1.5) + 0.06 * Math.sin(TAU * t)], tilt);
        },
        w: t => (0.07 + 0.36 * Math.exp(-Math.pow((t - lp) / 0.17, 2)) + 0.16 * Math.exp(-Math.pow((t - 0.9) / 0.14, 2))) * cap(t) + 0.01
      };
    },
    twist: q => {
      const tilt = (q[0] - 0.5) * 0.5 - 0.12,
        asym = 0.45 + 0.3 * q[1],
        bow = 0.04 + 0.05 * q[2];
      return {
        c: t => rot([-0.9 + 1.8 * t, bow * Math.sin(TAU * t)], tilt),
        w: t => {
          const s = Math.abs(2 * t - 1),
            cap = Math.min(1, Math.sqrt((1 - s) / 0.16));
          return (0.07 + 0.4 * Math.pow(s, 0.8) * cap) * (1 + asym * (0.5 - t)) + 0.01;
        }
      };
    },
    book: q => {
      const tilt = (q[0] - 0.5) * 0.3,
        lift = 0.45 + 0.12 * q[1];
      return {
        c: t => {
          const x = -0.9 + 1.8 * t;
          return rot([x, 0.3 - lift * Math.pow(Math.abs(x) / 0.9, 1.25)], tilt);
        },
        w: t => {
          const s = Math.abs(2 * t - 1),
            cap = Math.min(1, Math.sqrt((1 - s) / 0.12));
          return 0.04 + 0.34 * Math.pow(s, 0.55) * cap;
        }
      };
    },
    loop: q => {
      const tilt = (q[0] - 0.5) * 0.8,
        ay = 1.05 + 0.35 * q[1];
      return {
        c: t => {
          const a = t * TAU,
            d = 1 + Math.sin(a) ** 2;
          return rot([0.95 * Math.cos(a) / d, ay * Math.sin(a) * Math.cos(a) / d], tilt);
        },
        w: t => 0.04 + 0.17 * Math.pow(Math.abs(Math.cos(t * TAU)), 0.8)
      };
    }
  };

  /* One mark's size on the page. Letters use their own glyph proportions. */
  function dims(p, thick, gl, sp) {
    const r = dims0(p, thick, gl, sp || 1);
    r.sp = sp || 1;
    return r;
  }
  function dims0(p, thick, gl, sp) {
    const t = p.mark;
    if (t === 'bird') {
      const L = thick * p.stretch * 0.9;
      return {
        len: L,
        wd: L * 1.9 * sp * 1.1
      };
    }
    if (t === 'letter') {
      gl = gl || {
        w: 620,
        h: 700,
        id: ''
      };
      const em = thick * p.stretch * 0.9;
      return {
        len: gl.w / 1000 * em,
        wd: gl.h / 1000 * em,
        em,
        gid: gl.id
      };
    }
    if (t === 'dot') return {
      len: thick,
      wd: thick
    };
    if (t === 'custom') {
      const L = thick * p.stretch;
      return {
        len: L,
        wd: L
      };
    }
    if (t === 'wing') return {
      len: thick * p.stretch,
      wd: thick * 1.7
    };
    if (t === 'vee') {
      const L = thick * p.stretch;
      return {
        len: L,
        wd: L * 0.84
      };
    }
    return {
      len: thick * p.stretch,
      wd: t === 'crescent' ? thick * 1.4 : thick
    };
  }
  function markEl(type, m, curl) {
    if (m.mat) {
      const mm = m.mat,
        t = `matrix(${g5(mm[0])} ${g5(mm[1])} ${g5(mm[2])} ${g5(mm[3])} ${f(m.x)} ${f(m.y)})`;
      const base = markEl(type, {
        ...m,
        x: 0,
        y: 0,
        ang: 0,
        mat: null
      }, curl);
      return base.replace(/<path /g, `<path transform="${t}" `).replace(/transform="translate\(0 0\) rotate\(0\) scale\(/g, `transform="${t} scale(`);
    }
    const cx = m.x,
      cy = m.y,
      ang = m.ang,
      w = m.thick;
    let L = m.len;
    const c = Math.cos(ang),
      s = Math.sin(ang),
      nx = -s,
      ny = c;
    const P = (x, y) => f(x) + ' ' + f(y);
    const at = (a, b) => P(cx + c * a + nx * b, cy + s * a + ny * b);
    const path = d => `<path d="${d}"/>`;
    const place = `translate(${f(cx)} ${f(cy)}) rotate(${f(ang * 180 / PI)})`;
    if (type === 'letter') return `<use xlink:href="#${m.gid}" transform="${place} scale(${g5(m.em / 1000)})"/>`;
    if (type === 'custom') return `<use xlink:href="#bm" transform="${place} scale(${f(L)})"/>`;
    if (type === 'dot') {
      const r = w / 2;
      return path(`M${P(cx - r, cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`);
    }
    if (type === 'dash') {
      const r = w / 2;
      L = Math.max(L, w * 1.05);
      const h = L / 2 - r;
      return path(`M${at(h, r)}A${f(r)} ${f(r)} 0 0 0 ${at(h, -r)}L${at(-h, -r)}A${f(r)} ${f(r)} 0 0 0 ${at(-h, r)}Z`);
    }
    if (type === 'comma') {
      const r = w / 2;
      L = Math.max(L, w * 1.7);
      const hh = L / 2 - r,
        bend = curl * L * 0.3;
      return path(`M${at(-L / 2, bend)}C${at(-L * 0.1, bend * 0.6 + r * 0.5)} ${at(hh - r * 1.2, r)} ${at(hh, r)}A${f(r)} ${f(r)} 0 0 0 ${at(hh, -r)}C${at(hh - r * 1.2, -r)} ${at(-L * 0.1, bend * 0.6 - r * 0.5)} ${at(-L / 2, bend)}Z`);
    }
    if (type === 'wing') {
      L = Math.max(L, w);
      return path(`M${at(L / 2, 0)}L${at(-L / 2, w * 0.85)}L${at(-L * 0.1, 0)}L${at(-L / 2, -w * 0.85)}Z`);
    }
    if (type === 'bird') {
      const sp = m.sp || 1,
        hs = Math.sin(m.x * 12.9898 + m.y * 78.233) * 43758.5453,
        bk = m.bk !== undefined ? m.bk : (hs - Math.floor(hs) - 0.5) * 0.3;
      const hr = 0.95 * sp * (1 + bk),
        hl = 0.95 * sp * (1 - bk),
        tx = -0.2 - 0.07 * sp;
      const A = (x, y) => at(x * L, y * L),
        mx = (tx - 0.14) / 2 + 0.05;
      const body = `M${A(0.5, 0)}C${A(0.42, 0.045)} ${A(0.3, 0.1)} ${A(0.1, 0.105)}C${A(-0.1, 0.11)} ${A(-0.22, 0.07)} ${A(-0.3, 0.06)}L${A(-0.5, 0.05)}L${A(-0.5, -0.05)}L${A(-0.3, -0.06)}C${A(-0.22, -0.07)} ${A(-0.1, -0.11)} ${A(0.1, -0.105)}C${A(0.3, -0.1)} ${A(0.42, -0.045)} ${A(0.5, 0)}Z`;
      const wr = `M${A(0.14, 0.05)}Q${A(0.13, hr * 0.5)} ${A(tx, hr)}Q${A(mx, hr * 0.45)} ${A(-0.14, 0.05)}Z`;
      const wl = `M${A(0.14, -0.05)}Q${A(0.13, -hl * 0.5)} ${A(tx, -hl)}Q${A(mx, -hl * 0.45)} ${A(-0.14, -0.05)}Z`;
      return path(body) + path(wr) + path(wl);
    }
    if (type === 'vee') {
      const sp = L * 0.42,
        tt = Math.min(L * 0.5, w * 1.5),
        bw = curl * L * 0.08;
      return path(`M${at(-L / 2, 0)}Q${at(-L * 0.05, sp * 0.55 + bw)} ${at(L / 2, sp)}L${at(-L / 2 + tt, 0)}L${at(L / 2, -sp)}Q${at(-L * 0.05, -sp * 0.55 - bw)} ${at(-L / 2, 0)}Z`);
    }
    {
      const bend = curl * L * 0.3,
        ww = w * 1.2;
      return path(`M${at(-L / 2, 0)}Q${at(0, 2 * bend + ww)} ${at(L / 2, 0)}Q${at(0, 2 * bend - ww)} ${at(-L / 2, 0)}Z`);
    }
  }
  function spreadOf(p, rng, noise, a, b) {
    if (p.mark !== 'bird') return 1;
    const n = Math.min(1, Math.max(0, (noise(a * 2.1 + 3, b * 2.1 + 8) - 0.25) / 0.5));
    return 1 - (p.flap || 0) * 0.65 * (0.65 * n + 0.35 * rng());
  }
  function blurMask(M, r) {
    const w = M.w,
      h = M.h;
    let a = Float32Array.from(M.data);
    if (r < 1) return a;
    const b = new Float32Array(a.length),
      n = 2 * r + 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let t = 0;
      for (let k = -r; k <= r; k++) t += a[y * w + Math.min(w - 1, Math.max(0, x + k))];
      b[y * w + x] = t / n;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let t = 0;
      for (let k = -r; k <= r; k++) t += b[Math.min(h - 1, Math.max(0, y + k)) * w + x];
      a[y * w + x] = t / n;
    }
    return a;
  }
  function glyphPicker(p, rng) {
    const G = p.mark === 'letter' && p.glyphs && p.glyphs.length ? p.glyphs : null;
    let gi = 0;
    return () => G ? p.letterOrder === 'sequence' ? G[gi++ % G.length] : G[Math.floor(rng() * G.length)] : null;
  }

  /* LINES: marks sit on evenly spaced flow lines. */
  function layout(p, seed, rows) {
    const rng = mulberry32(seed * 9301 + 49297),
      q = [rng(), rng(), rng(), rng()],
      noise = makeNoise(seed + 101),
      phase = rng() * TAU;
    const out = [],
      pick = glyphPicker(p, rng);
    let base0 = 0;
    const add = (x, y, ang, thick, dm, v, an) => {
      if (p.loose > 0) {
        const nx = -Math.sin(ang),
          ny = Math.cos(ang);
        const j1 = (noise(x * 3 + 5, y * 3) - 0.5) * 2,
          j2 = (noise(x * 3, y * 3 + 9) - 0.5) * 2;
        x += nx * j1 * p.loose * thick * 1.4;
        y += ny * j1 * p.loose * thick * 1.4;
        ang += j2 * p.loose * 0.7;
      }
      out.push({
        x,
        y,
        ang,
        thick,
        len: dm.len,
        wd: dm.wd,
        em: dm.em || 0,
        gid: dm.gid,
        sp: dm.sp,
        v,
        an
      });
    };
    const R0 = 0.85,
      avgG = {
        w: 620,
        h: 700,
        id: ''
      };
    if (p.form === 'orb') {
      const ratio = 0.82 + 0.18 * q[0],
        dir = q[1] < 0.5 ? 1 : -1;
      base0 = R0 / rows * p.weight;
      for (let j = 0; j < rows; j++) {
        const r = (j + 0.5) / rows * R0,
          v = r / R0;
        const th0 = base0 * (1 - p.taper * Math.pow(v, 1.5) * 0.6),
          len0 = dims(p, th0, avgG).len;
        const cnt = Math.max(2, Math.floor(TAU * r / (len0 * (1 + p.gap)))),
          ph0 = (q[2] + j * 0.37) * TAU;
        for (let i = 0; i < cnt; i++) {
          const phi = ph0 + dir * i / cnt * TAU;
          const thick = th0 * (1 + p.vary * 0.4 * Math.sin(phi * 3 + j * 0.5 + phase));
          const ang = Math.atan2(dir * Math.cos(phi) * ratio, -dir * Math.sin(phi)) + p.fan * v * 0.9;
          add(r * Math.cos(phi), r * ratio * Math.sin(phi), ang, thick, dims(p, thick, pick(), spreadOf(p, rng, noise, phi * 0.5, j * 0.9)), v, {
            k: 'ring',
            r,
            phi,
            ratio
          });
        }
      }
      const nS = Math.round(p.strays * 10);
      for (let i = 0; i < nS; i++) {
        const phi = rng() * TAU,
          r = R0 * (1.1 + 0.35 * rng()),
          thick = base0 * (0.3 + 0.35 * rng()),
          dm = dims(p, thick, pick());
        out.push({
          x: r * Math.cos(phi),
          y: r * ratio * Math.sin(phi),
          ang: Math.atan2(Math.cos(phi) * ratio, -Math.sin(phi)),
          thick,
          len: dm.len,
          wd: dm.wd,
          em: dm.em || 0,
          gid: dm.gid,
          sp: dm.sp,
          v: 1.3
        });
      }
      return {
        marks: out,
        base0,
        geom: null
      };
    }
    const sh = FORMS[p.form](q),
      K = 480,
      C = [],
      N = [],
      W = [];
    let wmax = 0;
    for (let k = 0; k < K; k++) {
      const t = k / (K - 1),
        c = sh.c(t),
        a = sh.c(Math.min(1, t + 0.002)),
        b = sh.c(Math.max(0, t - 0.002));
      const dx = a[0] - b[0],
        dy = a[1] - b[1],
        L = Math.hypot(dx, dy) || 1;
      C.push(c);
      N.push([-dy / L, dx / L]);
      W.push(sh.w(t) * (p.fw || 1));
      wmax = Math.max(wmax, W[k]);
    }
    base0 = 2 * wmax / rows * p.weight;
    for (let j = 0; j < rows && out.length < 9000; j++) {
      const v = -1 + (2 * j + 1) / rows,
        P = new Array(K),
        cum = new Float64Array(K);
      for (let k = 0; k < K; k++) {
        P[k] = [C[k][0] + N[k][0] * v * W[k], C[k][1] + N[k][1] * v * W[k]];
        if (k > 0) cum[k] = cum[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]);
      }
      const total = cum[K - 1];
      let d = j % 2 * 0.5 * dims(p, base0, avgG).len * (1 + p.gap),
        k = 0;
      while (d < total && out.length < 9000) {
        while (k < K - 2 && cum[k + 1] < d) k++;
        const fr = (d - cum[k]) / (cum[k + 1] - cum[k] || 1),
          w = W[k] + (W[k + 1] - W[k]) * fr;
        let thick = Math.max(2 * w / rows * p.weight, base0 * 0.24);
        thick *= 1 - p.taper * Math.pow(Math.abs(v), 1.5) * 0.6;
        thick *= 1 + p.vary * 0.4 * Math.sin(TAU * (d / total * 1.25 + j * 0.31) + phase);
        const dm = dims(p, thick, pick(), spreadOf(p, rng, noise, d / total * 3, j * 0.8)),
          len = dm.len,
          dc = d + len / 2;
        if (dc > total) break;
        let kk = k;
        while (kk < K - 2 && cum[kk + 1] < dc) kk++;
        const f2 = (dc - cum[kk]) / (cum[kk + 1] - cum[kk] || 1);
        const x = P[kk][0] + (P[kk + 1][0] - P[kk][0]) * f2,
          y = P[kk][1] + (P[kk + 1][1] - P[kk][1]) * f2;
        const ang = Math.atan2(P[kk + 1][1] - P[kk][1], P[kk + 1][0] - P[kk][0]) + p.fan * v * 0.7;
        add(x, y, ang, thick, dm, v, {
          k: 'rib',
          t: (kk + f2) / (K - 1),
          v
        });
        d += len * (1 + p.gap);
      }
    }
    const nS = Math.round(p.strays * 10);
    for (let i = 0; i < nS; i++) {
      const k = Math.floor((0.15 + 0.8 * rng()) * (K - 1)),
        side = rng() < 0.5 ? -1 : 1,
        v = side * (1.18 + 0.9 * rng());
      const thick = base0 * (0.3 + 0.35 * rng()),
        dm = dims(p, thick, pick());
      const a = Math.atan2(N[k][0], -N[k][1]) + p.fan * v * 0.35;
      out.push({
        x: C[k][0] + N[k][0] * v * W[k],
        y: C[k][1] + N[k][1] * v * W[k],
        ang: a,
        thick,
        len: dm.len,
        wd: dm.wd,
        em: dm.em || 0,
        gid: dm.gid,
        sp: dm.sp,
        v
      });
    }
    return {
      marks: out,
      base0,
      geom: {
        c: sh.c,
        w: sh.w
      }
    };
  }

  /* DENSITY: marks scattered by a density field, dense core thinning to a soft edge. */
  function layoutDensity(p, seed, count) {
    const rng = mulberry32(seed * 9301 + 49297),
      q = [rng(), rng(), rng(), rng()];
    const out = [],
      pick = glyphPicker(p, rng),
      R0 = 0.85,
      base0 = p.size * 0.01,
      nz = makeNoise(seed + 101),
      head = q[0] * TAU;
    const side = q[3] < 0.5 ? 1 : -1,
      ph = q[2] * TAU,
      cr = p.crease;
    const disc = (rad, cx, cy, dir) => {
      for (;;) {
        const phi = rng() * TAU;
        if (rng() * (1 + 0.7 * cr) > 1 + 0.7 * cr * Math.cos(phi - ph)) continue;
        let r = Math.pow(rng(), 0.5 * (1 + 1.2 * p.core));
        r *= 1 + 0.3 * p.soft * Math.pow(rng(), 3);
        const x = cx + rad * r * Math.cos(phi),
          y = cy + rad * r * Math.sin(phi) * (0.9 + 0.1 * q[0]);
        return {
          x,
          y,
          flow: head + (nz(x * 2.2 + 1, y * 2.2) - 0.5) * 1.4,
          e: Math.min(1, r),
          an: {
            k: 'disc',
            cx,
            cy,
            rad,
            r,
            phi,
            ratio: 0.9 + 0.1 * q[0],
            dir: dir || 1
          }
        };
      }
    };
    let sample,
      geomD = null;
    if (p.form === 'orb' || p.form === 'letter' && !p.mask) sample = () => disc(R0, 0, 0);else if (p.form === 'ring' || p.form === 'orbits') {
      /* The outer edge stays put and the band grows inward as rt rises, so rt near 1 is almost a solid circle. */
      const rt = Math.min(0.98, Math.max(0.05, p.rt == null ? 0.5 : p.rt));
      const bands = p.form === 'orbits' ? [[1, 0.7 * rt], [0.5, 0.7 * rt]] : [[1, rt]];
      const areas = bands.map(([ro, tk]) => {
          const ri = ro * (1 - tk);
          return ro * ro - ri * ri;
        }),
        tot = areas.reduce((x, y) => x + y, 0);
      sample = () => {
        for (;;) {
          const phi = rng() * TAU;
          if (rng() * (1 + 0.8 * cr) > 1 + 0.8 * cr * Math.cos(phi - ph)) continue;
          let k = 0,
            x = rng() * tot;
          while (k < bands.length - 1 && x > areas[k]) {
            x -= areas[k];
            k++;
          }
          const ro = bands[k][0],
            ri = ro * (1 - bands[k][1]);
          const u = Math.sqrt(ri * ri + rng() * (ro * ro - ri * ri)),
            xr = (u - ri) / Math.max(1e-6, ro - ri);
          if (rng() > 1 - p.core * 0.8 + p.core * 0.8 * xr) continue;
          let r = u + (rng() + rng() - 1) * 0.07 * p.soft;
          if (rng() < 0.04 * p.soft) r = ro * (0.4 + rng() * 0.9);
          r *= R0;
          return {
            x: r * Math.cos(phi),
            y: r * Math.sin(phi) * 0.94,
            flow: phi + side * PI / 2,
            e: Math.min(1, Math.abs(2 * xr - 1)),
            an: {
              k: 'ring',
              r,
              phi,
              ratio: 0.94
            }
          };
        }
      };
    } else if (p.form === 'eclipse') {
      /* a big circle with a circular hole set off to one side: thick on one edge, thin on the other */
      const hr = p.hole == null ? 0.62 : p.hole,
        ea = (p.eang == null ? 152 : p.eang) * PI / 180,
        eo = Math.min(p.eoff == null ? 0.2 : p.eoff, 1 - hr - 0.02);
      const ox = Math.cos(ea) * eo * R0,
        oy = Math.sin(ea) * eo * R0,
        ri = hr * R0;
      sample = () => {
        for (;;) {
          const r = R0 * Math.sqrt(rng()),
            a = rng() * TAU,
            x = r * Math.cos(a),
            y = r * Math.sin(a);
          if (Math.hypot(x - ox, y - oy) < ri) continue;
          return {
            x,
            y,
            flow: Math.atan2(y, x) + side * PI / 2,
            e: 0
          };
        }
      };
    } else if (p.form === 'overlap') {
      const sep = 0.3 + 0.1 * q[0],
        rad = 0.62,
        al = (q[1] - 0.5) * 0.9,
        ca = Math.cos(al),
        sa = Math.sin(al);
      sample = () => {
        const k = rng() < 0.5 ? 0 : 1,
          d = disc(rad, (k ? 1 : -1) * sep, 0, k ? 1 : -1),
          x = d.x * ca - d.y * sa,
          y = d.x * sa + d.y * ca;
        const fl = p.converge ? al + (k ? PI : 0) + (nz(x * 2.2 + 1, y * 2.2) - 0.5) * 0.9 : d.flow;
        return {
          x,
          y,
          flow: fl,
          e: d.e,
          grp: k,
          an: {
            ...d.an,
            rotA: al
          }
        };
      };
    } else if (p.form === 'speech') {
      const cx = 0.05 * side,
        cy = -0.12,
        rad = 0.62,
        aa = side > 0 ? 2.2 : PI - 2.2,
        ex = cx + rad * Math.cos(aa),
        ey = cy + rad * Math.sin(aa),
        tx = -0.62 * side,
        ty = 0.82;
      const dx = tx - ex,
        dy = ty - ey,
        dl = Math.hypot(dx, dy),
        nxx = -dy / dl,
        nyy = dx / dl;
      sample = () => {
        if (rng() < 0.08) {
          const t = rng(),
            w = (1 - t) * 0.17 * (rng() * 2 - 1);
          return {
            x: ex + dx * t + nxx * w,
            y: ey + dy * t + nyy * w,
            flow: Math.atan2(dy, dx),
            e: t,
            an: {
              k: 'tail',
              t,
              nx: nxx,
              ny: nyy
            }
          };
        }
        return disc(rad, cx, cy);
      };
    } else if (p.form === 'letter' && p.mask) {
      const M = p.mask,
        bd = blurMask(M, Math.round(1 + p.soft * 6)),
        gam = 1 + p.core * 2;
      sample = () => {
        for (;;) {
          const u = rng(),
            v = rng(),
            a = bd[Math.floor(v * (M.h - 1)) * M.w + Math.floor(u * (M.w - 1))] / 255;
          if (a < 0.02 || rng() > Math.pow(a, gam)) continue;
          const x = (u * 2 - 1) * R0,
            y = (v * 2 - 1) * R0;
          return {
            x,
            y,
            flow: head + (nz(x * 2.2 + 1, y * 2.2) - 0.5) * 1.4,
            e: 1 - a
          };
        }
      };
    } else if (p.form === 'trio') {
      const D = [[0.12, 0.22, 0.5], [-0.4, -0.5, 0.26], [0.42, -0.46, 0.19]].map(d => [d[0] * side + (q[0] - 0.5) * 0.1, d[1] + (q[1] - 0.5) * 0.1, d[2] * (0.9 + 0.2 * q[2])]);
      const wt = D.map(d => d[2] * d[2]),
        tot = wt[0] + wt[1] + wt[2];
      sample = () => {
        const u = rng();
        if (u < 0.05) {
          const a = D[0],
            b = D[rng() < 0.5 ? 1 : 2],
            t = rng();
          return {
            x: a[0] + (b[0] - a[0]) * t + (rng() - 0.5) * 0.1,
            y: a[1] + (b[1] - a[1]) * t + (rng() - 0.5) * 0.1,
            flow: Math.atan2(b[1] - a[1], b[0] - a[0]),
            e: 1
          };
        }
        let r = rng() * tot,
          k = 0;
        while (k < 2 && r > wt[k]) {
          r -= wt[k];
          k++;
        }
        const dd = disc(D[k][2], D[k][0], D[k][1], k % 2 ? -1 : 1);
        dd.grp = k;
        return dd;
      };
    } else {
      const sh = FORMS[p.form](q),
        fw = p.fw || 1;
      let wmax = 0;
      geomD = {
        c: sh.c,
        w: t => sh.w(t) * fw
      };
      for (let i = 0; i <= 200; i++) wmax = Math.max(wmax, sh.w(i / 200));
      const vc = side * 0.7 * cr,
        sig = 0.6 - 0.3 * p.core;
      sample = () => {
        for (;;) {
          const t = rng(),
            w0 = sh.w(t),
            w = w0 * fw;
          if (rng() > w0 / wmax) continue;
          if (p.grad || p.waist) {
            const tt = side > 0 ? t : 1 - t,
              fw2 = (1 - 0.85 * (p.grad || 0) * tt) * (1 + 3 * (p.waist || 0) * Math.exp(-Math.pow((t - 0.5) / 0.14, 2)));
            if (rng() > fw2 / (1 + 3 * (p.waist || 0))) continue;
          }
          const u = rng() * 2 - 1;
          if (rng() * 1.14 > 0.14 + Math.exp(-Math.pow((u - vc) / sig, 2))) continue;
          const v = u * (1 + 0.35 * p.soft * Math.pow(rng(), 2));
          const a = sh.c(Math.min(1, t + 0.002)),
            b = sh.c(Math.max(0, t - 0.002)),
            c = sh.c(t);
          let dx = a[0] - b[0],
            dy = a[1] - b[1];
          const L = Math.hypot(dx, dy) || 1;
          dx /= L;
          dy /= L;
          return {
            x: c[0] - dy * v * w,
            y: c[1] + dx * v * w,
            flow: Math.atan2(dy, dx),
            e: Math.min(1, Math.abs(u)),
            an: {
              k: 'rib',
              t,
              v
            }
          };
        }
      };
    }
    const nEven = p.even > 0 ? 1 + Math.round(p.even * 8) : 1,
      grid2 = new Map();
    let cell2 = 1;
    if (nEven > 1) {
      const occ = new Set();
      for (let i = 0; i < 500; i++) {
        const t = sample();
        occ.add(Math.floor((t.x / R0 + 1) * 12) + ',' + Math.floor((t.y / R0 + 1) * 12));
      }
      cell2 = 1.5 * Math.sqrt(Math.max(0.01, occ.size / 576) * 4 * R0 * R0 / Math.max(1, count));
    }
    const k2 = (ix, iy) => ix * 73856093 ^ iy * 19349663;
    const near2 = (x, y) => {
      const ix = Math.floor(x / cell2),
        iy = Math.floor(y / cell2);
      let best = cell2 * cell2 * 4;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const L = grid2.get(k2(ix + a, iy + b));
        if (!L) continue;
        for (const q2 of L) {
          const dx = q2[0] - x,
            dy = q2[1] - y,
            d = dx * dx + dy * dy;
          if (d < best) best = d;
        }
      }
      return best;
    };
    for (let i = 0; i < count; i++) {
      let s;
      if (nEven > 1) {
        let bd = -1;
        for (let m = 0; m < nEven; m++) {
          const c = sample(),
            d = near2(c.x, c.y);
          if (d > bd) {
            bd = d;
            s = c;
          }
        }
        const key = k2(Math.floor(s.x / cell2), Math.floor(s.y / cell2));
        if (!grid2.has(key)) grid2.set(key, []);
        grid2.get(key).push([s.x, s.y]);
      } else s = sample();
      let thick = base0 * (1 - p.taper * Math.pow(s.e, 1.4) * 0.5) * (1 + p.vary * 0.8 * ((nz(s.x * 2 + 5, s.y * 2 + 9) - 0.5) * 1.5 + (rng() * 2 - 1) * 0.35));
      thick = Math.max(thick, base0 * 0.2);
      const ang = s.flow + (1 - p.align) * (nz(s.x * 3.1 + 7, s.y * 3.1 + 2) - 0.5) * 2 * PI * 0.8 + (rng() * 2 - 1) * 0.15 * (1.2 - p.align);
      const dm = dims(p, thick, pick(), spreadOf(p, rng, nz, s.x, s.y));
      out.push({
        x: s.x,
        y: s.y,
        ang,
        thick,
        len: dm.len,
        wd: dm.wd,
        em: dm.em || 0,
        gid: dm.gid,
        sp: dm.sp,
        v: s.e,
        an: s.an,
        grp: s.grp
      });
    }
    return {
      marks: out,
      base0,
      geom: geomD
    };
  }

  /* ---------- 3D SURFACES ---------- */
  /* Each surface is P(u,v,k): u runs along it, v across it (-1..1), k is the twist amount. Birds are laid on it evenly,
     seen through a camera, so density builds up on its own where the surface turns edge-on. */
  const SURFS = {
    band: q => {
      const tw = 0.9 + 0.4 * q[0],
        ph = q[1] * TAU,
        asym = 0.22 + 0.2 * q[2];
      return {
        closed: false,
        P: (u, v, k) => {
          u = Math.min(1, Math.max(0, u));
          const x = -1 + 2 * u,
            s = Math.abs(2 * u - 1),
            cap = Math.min(1, Math.sqrt((1 - s) / 0.14)),
            w = (0.1 + 0.52 * Math.pow(s, 0.85) * cap) * (1 + asym * (2 * u - 1));
          const th = PI * tw * k * (u - 0.5) + 0.4,
            by = 0.22 * Math.sin(TAU * 0.8 * u + ph),
            cup = 0.55 * w * v * v;
          return [0.95 * x, by + v * w * Math.cos(th) - cup * Math.sin(th), v * w * Math.sin(th) + cup * Math.cos(th)];
        }
      };
    },
    mobius: q => {
      const R = 0.64,
        h = 0.27 + 0.05 * q[0];
      return {
        closed: true,
        P: (u, v, k) => {
          const f = TAU * u,
            al = Math.round(k) * f / 2,
            rr = R + v * h * Math.cos(al);
          return [rr * Math.cos(f), v * h * Math.sin(al), rr * Math.sin(f)];
        }
      };
    },
    helix: q => {
      const turns0 = 1.0 + 0.4 * q[0];
      return {
        closed: false,
        P: (u, v, k) => {
          u = Math.min(1, Math.max(0, u));
          const f = TAU * (0.6 + 0.6 * k) * turns0 * u,
            r = 0.16 + 0.58 * (v + 1) / 2;
          return [r * Math.cos(f), (u - 0.5) * 1.5, r * Math.sin(f)];
        }
      };
    },
    silk: q => {
      const p1 = q[0] * TAU,
        p2 = q[1] * TAU,
        ax = 0.42 + 0.12 * q[2],
        az = 0.45 + 0.12 * q[3];
      const C = u => [-0.95 + 1.9 * u, ax * Math.sin(TAU * 0.9 * u + p1), az * Math.sin(TAU * 1.25 * u + p2)];
      return {
        closed: false,
        P: (u, v, k) => {
          u = Math.min(1, Math.max(0, u));
          const c = C(u);
          let T = [1.9, ax * TAU * 0.9 * Math.cos(TAU * 0.9 * u + p1), az * TAU * 1.25 * Math.cos(TAU * 1.25 * u + p2)];
          const tl = Math.hypot(T[0], T[1], T[2]) || 1;
          T = [T[0] / tl, T[1] / tl, T[2] / tl];
          let A = [T[1], -T[0], 0];
          let al = Math.hypot(A[0], A[1]);
          if (al < 1e-4) {
            A = [0, 1, 0];
            al = 1;
          }
          A = [A[0] / al, A[1] / al, A[2] / al];
          const B = [T[1] * A[2] - T[2] * A[1], T[2] * A[0] - T[0] * A[2], T[0] * A[1] - T[1] * A[0]];
          const th = TAU * 0.8 * k * u + 0.6,
            ct = Math.cos(th),
            st = Math.sin(th),
            w = 0.06 + 0.34 * Math.pow(Math.sin(PI * u), 0.75),
            cup = 0.4 * w * v * v;
          return [c[0] + v * w * (ct * A[0] + st * B[0]) + cup * (-st * A[0] + ct * B[0]), c[1] + v * w * (ct * A[1] + st * B[1]) + cup * (-st * A[1] + ct * B[1]), c[2] + v * w * (ct * A[2] + st * B[2]) + cup * (-st * A[2] + ct * B[2])];
        }
      };
    },
    funnel: q => {
      const sw = 0.9 + 0.5 * q[0];
      return {
        closed: true,
        P: (u, v, k) => {
          const h = Math.max(-1, Math.min(1, v)),
            t = (1 - h) / 2,
            r = 0.16 + 0.64 * Math.pow(t, 1.5),
            ph = TAU * u + k * sw * 1.3 * h;
          return [r * Math.cos(ph), h * 0.88, r * Math.sin(ph)];
        }
      };
    },
    ripples: q => {
      const f = 2.0 + 0.6 * q[0],
        amp = 0.36 + 0.08 * q[1];
      return {
        closed: false,
        P: (u, v, k) => {
          u = Math.min(1, Math.max(0, u));
          const x = -1 + 2 * u,
            w = Math.sqrt(Math.max(0, 1 - x * x)),
            y = v * w * 0.9,
            r = Math.hypot(x, y);
          return [0.95 * x, 0.85 * y, amp * k * Math.cos(TAU * f * r + 0.5) * Math.exp(-0.7 * r)];
        }
      };
    },
    braid: q => {
      const turns = 2.1 + 0.6 * q[0],
        ph = q[1] * TAU;
      return {
        closed: false,
        strands: 3,
        P: (u, v, k, j) => {
          u = Math.min(1, Math.max(0, u));
          const x = -1 + 2 * u,
            R = 0.05 + 0.4 * Math.pow(Math.sin(PI * u), 0.6),
            phi = TAU * turns * k * u + TAU * j / 3 + ph,
            w = 0.05 + 0.025 * Math.sin(PI * u);
          return [0.95 * x, R * Math.cos(phi) - v * w * Math.sin(phi), R * Math.sin(phi) + v * w * Math.cos(phi)];
        }
      };
    },
    confluence: q => {
      const ph = q[0] * TAU,
        sp = 0.5 + 0.15 * q[1];
      return {
        closed: false,
        strands: 2,
        P: (u, v, k, j) => {
          u = Math.min(1, Math.max(0, u));
          const x = -0.95 + 1.9 * u,
            tt = Math.min(1, Math.max(0, (u - 0.12) / 0.6)),
            sm = tt * tt * (3 - 2 * tt),
            sg = j ? 1 : -1;
          const y = (1 - sm) * sg * sp + 0.16 * Math.sin(TAU * 0.8 * u + ph) * (0.4 + 0.6 * sm),
            z = (1 - sm) * sg * 0.18 * Math.sin(TAU * u) + 0.18 * Math.sin(TAU * 1.1 * u + ph) * sm;
          const w = 0.05 + 0.22 * Math.pow(Math.sin(PI * Math.min(1, u * 1.05)), 0.8),
            th = 0.5 * k * Math.sin(PI * u) + 0.3;
          return [x, y + v * w * Math.cos(th), z + v * w * Math.sin(th)];
        }
      };
    },
    curtain: q => {
      const ph = q[1] * TAU,
        amp = 0.38 + 0.12 * q[0];
      return {
        closed: false,
        P: (u, v, k) => {
          u = Math.min(1, Math.max(0, u));
          const x = -1 + 2 * u,
            s = 2 * u - 1,
            w = 0.6 * Math.pow(Math.max(0, 1 - s * s), 0.45);
          return [0.95 * x, v * w, amp * k * Math.sin(TAU * 1.3 * u + ph) * (0.35 + 0.65 * (1 - Math.abs(s)))];
        }
      };
    }
  };
  function layoutSurface(p, seed, count) {
    const rng = mulberry32(seed * 9301 + 49297),
      q = [rng(), rng(), rng(), rng()],
      nz = makeNoise(seed + 101);
    const sd = SURFS[p.form](q),
      K = p.twist3 == null ? 1 : p.twist3,
      dexp = p.dexp == null ? 1.2 : p.dexp,
      NS = sd.strands || 1;
    const yaw = (p.yaw || 0) * PI / 180,
      pit = (p.pitch || 0) * PI / 180,
      rol = (p.roll || 0) * PI / 180,
      D = 8 - 5.8 * (p.pr == null ? 0.6 : p.pr);
    const out = [],
      pick = glyphPicker(p, rng),
      base0 = p.size * 0.007;
    const proj = (u, v, yw, kk, j) => {
      const P = sd.P(u, v, kk, j || 0),
        cy = Math.cos(yw),
        sy = Math.sin(yw);
      const x1 = P[0] * cy + P[2] * sy,
        z1 = -P[0] * sy + P[2] * cy,
        cp = Math.cos(pit),
        sp = Math.sin(pit);
      const y1 = P[1] * cp - z1 * sp,
        z2 = P[1] * sp + z1 * cp,
        cr = Math.cos(rol),
        sr = Math.sin(rol);
      const x2 = x1 * cr - y1 * sr,
        y2 = x1 * sr + y1 * cr,
        s = D / (D + z2);
      return {
        x: x2 * s * 0.85,
        y: y2 * s * 0.85,
        s
      };
    };
    const heading = (u, v, yw, kk, j) => {
      const e = 0.006,
        fw = sd.closed || u + e <= 1,
        a = sd.closed ? (u + e) % 1 : fw ? u + e : u - e;
      const p1 = proj(a, v, yw, kk, j),
        p0 = proj(u, v, yw, kk, j);
      return fw ? Math.atan2(p1.y - p0.y, p1.x - p0.x) : Math.atan2(p0.y - p1.y, p0.x - p1.x);
    };
    const dA = (u, v, j) => {
      j = j || 0;
      const e = 1e-3,
        a = sd.P(u + e, v, K, j),
        b = sd.P(u - e, v, K, j),
        c = sd.P(u, v + e, K, j),
        d = sd.P(u, v - e, K, j);
      const ux = a[0] - b[0],
        uy = a[1] - b[1],
        uz = a[2] - b[2],
        vx = c[0] - d[0],
        vy = c[1] - d[1],
        vz = c[2] - d[2];
      return Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    };
    let dmax = 1e-9;
    for (let i = 0; i <= 40; i++) for (let j = 0; j <= 10; j++) for (let s2 = 0; s2 < NS; s2++) dmax = Math.max(dmax, dA(i / 40, j / 5 - 1, s2));
    /* blue-noise placement: each new bird takes the best of several candidates, the one furthest from its neighbours in 3D */
    let area = 0;
    for (let i = 0; i < 40; i++) for (let j = 0; j < 20; j++) for (let s2 = 0; s2 < NS; s2++) area += dA((i + 0.5) / 40, (j + 0.5) / 10 - 1, s2) * (1 / 40) * (2 / 20);
    const h = Math.sqrt(area / Math.max(1, count)) * 1.1,
      cell = h * 1.0,
      grid = new Map();
    const key = (ix, iy, iz) => ix * 73856093 ^ iy * 19349663 ^ iz * 83492791;
    const near = P => {
      const ix = Math.floor(P[0] / cell),
        iy = Math.floor(P[1] / cell),
        iz = Math.floor(P[2] / cell);
      let best = 1e9;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
        const L = grid.get(key(ix + a, iy + b, iz + c));
        if (!L) continue;
        for (const q2 of L) {
          const dx = q2[0] - P[0],
            dy = q2[1] - P[1],
            dz = q2[2] - P[2],
            d = dx * dx + dy * dy + dz * dz;
          if (d < best) best = d;
        }
      }
      return best;
    };
    let smin = 1e9,
      smax = -1e9;
    const cand = () => {
      const j = NS > 1 ? Math.floor(rng() * NS) : 0;
      for (let t = 0; t < 200; t++) {
        const u = rng(),
          v = rng() * 2 - 1;
        if (rng() <= dA(u, v, j) / dmax) return {
          u,
          v,
          j
        };
      }
      return {
        u: rng(),
        v: rng() * 2 - 1,
        j
      };
    };
    for (let n = 0; n < count; n++) {
      let bestC = null,
        bestD = -1,
        bestP = null;
      for (let m = 0; m < 7; m++) {
        const c = cand(),
          P = sd.P(c.u, c.v, K, c.j),
          d = near(P);
        if (d > bestD) {
          bestD = d;
          bestC = c;
          bestP = P;
        }
      }
      const kx = Math.floor(bestP[0] / cell),
        ky = Math.floor(bestP[1] / cell),
        kz = Math.floor(bestP[2] / cell),
        kk = key(kx, ky, kz);
      if (!grid.has(kk)) grid.set(kk, []);
      grid.get(kk).push(bestP);
      const u = bestC.u,
        v = bestC.v,
        jj = bestC.j;
      const o = proj(u, v, yaw, K, jj),
        hd = heading(u, v, yaw, K, jj),
        dsc = Math.pow(o.s, dexp);
      const thick = Math.max(base0 * 0.2, base0 * dsc * (1 + p.vary * 0.5 * (rng() * 2 - 1)));
      const ang = hd + p.fan * v * 0.3 + (1 - p.align) * (nz(o.x * 2.6 + 7, o.y * 2.6 + 2) - 0.5) * 1.6;
      const dm = dims(p, thick, pick(), spreadOf(p, rng, nz, o.x, o.y));
      smin = Math.min(smin, o.s);
      smax = Math.max(smax, o.s);
      out.push({
        x: o.x,
        y: o.y,
        ang,
        thick,
        len: dm.len,
        wd: dm.wd,
        em: dm.em || 0,
        gid: dm.gid,
        sp: dm.sp,
        v: 0,
        an: null,
        grp: undefined,
        s3: {
          u,
          v,
          j: jj,
          off: ang - hd,
          dsc0: dsc
        },
        dep: o.s,
        sraw: o.s
      });
    }
    const span = Math.max(1e-6, smax - smin);
    out.forEach(m => {
      m.dep = (m.dep - smin) / span;
    });
    return {
      marks: out,
      base0,
      geom: null,
      surf: {
        proj,
        heading,
        yaw,
        K,
        dexp,
        D,
        closed: sd.closed,
        P: sd.P,
        NS,
        pit,
        rol
      }
    };
  }
  function fitOf(marks) {
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const m of marks) {
      const c = Math.abs(Math.cos(m.ang)),
        s = Math.abs(Math.sin(m.ang));
      const ex = c * m.len / 2 + s * m.wd / 2,
        ey = s * m.len / 2 + c * m.wd / 2;
      x0 = Math.min(x0, m.x - ex);
      x1 = Math.max(x1, m.x + ex);
      y0 = Math.min(y0, m.y - ey);
      y1 = Math.max(y1, m.y + ey);
    }
    return {
      x0,
      x1,
      y0,
      y1,
      S: 184 / Math.max(x1 - x0, y1 - y0, 1e-6)
    };
  }
  function build(p, seed) {
    if (p.mark === 'letter' && !(p.glyphs && p.glyphs.length)) p = {
      ...p,
      mark: 'dot'
    };
    const ppu = p.target / 200,
      minVb = p.minPx / ppu,
      dens = p.layout === 'density';
    const empty = {
      items: [],
      kept: 0,
      rows: p.rows,
      count: p.count,
      smallPx: 0,
      marks: [],
      anim: null,
      mark: p.mark,
      ci: null,
      far: null,
      seed
    };
    let rows = p.rows,
      count = p.count,
      res,
      fit;
    if (dens) {
      const lay = n => SURFS[p.form] ? layoutSurface(p, seed, n) : layoutDensity(p, seed, n);
      res = lay(count);
      if (!res.marks.length) return empty;
      fit = fitOf(res.marks);
      const nominal = res.base0 * fit.S;
      if (p.simplify && !p.lockCount && nominal < minVb) {
        count = Math.max(12, Math.floor(count * Math.pow(nominal / minVb, 2) * 1.6));
        if (count < p.count) {
          res = lay(count);
          fit = fitOf(res.marks);
        } else count = p.count;
      }
    } else {
      for (let i = 0; i < 14; i++) {
        res = layout(p, seed, rows);
        if (!res.marks.length) return empty;
        fit = fitOf(res.marks);
        if (!p.simplify || res.base0 * fit.S >= minVb || rows <= 2) break;
        rows = Math.max(2, Math.min(rows - 1, Math.floor(rows * res.base0 * fit.S / minVb)));
      }
    }
    const S = fit.S,
      mx = (fit.x0 + fit.x1) / 2,
      my = (fit.y0 + fit.y1) / 2;
    const k0 = dens && p.simplify && !p.lockCount && res.base0 * S < minVb ? minVb / (res.base0 * S) : 1;
    const vis = m => p.mark === 'letter' || p.mark === 'custom' ? m.wd : m.thick;
    let marks = res.marks.map(m => ({
      x: 100 + S * (m.x - mx),
      y: 100 + S * (m.y - my),
      ang: m.ang,
      thick: m.thick * S * k0,
      len: m.len * S * k0,
      wd: m.wd * S * k0,
      em: m.em * S * k0,
      gid: m.gid,
      sp: m.sp,
      an: m.an,
      grp: m.grp,
      s3: m.s3,
      dep: m.dep,
      sraw: m.sraw
    }));
    if (p.simplify && !dens) marks = marks.filter(m => vis(m) >= minVb * 0.55);
    if (!p.lockCount) for (const m of marks) {
      const v = vis(m);
      if (v < minVb) {
        const k = minVb / v;
        m.thick *= k;
        m.len *= k;
        m.wd *= k;
        m.em *= k;
      }
    }
    if (!marks.length) return empty;
    const f2 = fitOf(marks),
      dx = 100 - (f2.x0 + f2.x1) / 2,
      dy = 100 - (f2.y0 + f2.y1) / 2;
    for (const m of marks) {
      m.x += dx;
      m.y += dy;
      if (p.mark === 'bird') {
        const hs = Math.sin(m.x * 12.9898 + m.y * 78.233) * 43758.5453;
        m.bk = (hs - Math.floor(hs) - 0.5) * 0.3;
      }
    }
    let ci = null;
    const pal = p.palEff || p.palette;
    if (p.colourMode === 'multi' && pal && pal.length > 1) {
      let pj = null,
        pmin = 0,
        pspan = 1;
      if (p.colourPattern === 'blend') {
        const a = (p.gradAngle == null ? -35 : p.gradAngle) * PI / 180,
          ca = Math.cos(a),
          sa = Math.sin(a);
        pj = marks.map(m => (m.x - 100) * ca + (m.y - 100) * sa);
        pmin = Math.min(...pj);
        pspan = Math.max(1e-6, Math.max(...pj) - pmin);
      }
      const nz = makeNoise(seed + 55),
        n = pal.length,
        mix = Math.min(1, Math.max(0, p.colourMix == null ? 0.45 : p.colourMix));
      ci = marks.map((m, i) => {
        const hr = hash01(i, 9);
        let t;
        if (pj) return Math.round((pj[i] - pmin) / pspan * (n - 1));
        if (p.colourPattern === 'groups' && m.grp !== undefined) return Math.min(n - 1, m.grp);
        if (p.colourPattern === 'depth' && m.dep !== undefined) t = m.dep;else if (p.colourPattern === 'random') t = hr;else if (p.colourPattern === 'gradient') t = Math.min(1, Math.max(0, (m.x * 0.62 + m.y * 0.38 - 40) / 130)) * 0.9 + 0.1 * hr;else t = Math.min(1, Math.max(0, (nz(m.x * 0.05 + 4, m.y * 0.05 + 9) - 0.2) / 0.6)) * 0.76 + 0.24 * hr;
        if (t < 1 - mix) return 0;
        return 1 + Math.min(n - 2, Math.floor((t - (1 - mix)) / Math.max(mix, 1e-6) * (n - 1)));
      });
      marks.forEach((m, i) => {
        m.ci = ci[i];
      });
    }
    let far = null;
    if (p.depthTone > 0) {
      const c01 = x => Math.min(1, Math.max(0, x)),
        isSurf = !!SURFS[p.form];
      if (isSurf && res.surf && p.depthSrc !== 'layers' && p.depthSrc !== 'direction') {
        const D = res.surf.D,
          sN = D / (D - 1),
          sF = D / (D + 1);
        far = marks.map(m => c01((sN - m.sraw) / (sN - sF)));
      } else if (p.depthSrc === 'direction') {
        const a = (p.depthAngle == null ? -90 : p.depthAngle) * PI / 180,
          ca = Math.cos(a),
          sa = Math.sin(a),
          pr = marks.map(m => (m.x - 100) * ca + (m.y - 100) * sa),
          pm = Math.max(1e-6, ...pr.map(Math.abs));
        far = pr.map(v => c01(0.5 + 0.5 * v / pm));
      } else {
        const nd = makeNoise(seed + 909);
        far = marks.map((m, i) => c01((nd((m.x - 100) / 92 * 1.5 + 3, (m.y - 100) / 92 * 1.5 + 8) - 0.2) / 0.6) * 0.8 + 0.2 * hash01(i, 5));
      }
      marks.forEach((m, i) => {
        m.far = far[i];
      });
      if (!isSurf && p.depthSize > 0) marks.forEach(m => {
        const k = 1 - 0.35 * p.depthSize * m.far;
        m.thick *= k;
        m.len *= k;
        m.wd *= k;
        m.em *= k;
      });
    }
    const items = marks.map(m => markEl(p.mark, m, p.curl));
    return {
      items,
      far,
      ci,
      seed,
      kept: marks.length,
      rows,
      count,
      smallPx: Math.min(...marks.map(vis)) * ppu,
      marks,
      mark: p.mark,
      anim: {
        S,
        mx,
        my,
        dx,
        dy,
        geom: res.geom,
        lay: p.layout,
        surf: res.surf || null
      }
    };
  }

  /* ---------- ANIMATION ---------- */
  function hash01(i, k) {
    let n = Math.imul(i + 1, 374761393) ^ Math.imul(k + 7, 668265263);
    n = Math.imul(n ^ n >>> 13, 1274126177);
    return ((n ^ n >>> 16) >>> 0) / 4294967296;
  }
  function mapUnit(a, g, o) {
    if (a.k === 'rib') {
      const t = o.t !== undefined ? o.t : a.t,
        tt = (t % 1 + 1) % 1,
        T = g.tab;
      if (T) {
        const fi = tt * T.n,
          i0 = Math.min(T.n - 1, Math.floor(fi)),
          fr = fi - i0,
          i1 = i0 + 1,
          L = q => T[q][i0] + (T[q][i1] - T[q][i0]) * fr;
        const cx = L('x'),
          cy = L('y'),
          dx = L('tx'),
          dy = L('ty'),
          w = L('w');
        return {
          x: cx - dy * a.v * w,
          y: cy + dx * a.v * w,
          flow: Math.atan2(dy, dx),
          w
        };
      }
      const c = g.c(tt),
        p1 = g.c(Math.min(1, tt + 0.002)),
        p0 = g.c(Math.max(0, tt - 0.002));
      let dx = p1[0] - p0[0],
        dy = p1[1] - p0[1];
      const L = Math.hypot(dx, dy) || 1;
      dx /= L;
      dy /= L;
      const w = g.w(tt);
      return {
        x: c[0] - dy * a.v * w,
        y: c[1] + dx * a.v * w,
        flow: Math.atan2(dy, dx),
        w
      };
    }
    const phi = o.phi !== undefined ? o.phi : a.phi;
    if (a.k === 'ring') return {
      x: a.r * Math.cos(phi),
      y: a.r * a.ratio * Math.sin(phi),
      flow: phi + PI / 2,
      w: 1
    };
    let dx = a.cx + a.rad * a.r * Math.cos(phi),
      dy = a.cy + a.rad * a.r * a.ratio * Math.sin(phi);
    if (a.rotA) {
      const c = Math.cos(a.rotA),
        sn = Math.sin(a.rotA),
        tx = dx * c - dy * sn;
      dy = dx * sn + dy * c;
      dx = tx;
    }
    return {
      x: dx,
      y: dy,
      flow: phi + PI / 2,
      w: 1
    };
  }
  const _O1 = [0, 0, 0],
    _O2 = [0, 0, 0];
  function surfAt(f3, u, v, j, cy, sy, o) {
    const NU = f3.NU,
      NV = f3.NV;
    let fu = u * NU,
      fv = (v + 1.05) / 2.1 * NV;
    if (fu < 0) fu = 0;
    if (fu > NU - 1e-9) fu = NU - 1e-9;
    if (fv < 0) fv = 0;
    if (fv > NV - 1e-9) fv = NV - 1e-9;
    const iu = Math.floor(fu),
      iv = Math.floor(fv),
      a = fu - iu,
      b = fv - iv,
      T = f3.tab[j || 0],
      st = (NV + 1) * 3,
      i00 = iu * st + iv * 3,
      i01 = i00 + 3,
      i10 = i00 + st,
      i11 = i10 + 3;
    const w00 = (1 - a) * (1 - b),
      w01 = (1 - a) * b,
      w10 = a * (1 - b),
      w11 = a * b;
    const x = T[i00] * w00 + T[i01] * w01 + T[i10] * w10 + T[i11] * w11,
      y = T[i00 + 1] * w00 + T[i01 + 1] * w01 + T[i10 + 1] * w10 + T[i11 + 1] * w11,
      z = T[i00 + 2] * w00 + T[i01 + 2] * w01 + T[i10 + 2] * w10 + T[i11 + 2] * w11;
    const x1 = x * cy + z * sy,
      z1 = -x * sy + z * cy,
      y1 = y * f3.cp - z1 * f3.sp,
      z2 = y * f3.sp + z1 * f3.cp,
      x2 = x1 * f3.cr - y1 * f3.sr,
      y2 = x1 * f3.sr + y1 * f3.cr,
      s = f3.D / (f3.D + z2);
    o[0] = x2 * s * 0.85;
    o[1] = y2 * s * 0.85;
    o[2] = s;
  }
  /* position goes to _O1, returns the heading along the surface */
  function surfHead(f3, u, v, j, cy, sy) {
    const e = 0.006;
    let u2,
      fw = true;
    if (f3.closed) u2 = (u + e) % 1;else if (u + e <= 1) u2 = u + e;else {
      u2 = u - e;
      fw = false;
    }
    surfAt(f3, u, v, j, cy, sy, _O1);
    surfAt(f3, u2, v, j, cy, sy, _O2);
    return fw ? Math.atan2(_O2[1] - _O1[1], _O2[0] - _O1[0]) : Math.atan2(_O1[1] - _O2[1], _O1[0] - _O2[0]);
  }
  /* Prepare a build result for animation: remember where each mark sits on its form. */
  function animInit(r) {
    const A = r.anim;
    if (!A) return;
    A.wmax = 0;
    if (A.geom) for (let i = 0; i <= 100; i++) A.wmax = Math.max(A.wmax, A.geom.w(i / 100));
    if (A.geom && !A.geom.tab) {
      const N = 1024,
        g = A.geom,
        T = {
          n: N,
          x: new Float64Array(N + 1),
          y: new Float64Array(N + 1),
          tx: new Float64Array(N + 1),
          ty: new Float64Array(N + 1),
          w: new Float64Array(N + 1)
        };
      for (let i = 0; i <= N; i++) {
        const t = i / N,
          c = g.c(t),
          p1 = g.c(Math.min(1, t + 0.002)),
          p0 = g.c(Math.max(0, t - 0.002));
        let dx = p1[0] - p0[0],
          dy = p1[1] - p0[1];
        const L = Math.hypot(dx, dy) || 1;
        T.x[i] = c[0];
        T.y[i] = c[1];
        T.tx[i] = dx / L;
        T.ty[i] = dy / L;
        T.w[i] = g.w(t);
      }
      g.tab = T;
    }
    if (A.surf && A.surf.P && !A.surf.tab) {
      const f3 = A.surf,
        NU = 256,
        NV = 48,
        NSn = f3.NS || 1;
      f3.NU = NU;
      f3.NV = NV;
      f3.tab = [];
      for (let j = 0; j < NSn; j++) {
        const arr = new Float64Array((NU + 1) * (NV + 1) * 3);
        let k = 0;
        for (let iu = 0; iu <= NU; iu++) for (let iv = 0; iv <= NV; iv++) {
          const P = f3.P(iu / NU, -1.05 + 2.1 * iv / NV, f3.K, j);
          arr[k++] = P[0];
          arr[k++] = P[1];
          arr[k++] = P[2];
        }
        f3.tab.push(arr);
      }
      f3.cp = Math.cos(f3.pit);
      f3.sp = Math.sin(f3.pit);
      f3.cr = Math.cos(f3.rol);
      f3.sr = Math.sin(f3.rol);
    }
    const nzz = makeNoise((r.seed || 0) + 777);
    r.marks.forEach((m, i) => {
      m.x0 = m.x;
      m.y0 = m.y;
      m.ang0 = m.ang;
      m.sp0 = m.sp || 1;
      m.h1 = hash01(i, 1);
      m.h2 = hash01(i, 2);
      m.h3 = hash01(i, 3);
      {
        const Xr = (m.x0 - 100) / 92,
          Yr = (m.y0 - 100) / 92,
          p1 = m.h2 * TAU,
          p2 = m.h3 * TAU,
          c0 = Math.cos(m.ang0),
          s0 = Math.sin(m.ang0);
        m.Xr = Xr;
        m.Yr = Yr;
        m.c_e = Math.sin(p1 + 1.7 * Xr);
        m.c_b = Math.sin(p2 - 2.1 * Yr);
        m.c_j1 = Math.sin(m.h2 * TAU);
        m.c_j2 = Math.sin(m.h3 * TAU);
        m.c_j3 = Math.sin(m.h1 * TAU);
        m.sx0 = (Xr * c0 + Yr * s0) * 92 / 42;
        m.sy0 = (-Xr * s0 + Yr * c0) * 92 / 42;
        m.c_sg = Math.sin(-TAU * 0.9 * m.sx0);
        m.c_sw = Math.sin(-TAU * 1.3 * m.sy0 + p1);
        m.c_b1 = Math.sin(2.6 * Xr + 0.5);
        m.c_b2 = Math.cos(2.2 * Xr + 1.3);
      }
      if (!m.an && !m.s3) {
        const f = 0.03,
          R = 1;
        m.n0a = nzz(m.x0 * f + R + 10, m.y0 * f);
        m.n0b = nzz(m.x0 * f + 40, m.y0 * f - R + 20);
        m.n0c = nzz(m.x0 * f * 1.3 + R + 90, m.y0 * f * 1.3);
      }
      if (A.surf && A.surf.tab && m.s3) {
        const f3 = A.surf,
          hd0 = surfHead(f3, m.s3.u, m.s3.v, m.s3.j, Math.cos(f3.yaw), Math.sin(f3.yaw));
        m.s3.tx = _O1[0];
        m.s3.ty = _O1[1];
        m.s3.ts = _O1[2];
        m.s3.thd = hd0;
        m.s3.ux = (m.x - A.dx - 100) / A.S + A.mx;
        m.s3.uy = (m.y - A.dy - 100) / A.S + A.my;
      }
      const a = m.an;
      if (!a || a.k === 'tail') return;
      const ux = (m.x - A.dx - 100) / A.S + A.mx,
        uy = (m.y - A.dy - 100) / A.S + A.my;
      const o = mapUnit(a, A.geom, {});
      a.jx = ux - o.x;
      a.jy = uy - o.y;
      a.off = m.ang - o.flow;
      a.w0 = Math.max(o.w, 1e-6);
    });
    /* depth for 3D flight: surfaces keep their true depth; flat shapes get a soft volume (layers plus scatter) */
    const nd = makeNoise((r.seed || 0) + 909),
      c01 = x => Math.min(1, Math.max(0, x));
    r.marks.forEach((m, i) => {
      if (A.surf && m.sraw != null) {
        m.zr = 0;
        m.zs = 0.85 * A.surf.D * (1 / m.sraw - 1);
      } else {
        const base = m.far != null ? m.far : c01((nd((m.x - 100) / 92 * 1.5 + 3, (m.y - 100) / 92 * 1.5 + 8) - 0.2) / 0.6) * 0.8 + 0.2 * hash01(i, 5);
        m.zr = (base - 0.5) * 2;
        m.zs = 0;
      }
    });
  }

  /* Murmuration motion, after the Roost film's flock model: each bird keeps a slot (u,v,w) on a thin 3D sheet.
     The sheet twists along u, bends, yaws and is seen in perspective, so birds pile into dark ribbons where it turns edge-on.
     Every term is a slow sine with an integer number of cycles per loop, minus its value at ph=0, so the loop closes
     exactly and the first frame is the still logo. Birds never fade or shrink away.
     c: {motion,cycles,strength,wave,dir,twist,fold,yaw,bend,persp,depth,jitter,strike,wing,wingAmt,wingRate,loop,seed}; ph: 0..1. */
  function frameMarks(r, c, ph) {
    const A = r.anim,
      out = [],
      P = c.cycles,
      s = c.strength;
    if (!A) return out;
    const dirx = Math.cos(c.dir * PI / 180),
      diry = Math.sin(c.dir * PI / 180);
    const noise = c._noise || (c._noise = makeNoise((c.seed || 0) + 777));
    const om = TAU * ph,
      S1 = (n, f) => Math.sin(n * om + f) - Math.sin(f);
    const toX = u => 100 + A.S * (u - A.mx) + A.dx,
      toY = u => 100 + A.S * (u - A.my) + A.dy;
    let M = null;
    if (c.motion === 'murmur' || c.motion === 'turn' && !A.surf) {
      const hold = 1 - Math.min(1, Math.max(0, c.hold || 0)),
        t3 = c.space === '3d' && c.motion === 'murmur' ? 0.55 : 1,
        At = c.twist * s * hold * t3,
        Af = c.fold * s * hold * t3,
        Ay = c.yaw * s * hold,
        Ab = c.bend * s * hold * t3;
      const psi = Ay * (0.62 * S1(1, 0.6) + 0.35 * S1(2, 2.2));
      M = {
        th0: At * (0.95 * S1(1, 0.3) + 0.55 * S1(2, 1.7) + 0.25 * S1(3, 0.9)),
        tw: Af * (2.1 * S1(1, 2.0) + 0.8 * S1(2, 0.4)),
        tw2: Af * 0.9 * S1(1, 1.1),
        cP: Math.cos(psi),
        sP: Math.sin(psi),
        D: 900 - 740 * c.persp,
        T: 0.2 * 92 * c.depth,
        Ab
      };
    }
    const S3 = c.space === '3d' && c.motion === 'murmur' && M;
    let K3 = null;
    if (S3) {
      /* a true 3D flock: the whole volume sways in yaw, pitch and roll, so birds at different depths move differently */
      const cam = (c.cam3 == null ? 0.8 : c.cam3) * s,
        psi = 0.9 * cam * (0.62 * S1(1, 0.6) + 0.35 * S1(2, 2.2)),
        phi = 0.45 * cam * (0.45 * S1(1, 1.3) + 0.2 * S1(2, 0.4)),
        rho = 0.12 * cam * S1(1, 2.1);
      K3 = {
        cy: Math.cos(psi),
        sy: Math.sin(psi),
        cp: Math.cos(phi),
        sp: Math.sin(phi),
        cr: Math.cos(rho),
        sr: Math.sin(rho),
        Dc: (900 - 740 * c.persp) / 92,
        turn: c.turn3 == null ? 1 : c.turn3,
        dep: c.depth3 == null ? 0.9 : c.depth3
      };
    }
    const rotAll = (x, y, z, o) => {
      const x1 = x * K3.cy + z * K3.sy,
        z1 = -x * K3.sy + z * K3.cy,
        y1 = y * K3.cp - z1 * K3.sp,
        z2 = y * K3.sp + z1 * K3.cp;
      o[0] = x1 * K3.cr - y1 * K3.sr;
      o[1] = x1 * K3.sr + y1 * K3.cr;
      o[2] = z2;
    };
    const Q1 = [0, 0, 0],
      Q2 = [0, 0, 0],
      Q3 = [0, 0, 0];
    const R = [0, 0, 0];
    const proj = (Xl, Yl, w, jx, jy, jz) => {
      const u = Xl / 92,
        th = M.th0 + M.tw * u + M.tw2 * u * u,
        ct = Math.cos(th),
        st = Math.sin(th);
      const ly = Yl * ct - w * st + jy,
        lz = Yl * st + w * ct + jz;
      const x = Xl + jx,
        y = M.Ab * 16 * (Math.sin(2.6 * u + om + 0.5) - Math.sin(2.6 * u + 0.5)) + ly,
        z = M.Ab * 25 * (Math.cos(2.2 * u + om + 1.3) - Math.cos(2.2 * u + 1.3)) + lz;
      const X = x * M.cP + z * M.sP,
        Z = -x * M.sP + z * M.cP,
        k = Math.min(2, Math.max(0.5, (M.D + w) / (M.D + Z)));
      R[0] = 100 + X * k;
      R[1] = 100 + y * k;
      R[2] = k;
      return R;
    };
    const fal = [],
      env = Math.pow(Math.sin(PI * ph), 2);
    let cyS = 1,
      syS = 0;
    if (A.surf) {
      const yw = A.surf.yaw + 0.22 * s * Math.sin(om);
      cyS = Math.cos(yw);
      syS = Math.sin(yw);
    }
    if (M && c.strike > 0) for (let k = 0; k < 3; k++) {
      const q = ph - [0, 0.025, 0.05][k];
      fal.push([100 + 68 * Math.cos(TAU * q + 0.6), 100 + 42 * Math.sin(2 * TAU * q + 1.2), [1, 0.6, 0.35][k]]);
    }
    for (const m of r.marks) {
      let x = m.x0,
        y = m.y0,
        ang = m.ang0,
        sf = 1,
        sp = m.sp0,
        far = m.far,
        farSet = false,
        mat = null;
      if (M) {
        let bx = m.x0,
          by = m.y0,
          bang = m.ang0,
          dz = 0,
          sfS = 1;
        const an = m.an,
          FL = c.flow || 0,
          surfM = !!(A.surf && m.s3);
        if (surfM) {
          /* 3D surfaces: birds flow along the surface itself in a travelling wave, the band breathes across,
             and the camera only sways a little, so it reads as a flock moving rather than a solid turning */
          const f3 = A.surf,
            u0 = m.s3.u,
            kw = f3.closed ? 2 : 1.5;
          let u2 = u0 + 0.05 * FL * (Math.sin(TAU * (2 * ph - kw * u0)) - Math.sin(TAU * (-kw * u0)));
          u2 = f3.closed ? (u2 % 1 + 1) % 1 : Math.min(1, Math.max(0, u2));
          const v2 = Math.max(-1.05, Math.min(1.05, m.s3.v * (1 + 0.1 * FL * (Math.sin(2 * om + u0 * 9) - Math.sin(u0 * 9)))));
          const hd = surfHead(f3, u2, v2, m.s3.j, cyS, syS);
          bx = toX(_O1[0] + (m.s3.ux - m.s3.tx));
          by = toY(_O1[1] + (m.s3.uy - m.s3.ty));
          bang = hd + (m.ang0 - m.s3.thd);
          sfS = Math.pow(_O1[2] / m.s3.ts, f3.dexp);
          if (far != null && m.sraw != null && c.depthSrc !== 'layers' && c.depthSrc !== 'direction') {
            const sN = f3.D / (f3.D - 1),
              sF = f3.D / (f3.D + 1);
            far = Math.min(1, Math.max(0, far - (_O1[2] - m.s3.ts) / (sN - sF)));
            farSet = true;
          }
        } else if (an && an.k === 'ring' && c.swarm > 0) {
          /* ring birds orbit at their own whole-number speeds, drift in and out, and weave in depth */
          const n = c.orbit + Math.floor(m.h1 * c.swarm * 2.5);
          const dph = TAU * n * ph + 0.25 * c.swarm * (Math.sin(TAU * 2 * ph + m.h3 * TAU) - Math.sin(m.h3 * TAU));
          const rr = an.r * (1 + 0.12 * c.swarm * (Math.sin(TAU * (1 + Math.floor(m.h3 * 2)) * ph + m.h2 * TAU) - Math.sin(m.h2 * TAU)));
          const ux = rr * Math.cos(an.phi + dph) + an.jx,
            uy = rr * an.ratio * Math.sin(an.phi + dph) + an.jy;
          bx = toX(ux);
          by = toY(uy);
          bang = m.ang0 + dph;
          dz = 14 * c.swarm * (Math.sin(TAU * ph + m.h1 * TAU) - Math.sin(m.h1 * TAU));
        } else if (an && FL > 0 && an.k === 'rib') {
          /* a density wave runs along the ribbon: birds bunch and spread as it passes, and the band breathes across */
          const dt = 0.06 * FL * (Math.sin(TAU * (ph - 1.5 * an.t)) - Math.sin(TAU * (-1.5 * an.t)));
          const vv = an.v * (1 + 0.12 * FL * (Math.sin(2 * om + an.t * 7) - Math.sin(an.t * 7)));
          const o = mapUnit({
            k: 'rib',
            t: Math.min(1, Math.max(0, an.t + dt)),
            v: vv
          }, A.geom, {});
          bx = toX(o.x + an.jx);
          by = toY(o.y + an.jy);
          bang = o.flow + an.off;
        } else if (an && FL > 0 && an.k === 'disc') {
          /* discs swirl, each flock counter to its neighbour, with the swing lagging towards the centre */
          const d = (an.dir || 1) * 0.9 * FL * (Math.sin(om - 1.7 * an.r) - Math.sin(-1.7 * an.r));
          const rr = an.r * (1 + 0.05 * FL * (Math.sin(2 * om + an.phi) - Math.sin(an.phi)));
          const o = mapUnit({
            ...an,
            r: rr
          }, A.geom, {
            phi: an.phi + d
          });
          bx = toX(o.x + an.jx);
          by = toY(o.y + an.jy);
          bang = m.ang0 + 0.6 * d;
        } else if (an && FL > 0 && an.k === 'tail') {
          const sw = 7 * FL * an.t * (Math.sin(om - 2.2 * an.t) - Math.sin(-2.2 * an.t));
          bx = m.x0 + an.nx * sw;
          by = m.y0 + an.ny * sw;
        } else if (!an && FL > 0) {
          /* shapes with no flow line (letters, loose birds) boil gently in place so the outline holds */
          const f = 0.03,
            ca = Math.cos(om),
            sa = Math.sin(om);
          bx = m.x0 + (noise(m.x0 * f + ca + 10, m.y0 * f + sa) - m.n0a) * 2 * 3.5 * FL;
          by = m.y0 + (noise(m.x0 * f + sa + 40, m.y0 * f - ca + 20) - m.n0b) * 2 * 3.5 * FL;
          bang = m.ang0 + (noise(m.x0 * f * 1.3 + ca + 90, m.y0 * f * 1.3 + sa) - m.n0c) * 1.2 * FL;
        }
        if (!surfM && FL > 0 && !S3) {
          /* every shape gets the starling surge: a density wave runs along the flight direction, birds sway across it and bank */
          const hs = 1 - 0.6 * (c.hold || 0),
            ca = Math.cos(bang),
            sa = Math.sin(bang),
            px = bx - 100,
            py = by - 100,
            sx = (px * ca + py * sa) / 42,
            sy = (-px * sa + py * ca) / 42;
          const sg = 6.5 * FL * hs * (Math.sin(3 * om - TAU * 0.9 * sx) - Math.sin(-TAU * 0.9 * sx)),
            sw = 3 * FL * hs * (Math.sin(4 * om - TAU * 1.3 * sy + m.h2 * TAU) - Math.sin(-TAU * 1.3 * sy + m.h2 * TAU));
          bx += ca * sg - sa * sw;
          by += sa * sg + ca * sw;
          bang += 0.3 * FL * hs * (Math.cos(3 * om - TAU * 0.9 * sx) - Math.cos(-TAU * 0.9 * sx));
        }
        const Xl = bx - 100,
          Yl = by - 100,
          w = (m.h2 + m.h3 - 1) * M.T,
          JA = c.jitter * 1.8 * (0.4 + 1.2 * m.h1);
        const jx = JA * (Math.sin(TAU * (1 + Math.floor(m.h1 * 3)) * ph + m.h2 * TAU) - m.c_j1),
          jy = JA * (Math.sin(TAU * (1 + Math.floor(m.h2 * 3)) * ph + m.h3 * TAU) - m.c_j2),
          jz = JA * (Math.sin(TAU * (1 + Math.floor(m.h3 * 3)) * ph + m.h1 * TAU) - m.c_j3) + dz;
        if (S3) {
          /* 3D flight: each bird is a small flat silhouette with its own heading, wing axis and depth */
          const X = (bx - 100) / 92,
            Y = (by - 100) / 92,
            z0 = m.zs + m.zr * K3.dep + (m.h3 - 0.5) * 0.12 * K3.dep;
          const cth = Math.cos(bang),
            sth = Math.sin(bang),
            p1 = m.h2 * TAU,
            p2 = m.h3 * TAU;
          const e = 0.9 * K3.turn * (Math.sin(om * (1 + Math.floor(m.h1 * 2)) + p1 + 1.7 * m.Xr) - m.c_e),
            ce = Math.cos(e),
            se = Math.sin(e);
          const bk = 0.8 * K3.turn * (Math.sin(2 * om + p2 - 2.1 * m.Yr) - m.c_b),
            cb = Math.cos(bk),
            sb = Math.sin(bk);
          let hx = cth * ce,
            hy = sth * ce,
            hz = se;
          const n1x = -cth * se,
            n1y = -sth * se,
            n1z = ce;
          let wx = -sth * cb + n1x * sb,
            wy = cth * cb + n1y * sb,
            wz = n1z * sb;
          let px = X + jx / 92,
            py = Y + jy / 92,
            pz = z0 + jz / 92;
          if (FL > 0) {
            const hs = 1 - 0.6 * (c.hold || 0);
            const sg = 6.5 * FL * hs / 92 * (Math.sin(3 * om - TAU * 0.9 * m.sx0) - m.c_sg),
              sw = 3 * FL * hs / 92 * (Math.sin(4 * om - TAU * 1.3 * m.sy0 + p1) - m.c_sw);
            px += hx * sg + wx * sw;
            py += hy * sg + wy * sw;
            pz += hz * sg + wz * sw;
          }
          const th = M.th0 + M.tw * px + M.tw2 * px * px,
            ct = Math.cos(th),
            st = Math.sin(th);
          let qy = py * ct - pz * st + M.Ab * (16 / 92) * (Math.sin(2.6 * m.Xr + om + 0.5) - m.c_b1),
            qz = py * st + pz * ct + M.Ab * (25 / 92) * (Math.cos(2.2 * m.Xr + om + 1.3) - m.c_b2);
          const hy2 = hy * ct - hz * st,
            hz2 = hy * st + hz * ct,
            wy2 = wy * ct - wz * st,
            wz2 = wy * st + wz * ct;
          rotAll(px, qy, qz, Q1);
          rotAll(hx, hy2, hz2, Q2);
          rotAll(wx, wy2, wz2, Q3);
          const k = Math.min(2.2, Math.max(0.5, (K3.Dc + z0) / (K3.Dc + Q1[2])));
          x = 100 + Q1[0] * k * 92;
          y = 100 + Q1[1] * k * 92;
          sf = k;
          ang = Math.atan2(Q2[1], Q2[0]);
          mat = [Q2[0], Q2[1], Q3[0], Q3[1]];
          if (far != null) {
            far = Math.min(1, Math.max(0, far + (Q1[2] - z0) * 0.8));
            farSet = true;
          }
        } else if (surfM) {
          x = bx + jx;
          y = by + jy;
          ang = bang;
          sf = sfS;
        } else {
          proj(Xl, Yl, w, jx, jy, jz);
          x = R[0];
          y = R[1];
          sf = R[2];
          const e = 2.5;
          proj(Xl + e * Math.cos(bang), Yl + e * Math.sin(bang), w, jx, jy, jz);
          ang = Math.atan2(R[1] - y, R[0] - x);
        }
        for (const f of fal) {
          const dx = x - f[0],
            dy = y - f[1],
            r2 = dx * dx + dy * dy,
            k = c.strike * env * f[2] * 22 * Math.exp(-r2 / 360) / Math.sqrt(r2 + 1);
          x += dx * k;
          y += dy * k;
        }
      } else if (c.motion === 'turn' && A.surf && m.s3) {
        /* the camera orbits the surface once per cycle; the twist breathes a little */
        const f3 = A.surf,
          yw = f3.yaw + TAU * P * ph,
          kk = f3.K * (1 + 0.25 * s * Math.sin(om));
        const o = f3.proj(m.s3.u, m.s3.v, yw, kk, m.s3.j),
          hd = f3.heading(m.s3.u, m.s3.v, yw, kk, m.s3.j);
        x = toX(o.x);
        y = toY(o.y);
        ang = hd + m.s3.off;
        sf = Math.pow(o.s, f3.dexp) / m.s3.dsc0;
        if (far != null && m.sraw != null && c.depthSrc !== 'layers' && c.depthSrc !== 'direction') {
          const sN = f3.D / (f3.D - 1),
            sF = f3.D / (f3.D + 1);
          far = Math.min(1, Math.max(0, (sN - o.s) / (sN - sF)));
        }
      } else if (c.motion === 'ripple') {
        const phs = TAU * (P * ph - (x * dirx + y * diry) / (c.wave * 184)),
          sn = Math.sin(phs),
          cs = Math.cos(phs),
          amp = 7 * s;
        x += Math.cos(ang) * amp * sn - Math.sin(ang) * amp * 0.5 * cs;
        y += Math.sin(ang) * amp * sn + Math.cos(ang) * amp * 0.5 * cs;
        ang += 0.35 * s * cs;
        sf = 1 + 0.25 * s * sn;
      } else if (c.motion === 'shimmer') {
        const R = 1.3,
          f = 0.022,
          ca = Math.cos(TAU * P * ph) * R,
          sa = Math.sin(TAU * P * ph) * R;
        const nx = noise(x * f + ca + 10, y * f + sa),
          ny = noise(x * f + sa + 40, y * f - ca + 20),
          na = noise(x * f * 1.3 + ca + 90, y * f * 1.3 + sa);
        x += (nx - 0.5) * 2 * 10 * s;
        y += (ny - 0.5) * 2 * 10 * s;
        ang += (na - 0.5) * 1.4 * s;
      } else if (c.motion === 'breathe') {
        const dx0 = x - 100,
          dy0 = y - 100,
          d = Math.hypot(dx0, dy0),
          k = 1 + 0.12 * s * Math.sin(TAU * P * ph - d * 0.03);
        x = 100 + dx0 * k;
        y = 100 + dy0 * k;
        sf = 1 + 0.18 * s * Math.sin(TAU * P * ph - d * 0.03 + 1);
      }
      if (c.wing) {
        const glide = Math.sin(TAU * (ph + m.h2)) > 0.35,
          nb = Math.max(1, Math.round(c.wingRate * c.loop * (0.8 + 0.4 * m.h3)));
        const f = glide ? 1 : 0.55 + 0.45 * Math.cos(TAU * (nb * ph + m.h1));
        if (r.mark === 'bird') sp = Math.max(0.2, m.sp0 * (1 - c.wingAmt * (1 - f)));else ang += (f - 0.78) * 0.5 * c.wingAmt;
      }
      if (far != null && !farSet && !(c.motion === 'turn' && A.surf && m.s3 && m.sraw != null && c.depthSrc !== 'layers' && c.depthSrc !== 'direction')) far = Math.min(1, Math.max(0, far + (1 - sf) * 1.6));
      out.push({
        x,
        y,
        ang,
        mat,
        thick: m.thick * sf,
        len: m.len * sf,
        wd: m.wd * sf,
        em: m.em * sf,
        gid: m.gid,
        sp,
        bk: m.bk,
        op: 1,
        ci: m.ci,
        far
      });
    }
    return out;
  }

  /* Canvas drawing. Shapes are cached as Path2D at a reference size, then placed with a transform. */
  const _bk = [];
  function drawMarks(ctx, marks, o) {
    const z = o.zoom || 1,
      HH = o.H || o.W,
      k = HH / 200 * z,
      offx = o.W / 2 - (o.cx == null ? 100 : o.cx) * k,
      offy = HH / 2 - (o.cy == null ? 100 : o.cy) * k,
      cols = o.cols;
    ctx.globalCompositeOperation = o.blend || 'source-over';
    const nb = cols && cols.length > 1 ? cols.length : 1;
    for (let i = 0; i < nb; i++) {
      if (_bk[i]) _bk[i].length = 0;else _bk[i] = [];
    }
    for (let i = 0; i < marks.length; i++) {
      const m = marks[i];
      if (m.op !== undefined && m.op < 0.02) continue;
      _bk[nb > 1 ? m.ci || 0 : 0].push(m);
    }
    /* paint far to near, so nearer (darker) birds always sit on top of farther (paler) ones */
    const F = o.F,
      order = [];
    if (nb > 1 && F > 1) {
      const nc = Math.ceil(nb / F);
      for (let lv = F - 1; lv >= 0; lv--) for (let c2 = 0; c2 < nc; c2++) {
        const b2 = c2 * F + lv;
        if (b2 < nb) order.push(b2);
      }
    } else for (let b2 = 0; b2 < nb; b2++) order.push(b2);
    for (let oi = 0; oi < order.length; oi++) {
      const bi = order[oi],
        L = _bk[bi];
      if (!L.length) continue;
      ctx.fillStyle = cols ? cols[nb > 1 ? bi : 0] : o.ink;
      for (let j = 0; j < L.length; j++) {
        const m = L[j],
          c = m.mat ? m.mat[0] : Math.cos(m.ang),
          s = m.mat ? m.mat[1] : Math.sin(m.ang),
          c2 = m.mat ? m.mat[2] : -s,
          d2 = m.mat ? m.mat[3] : c;
        let path, sc;
        if (o.customPath) {
          path = o.customPath;
          sc = m.len;
        } else {
          const img = o.customImgs && o.customImgs[cols ? m.ci || 0 : 0];
          if (!img) continue;
          sc = m.len * k;
          ctx.setTransform(c * sc, s * sc, c2 * sc, d2 * sc, m.x * k + offx, m.y * k + offy);
          if (m.op < 1) ctx.globalAlpha = Math.max(0, m.op);
          ctx.drawImage(img, -0.5, -0.5, 1, 1);
          ctx.globalAlpha = 1;
          continue;
        }
        ctx.setTransform(c * sc * k, s * sc * k, c2 * sc * k, d2 * sc * k, m.x * k + offx, m.y * k + offy);
        if (m.op !== undefined && m.op < 1) {
          ctx.globalAlpha = Math.max(0, m.op);
          ctx.fill(path);
          ctx.globalAlpha = 1;
        } else ctx.fill(path);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
  }
  /*GEN-END*/

  /* ---------- UI ---------- */

  /* ---- ISTP27 hero murmuration: Brand version settings ---- */
  var FLOCK = {
    size: 1.15,
    x: 0.73,
    y: 0.56
  };
  var cfg = {
    "C": {
      "motion": "murmur",
      "cycles": 1,
      "strength": 1,
      "wave": 0.8,
      "dir": 25,
      "twist": 0.4,
      "fold": 0.28,
      "yaw": 0.4,
      "bend": 0.7,
      "persp": 0.6,
      "depth": 0.7,
      "jitter": 1,
      "strike": 0,
      "flow": 1.1,
      "hold": 0,
      "orbit": 1,
      "swarm": 0.7,
      "wing": true,
      "wingAmt": 0.7,
      "wingRate": 3.5,
      "loop": 12,
      "seed": 7,
      "depthSrc": "auto",
      "space": "3d",
      "depth3": 0.85,
      "cam3": 0.55,
      "turn3": 0.75
    },
    "cols": ["#006b7e", "#006375", "#005b6c", "#005462", "#004c59", "#004450", "#003c47", "#00343e"],
    "F": 8,
    "zoom": 0.8,
    "pan": {
      "x": 0,
      "y": 0
    },
    "P": {
      "layout": "density",
      "form": "silk",
      "mark": "custom",
      "rows": 9,
      "gap": 0.35,
      "weight": 0.55,
      "fan": 0.45,
      "loose": 0.1,
      "strays": 0.3,
      "count": 1800,
      "size": 1.5,
      "_prevSize": 1,
      "core": 0.2,
      "soft": 0.5,
      "crease": 0.55,
      "align": 0.7,
      "flap": 0.5,
      "stretch": 1.6,
      "taper": 0.35,
      "curl": 0.35,
      "vary": 0.3,
      "fw": 1,
      "rt": 0.5,
      "colourMode": "single",
      "palette": ["#284B74", "#277A80", "#684C78", "#BD4A58"],
      "colourMix": 0.45,
      "colourPattern": "patches",
      "frame": 1.7778,
      "bgMode": "gradient",
      "gradStops": ["#11499E", "#394B9B", "#564C96", "#814C86", "#BD3C60"],
      "bgAngle": 241,
      "blend": "screen",
      "brand": true,
      "depthTone": 0.6,
      "depthSrc": "auto",
      "depthAngle": -90,
      "depthSize": 0.3,
      "hole": 0.62,
      "eoff": 0.2,
      "eang": 152,
      "even": 0,
      "gradAngle": -35,
      "palEff": ["#284B74", "#277A80", "#684C78", "#BD4A58"],
      "yaw": 30,
      "pitch": 20,
      "roll": -15,
      "twist3": 1,
      "dexp": 1.2,
      "pr": 0.6,
      "grad": 0,
      "waist": 0,
      "shapeText": "T",
      "shapeFont": "grotesk",
      "dataOn": false,
      "teachers": 565500,
      "per": 100,
      "lockCount": false,
      "seed": 7,
      "galleryBase": 7,
      "target": 320,
      "minPx": 2,
      "simplify": true,
      "ink": "#006b7e",
      "bg": "#ECEAE6",
      "transparent": false,
      "text": "starling",
      "font": "grotesk",
      "letterOrder": "shuffle",
      "glyphs": [{
        "id": "g73",
        "w": 443,
        "h": 564
      }, {
        "id": "g74",
        "w": 308,
        "h": 683
      }, {
        "id": "g61",
        "w": 454,
        "h": 565
      }, {
        "id": "g72",
        "w": 292,
        "h": 554
      }, {
        "id": "g6c",
        "w": 106,
        "h": 728
      }, {
        "id": "g69",
        "w": 134,
        "h": 756
      }, {
        "id": "g6e",
        "w": 455,
        "h": 553
      }, {
        "id": "g67",
        "w": 499,
        "h": 769
      }],
      "zoomS": 1,
      "zoomA": 0.8,
      "panS": {
        "x": 0,
        "y": 0
      },
      "panA": {
        "x": 0,
        "y": 0
      },
      "customOk": true,
      "customK": 0.02288329519450801,
      "customCx": 34.75,
      "customCy": 35.5,
      "customRot": 0,
      "customFlip": false
    },
    "arrow": {
      "d": "M13.5,17.2l21.4,18.7-22,17.9c16.2-7.8,30.7-13.8,43.7-18-12.8-4.5-27.1-10.7-43.2-18.6Z",
      "k": 0.02288329519450801,
      "rot": 0}
  };
  function setup(hero) {
    const cv = hero.querySelector('.page-hero__flock');
    const box = hero.querySelector('.page-hero__murmur');
    const btn = hero.querySelector('.page-hero__motion');
    if (!cv || !cv.getContext || !box) return;
    const ctx = cv.getContext('2d');
    if (!ctx || typeof Path2D === 'undefined' || typeof DOMMatrix === 'undefined') return;
    const label = btn && btn.querySelector('.page-hero__motion-label');
    const icon = btn && btn.querySelector('svg');
    const A = cfg.arrow;
    const mx = new DOMMatrix().rotate(A.rot).scale(1, 1).scale(A.k).translate(-34.75, -35.5);
    const arrow = new Path2D();
    arrow.addPath(new Path2D(A.d), mx);
    const r = build(cfg.P, cfg.P.seed);
    animInit(r);
    const F = cfg.F;
    const cols = cfg.cols;
    const key = (ci, far) => (ci || 0) * F + (Math.round(Math.min(1, Math.max(0, far == null ? 0 : far)) * (F - 1)) );
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let running = !reduce,
      ph = 0,
      last = 0,
      raf = 0,
      onScreen = true,
      scale = 1,
      ema = 8,
      cool = 0;
    function draw() {
      const dpr = Math.min(2, window.devicePixelRatio || 1) * scale;
      const hr = hero.getBoundingClientRect();
      const br = box.getBoundingClientRect();
      const w = Math.max(1, Math.round(hr.width * dpr));
      const h = Math.max(1, Math.round(hr.height * dpr));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      /* desktop: the flock breaks out of the right-hand column and bleeds off the hero's edges, clear of the text.
         small screens: it sits below the buttons, as wide as the screen allows. */
      let S, bx, by;
      if (hr.width >= 1000) {
        S = hr.height * FLOCK.size * dpr;
        bx = hr.width * FLOCK.x * dpr;
        by = hr.height * FLOCK.y * dpr;
      } else {
        S = Math.min(br.width * 1.3, br.height * 1.35) * dpr;
        bx = (br.left - hr.left + br.width / 2) * dpr;
        by = (br.top - hr.top + br.height / 2) * dpr;
      }
      const z = cfg.zoom * S / h,
        k = h / 200 * z;
      const marks = frameMarks(r, cfg.C, ph);
      for (let i = 0; i < marks.length; i++) marks[i].ci = key(marks[i].ci, marks[i].far);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawMarks(ctx, marks, {
        W: w,
        H: h,
        ink: cfg.P.ink,
        customPath: arrow,
        curl: cfg.P.curl,
        cols,
        F,
        zoom: z,
        cx: 100 - cfg.pan.x - (bx - w / 2) / k,
        cy: 100 - cfg.pan.y - (by - h / 2) / k
      });
    }
    function tick(now) {
      raf = 0;
      if (!running || !onScreen || document.hidden) {
        last = 0;
        return;
      }
      if (last) ph = (ph + (now - last) / 1000 / (cfg.C.loop || 12)) % 1;
      last = now;
      const t = performance.now();
      draw();
      ema = ema * 0.9 + (performance.now() - t) * 0.1;
      /* adaptive resolution: drop the canvas scale if frames are slow, restore it when they're fast */
      if (++cool > 40) {
        if (ema > 14 && scale > 0.5) {
          scale = Math.max(0.5, scale - 0.1);
          cool = 0;
        } else if (ema < 6 && scale < 1) {
          scale = Math.min(1, scale + 0.1);
          cool = 0;
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function go() {
      if (running && onScreen && !document.hidden && !raf) raf = requestAnimationFrame(tick);
    }
    function setState() {
      if (!btn) return;
      if (label) label.textContent = running ? 'Pause animation' : 'Play animation';
      if (icon) icon.innerHTML = running ? '<rect x="2" y="1" width="3.5" height="12" fill="currentColor"/><rect x="8.5" y="1" width="3.5" height="12" fill="currentColor"/>' : '<path d="M3 1l10 6-10 6z" fill="currentColor"/>';
    }
    if (btn) btn.addEventListener('click', () => {
      running = !running;
      setState();
      last = 0;
      go();
    });
    window.addEventListener('resize', () => {
      if (!running || !onScreen) draw();
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(e => {
      onScreen = e[0].isIntersecting;
      go();
    }).observe(cv);
    document.addEventListener('visibilitychange', () => {
      last = 0;
      go();
    });
    draw();
    setState();
    go();
  }
  function init() {
    document.querySelectorAll('[data-murmuration]').forEach(setup);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);else init();

})();
//# sourceMappingURL=murmuration.js.map
