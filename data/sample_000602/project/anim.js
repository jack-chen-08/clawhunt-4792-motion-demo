/* ============================================================================
   sample_000602 · Geometric System — "SHAPE GRID 02"
   程序化动效（Code to Video）· Canvas 2D · 1920×1080 · 30fps · 12.0s
   状态为时间 t 的纯函数（seekFrames(i)），逐帧确定性可重放。
   ========================================================================== */
(() => {
  'use strict';

  const CONFIG = {
    W: 1920, H: 1080, FPS: 30, DURATION: 12.0,
    bg: '#F1EBDF', ink: '#17140F', accent: '#DE4A26', ochre: '#C6952C',
    olive: '#6B7A48', sand: '#E3D8C2',
    margin: 120, cols: 8, rows: 4,
    cellMs: 1500,          // 单个形状的驻留时长（毫秒）
    grain: 0.04
  };

  const cv = document.getElementById('stage');
  const ctx = cv.getContext('2d');
  const W = CONFIG.W, H = CONFIG.H;
  const PAD = CONFIG.margin;
  const GRID_W = W - PAD * 2, GRID_H = H - PAD * 2 - 90;
  const CW = GRID_W / CONFIG.cols, CH = GRID_H / CONFIG.rows;

  const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
  const prog = (t, t0, d) => clamp01((t - t0) / d);
  const easeOutCubic = p => 1 - Math.pow(1 - p, 3);
  const easeInOutCubic = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const easeOutExpo = p => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
  const easeInCubic = p => p * p * p;
  const font = (s, wgt = 700) => `${wgt} ${s}px "Noto Sans CJK SC", "DejaVu Sans", sans-serif`;

  // ---------------------------------------------------------------- 形状
  function shape(kind, cx, cy, r, color, alpha, rot) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    if (kind === 0) {                       // 方块
      ctx.fillRect(-r, -r, r * 2, r * 2);
    } else if (kind === 1) {                // 圆
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 2) {                // 四分之一圆
      ctx.beginPath(); ctx.moveTo(-r, -r); ctx.arc(-r, -r, r * 2, 0, Math.PI / 2); ctx.closePath(); ctx.fill();
    } else if (kind === 3) {                // 三角
      ctx.beginPath(); ctx.moveTo(0, -r * 1.15); ctx.lineTo(r * 1.05, r * 0.9); ctx.lineTo(-r * 1.05, r * 0.9);
      ctx.closePath(); ctx.fill();
    } else {                                 // 半圆
      ctx.beginPath(); ctx.arc(0, r * 0.35, r, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  const COLORS = [CONFIG.ink, CONFIG.accent, CONFIG.olive, CONFIG.ochre, CONFIG.ink, CONFIG.accent];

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
    const rnd = mulberry32(2000003 + frameIdx * 7919);
    ctx.save();
    ctx.globalAlpha = CONFIG.grain;
    ctx.fillStyle = '#1a1408';
    for (let i = 0; i < 2600; i++) ctx.fillRect(rnd() * W, rnd() * H, rnd() * 1.6 + 0.4, rnd() * 1.6 + 0.4);
    ctx.restore();
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,28,12,0.16)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  // ---------------------------------------------------------------- 场景
  function draw(t, frameIdx) {
    ctx.fillStyle = CONFIG.bg;
    ctx.fillRect(0, 0, W, H);

    const pOut = easeInOutCubic(prog(t, 7.4, 0.9));        // 7.4s 起整体收束
    const pHead = easeOutCubic(prog(t, 0.1, 0.8));

    // 页眉
    ctx.save();
    ctx.globalAlpha = pHead;
    ctx.fillStyle = CONFIG.ink;
    ctx.font = font(26, 700);
    ctx.fillText('02 — SHAPE SYSTEM', PAD, 104);
    ctx.font = font(26, 400);
    ctx.textAlign = 'right';
    ctx.fillText('8 × 4 · MODULAR GRID', W - PAD, 104);
    ctx.restore();

    // 扫描光带：沿对角线移动的暖色块
    const sweepP = easeInOutCubic(((t * 0.20) % 1));
    const sweepPos = -0.25 + 1.5 * sweepP;

    for (let cy = 0; cy < CONFIG.rows; cy++) {
      for (let cx = 0; cx < CONFIG.cols; cx++) {
        const x = PAD + cx * CW, y = 150 + cy * CH;
        const idx = cx + cy * CONFIG.cols;
        const diag = (cx / (CONFIG.cols - 1) + cy / (CONFIG.rows - 1)) / 2;
        const pIn = easeOutExpo(prog(t, 0.15 + diag * 0.85, 0.75));
        const pGrid = easeOutCubic(prog(t, 0.1 + diag * 0.6, 0.9));
        const pCollapse = easeInOutCubic(prog(t, 7.5 + diag * 0.35, 0.75));
        const visible = pIn * (1 - pCollapse);

        // 单元格细线
        ctx.save();
        ctx.globalAlpha = 0.16 * pGrid * (1 - pCollapse);
        ctx.strokeStyle = CONFIG.ink;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 0.75, y + 0.75, CW - 1.5, CH - 1.5);
        ctx.restore();

        if (visible <= 0.002) continue;

        // 背景高亮（被光带扫过）
        const band = clamp01(1 - Math.abs(diag - sweepPos) / 0.14);
        if (band > 0.01) {
          ctx.save();
          ctx.globalAlpha = 0.55 * band * visible;
          ctx.fillStyle = CONFIG.sand;
          ctx.fillRect(x + 6, y + 6, CW - 12, CH - 12);
          ctx.restore();
        }

        // 形状序列：每 cellMs 切换一次，切换时缩放交叉
        const tt = t * 1000 / CONFIG.cellMs + cx * 0.13 + cy * 0.21;
        const k = Math.floor(tt), phase = tt - k;
        const r = Math.min(CW, CH) * 0.30;
        const cxm = x + CW / 2, cym = y + CH / 2;
        const colA = COLORS[(k + cx + cy) % COLORS.length];
        const colB = COLORS[(k + 1 + cx + cy) % COLORS.length];
        const rot = (t * 0.35 + idx * 0.3) * (1 + (k % 2));
        const sc = 1 - pCollapse * 0.15;

        if (phase < 0.14) {
          // 出场旧形状
          const q = phase / 0.14;
          shape(((k - 1) % 5 + 5) % 5, cxm, cym, r * (1 - easeInCubic(q)) * pIn, colA, visible * (1 - q), -rot);
          // 入场新形状
          shape(((k % 5) + 5) % 5, cxm, cym, r * easeOutCubic(q) * pIn * sc, colB, visible * q, rot);
        } else {
          const q = easeOutCubic((phase - 0.14) / 0.86);
          shape(((k % 5) + 5) % 5, cxm, cym, r * (0.92 + 0.08 * q) * pIn * sc, colB, visible, rot);
        }

        // 角落编号
        ctx.save();
        ctx.globalAlpha = 0.35 * visible;
        ctx.fillStyle = CONFIG.ink;
        ctx.font = font(18, 400);
        ctx.fillText(String(idx + 1).padStart(2, '0'), x + 14, y + 28);
        ctx.restore();
      }
    }

    // 收束后的落版：中心圆形标记 + 标题
    const pLock = easeOutExpo(prog(t, 8.15, 1.1));
    if (pLock > 0.001) {
      const cx = W / 2, cy = 470;
      const R = 150 * pLock;
      ctx.save();
      ctx.globalAlpha = pLock;
      ctx.fillStyle = CONFIG.accent;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = CONFIG.bg;
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = CONFIG.ink;
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      const pT = easeOutExpo(prog(t, 8.75, 1.0));
      ctx.save();
      ctx.globalAlpha = pT;
      ctx.fillStyle = CONFIG.ink;
      ctx.font = font(72, 700);
      ctx.textAlign = 'center';
      ctx.fillText('SHAPE SYSTEM 02', W / 2, 760 + (1 - pT) * 30);
      ctx.font = font(30, 400);
      ctx.fillStyle = 'rgba(23,20,15,0.65)';
      ctx.fillText('8×4 模块网格 · 形状轮转 · 对角线扫描', W / 2, 820 + (1 - pT) * 30);
      ctx.restore();
    }

    // 页脚
    const pFoot = easeInOutCubic(prog(t, 9.6, 1.0));
    if (pFoot > 0.001) {
      ctx.save();
      ctx.globalAlpha = 0.55 * pFoot;
      ctx.fillStyle = CONFIG.ink;
      ctx.fillRect(PAD, H - 108, (W - PAD * 2) * pFoot, 2);
      ctx.globalAlpha = pFoot;
      ctx.font = font(26, 400);
      ctx.fillText('sample_000602 · motiongraph_code2video_demo', PAD, H - 66);
      ctx.textAlign = 'right';
      ctx.fillText('1920×1080 · 30 fps · 12.0 s', W - PAD, H - 66);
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
