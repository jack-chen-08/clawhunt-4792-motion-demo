/* ============================================================================
   sample_000603 · Isometric Field — "ISO WAVE 03"
   程序化动效（Code to Video）· Canvas 2D · 1920×1080 · 30fps · 14.0s
   等距（2:1）立方体阵列 + 行波 + 配色轮转；末段整体落平并落版。
   状态为时间 t 的纯函数（seekFrames(i)），逐帧确定性可重放。
   ========================================================================== */
(() => {
  'use strict';

  const CONFIG = {
    W: 1920, H: 1080, FPS: 30, DURATION: 14.0,
    bg: '#EFE7DA', ink: '#17140F',
    palette: ['#DE4A26', '#C6952C', '#6B7A48', '#2E3A46', '#B4552F', '#8C9A5B'],
    N: 13, hw: 54, hh: 27,
    center: { x: 960, y: 470 },
    base: 22, amp: 78, waveSpeed: 1.7,
    grain: 0.04
  };

  const cv = document.getElementById('stage');
  const ctx = cv.getContext('2d');
  const W = CONFIG.W, H = CONFIG.H;

  const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
  const prog = (t, t0, d) => clamp01((t - t0) / d);
  const easeOutCubic = p => 1 - Math.pow(1 - p, 3);
  const easeInOutCubic = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const easeOutExpo = p => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
  const font = (s, wgt = 700) => `${wgt} ${s}px "Noto Sans CJK SC", "DejaVu Sans", sans-serif`;

  // 颜色明暗调整（同色系三面）
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(v + k * 255)));
    r = f(r); g = f(g); b = f(b);
    return `rgb(${r},${g},${b})`;
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function grain(frameIdx) {
    if (!CONFIG.grain) return;
    const rnd = mulberry32(3000003 + frameIdx * 7919);
    ctx.save();
    ctx.globalAlpha = CONFIG.grain;
    ctx.fillStyle = '#1a1408';
    for (let i = 0; i < 2600; i++) ctx.fillRect(rnd() * W, rnd() * H, rnd() * 1.6 + 0.4, rnd() * 1.6 + 0.4);
    ctx.restore();
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,28,12,0.16)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function cube(sx, sy, height, hex, alpha) {
    const { hw, hh } = CONFIG;
    const top = sy - height;
    ctx.save();
    ctx.globalAlpha = alpha;
    // 左面
    ctx.fillStyle = shade(hex, -0.14);
    ctx.beginPath();
    ctx.moveTo(sx - hw, top);
    ctx.lineTo(sx, top + hh);
    ctx.lineTo(sx, sy + hh);
    ctx.lineTo(sx - hw, sy);
    ctx.closePath(); ctx.fill();
    // 右面
    ctx.fillStyle = shade(hex, -0.30);
    ctx.beginPath();
    ctx.moveTo(sx + hw, top);
    ctx.lineTo(sx, top + hh);
    ctx.lineTo(sx, sy + hh);
    ctx.lineTo(sx + hw, sy);
    ctx.closePath(); ctx.fill();
    // 顶面
    ctx.fillStyle = shade(hex, 0.16);
    ctx.beginPath();
    ctx.moveTo(sx, top - hh);
    ctx.lineTo(sx + hw, top);
    ctx.lineTo(sx, top + hh);
    ctx.lineTo(sx - hw, top);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function draw(t, frameIdx) {
    ctx.fillStyle = CONFIG.bg;
    ctx.fillRect(0, 0, W, H);

    const N = CONFIG.N;
    const pEnter = easeOutExpo(prog(t, 0.0, 1.4));          // 入场：整体高度从 0 长出
    const pFlat = easeInOutCubic(prog(t, 9.6, 2.2));        // 9.6s 起整体落平
    const drift = Math.sin(t * 0.22) * 46;                   // 轻微横向漂移
    const ampEnv = (0.35 + 0.65 * easeInOutCubic(prog(t, 0.6, 2.0))) * (1 - pFlat);
    const colPhase = t * 0.9;

    // 立方体：从后往前画（按 i+j 排序）
    const order = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) order.push([i + j, i, j]);
    order.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

    for (const [, i, j] of order) {
      const sx = CONFIG.center.x + (i - j) * CONFIG.hw + drift;
      const sy = CONFIG.center.y + (i + j - (N - 1)) * CONFIG.hh;
      // 入场波纹：按 (i+j) 顺序逐个长出
      const pIn = easeOutExpo(prog(t, (i + j) * 0.045, 0.85));
      if (pIn <= 0.001) continue;
      const wave = Math.sin(i * 0.52 + j * 0.41 - t * CONFIG.waveSpeed);
      let h = CONFIG.base + CONFIG.amp * ampEnv * (0.5 + 0.5 * wave);
      h += 120 * (1 - pIn);                                  // 入场时从高处落下
      h = Math.max(6, h * (1 - 0.86 * pFlat));
      const ci = (Math.floor(colPhase + (i - j) * 0.22) % CONFIG.palette.length + CONFIG.palette.length) % CONFIG.palette.length;
      const hex = pFlat > 0.65 ? CONFIG.ink : CONFIG.palette[ci];
      const alpha = easeOutCubic(pIn) * (1 - 0.94 * easeInOutCubic(prog(t, 10.3, 2.0)));
      cube(sx, sy, h, hex, alpha);
    }

    // 页眉
    ctx.save();
    ctx.globalAlpha = easeOutCubic(prog(t, 0.15, 0.9));
    ctx.fillStyle = CONFIG.ink;
    ctx.font = font(26, 700);
    ctx.fillText('03 — ISOMETRIC FIELD', 120, 104);
    ctx.font = font(26, 400);
    ctx.textAlign = 'right';
    ctx.fillText('13 × 13 · 2:1 ISO · HEIGHT FIELD', W - 120, 104);
    ctx.restore();

    // 落版文字
    const pT = easeOutExpo(prog(t, 11.0, 1.1));
    if (pT > 0.001) {
      ctx.save();
      // 落版底衬：柔化背景网格，保证副标小字可读
      ctx.filter = 'blur(22px)';
      ctx.globalAlpha = 0.92 * pT;
      ctx.fillStyle = CONFIG.bg;
      ctx.fillRect(W / 2 - 620, 520, 1240, 230);
      ctx.filter = 'none';
      ctx.globalAlpha = pT;
      ctx.textAlign = 'center';
      ctx.fillStyle = CONFIG.ink;
      ctx.font = font(96, 700);
      ctx.fillText('ISO WAVE 03', W / 2, 612 + (1 - pT) * 34);
      ctx.font = font(32, 400);
      ctx.fillStyle = 'rgba(23,20,15,0.68)';
      ctx.fillText('13×13 等距立方体 · 行波起伏 · 配色轮转 · 末段落平', W / 2, 676 + (1 - pT) * 34);
      ctx.restore();
    }

    // 页脚
    const pFoot = easeInOutCubic(prog(t, 11.9, 1.0));
    if (pFoot > 0.001) {
      ctx.save();
      ctx.globalAlpha = 0.55 * pFoot;
      ctx.fillStyle = CONFIG.ink;
      ctx.fillRect(120, H - 108, (W - 240) * pFoot, 2);
      ctx.globalAlpha = pFoot;
      ctx.font = font(26, 400);
      ctx.fillText('sample_000603 · motiongraph_code2video_demo', 120, H - 66);
      ctx.textAlign = 'right';
      ctx.fillText('1920×1080 · 30 fps · 14.0 s', W - 120, H - 66);
      ctx.restore();
    }

    grain(frameIdx);
  }

  window.DURATION = CONFIG.DURATION;
  window.FPS = CONFIG.FPS;
  window.seek = t => draw(t, Math.round(t * CONFIG.FPS));
  window.seekFrames = i => draw(i / CONFIG.FPS, i);

  const params = new URLSearchParams(location.search);
  if (params.get('render') === '1') {
    window.seekFrames(0);
  } else {
    const t0 = performance.now();
    const loop = now => { window.seek(((now - t0) / 1000) % CONFIG.DURATION); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
})();
