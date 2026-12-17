/* ============================================================================
   sample_000601 · Kinetic Typography — "MOTION / GRAPH"
   程序化动效（Code to Video）· Canvas 2D · 1920×1080 · 30fps · 14.0s
   ----------------------------------------------------------------------------
   设计：所有状态都是时间 t 的纯函数（seek(t)），没有 rand()/Date/requestAnimationFrame
   依赖 → 每一帧可被确定性地重放，视频结果与代码 1:1 对应。
   参数集中在 CONFIG 里；改 CONFIG 即可派生新作品（但要改配色/文案/编排，
   仅换种子或颜色不算新作品——见 README 的多样性说明）。
   ========================================================================== */
(() => {
  'use strict';

  const CONFIG = {
    W: 1920, H: 1080, FPS: 30, DURATION: 14.0,
    bg: '#F6F0E5', ink: '#15120E', accent: '#DE4A26', gold: '#C6952C',
    margin: 120,
    word1: 'MOTION', word2: 'GRAPH',
    wordSize: 300, wordTracking: -8, wordBaseline: 690,
    grain: 0.045
  };

  const cv = document.getElementById('stage');
  const ctx = cv.getContext('2d');
  const W = CONFIG.W, H = CONFIG.H;

  // ---- 缓动 --------------------------------------------------------------
  const easeOutExpo = p => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
  const easeOutCubic = p => 1 - Math.pow(1 - p, 3);
  const easeInOutCubic = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
  const prog = (t, t0, dur) => clamp01((t - t0) / dur);

  // ---- 排版助手 ----------------------------------------------------------
  function font(size, weight = 700, cjk = false) {
    return `${weight} ${size}px ${cjk ? '"Noto Sans CJK SC",' : ''} "Noto Sans CJK SC", "DejaVu Sans", sans-serif`;
  }
  function textWidth(s, f) {
    ctx.font = f;
    return ctx.measureText(s).width;
  }

  /** 逐字从遮罩中升起/降落；dir = -1 向上进入，+1 向下进入 */
  function maskedWord(word, t, t0, opt = {}) {
    const o = Object.assign({
      size: CONFIG.wordSize, tracking: CONFIG.wordTracking, baseline: CONFIG.wordBaseline,
      color: CONFIG.ink, weight: 700, stagger: 0.085, dur: 0.95, dir: 1,
      exitT: Infinity, exitDur: 0.55, exitDir: -1, cjk: false, x: CONFIG.margin
    }, opt);
    const f = font(o.size, o.weight, o.cjk);
    ctx.font = f;
    ctx.fillStyle = o.color;
    ctx.textBaseline = 'alphabetic';
    let x = o.x;
    const maskTop = o.baseline - o.size * 0.95;
    const maskH = o.size * 1.32;
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      const w = ctx.measureText(ch).width;
      const pin = easeOutExpo(prog(t, t0 + i * o.stagger, o.dur));
      const pout = clamp01((t - (o.exitT + i * o.stagger)) / o.exitDur);
      const inD = o.dir * (1 - pin);
      const outD = o.exitDir * easeInOutCubic(pout);
      const off = (o.dir === -1 ? 0 : 1) * 0 + inD * 1.0 + outD * 1.0;
      if (pin > 0 && pout < 1) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 20, maskTop, w + 40, maskH);
        ctx.clip();
        ctx.fillText(ch, x, o.baseline + off * o.size * 1.05);
        ctx.restore();
      }
      x += w + o.tracking;
    }
    return x;
  }

  // ---- 颗粒（确定性 LCG，按帧号播种）--------------------------------------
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
    const rnd = mulberry32(1000003 + frameIdx * 7919);
    ctx.save();
    ctx.globalAlpha = CONFIG.grain;
    ctx.fillStyle = '#1a1408';
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * W, y = rnd() * H, r = rnd() * 1.6 + 0.4;
      ctx.fillRect(x, y, r, r);
    }
    ctx.restore();
    // 轻晕影
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(40,28,12,0.18)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // ---- 场景 --------------------------------------------------------------
  function draw(t, frameIdx) {
    ctx.fillStyle = CONFIG.bg;
    ctx.fillRect(0, 0, W, H);

    // 0.0–1.2  三根竖向细线淡入（版式骨架）
    const pGuide = easeOutCubic(prog(t, 0.0, 1.2));
    ctx.save();
    ctx.globalAlpha = 0.16 * pGuide;
    ctx.strokeStyle = '#15120E';
    ctx.lineWidth = 2;
    [CONFIG.margin, W / 2, W - CONFIG.margin].forEach(x => {
      const len = H * pGuide;
      ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 60 + len); ctx.stroke();
    });
    ctx.restore();

    // 0.3–1.1  顶部小标
    const pLabel = easeOutCubic(prog(t, 0.12, 0.9));
    ctx.save();
    ctx.globalAlpha = pLabel;
    ctx.fillStyle = CONFIG.ink;
    ctx.font = font(26, 700);
    ctx.fillText('01 — KINETIC TYPE', CONFIG.margin, 116);
    ctx.font = font(26, 400);
    ctx.textAlign = 'right';
    ctx.fillText('CODE → MOTION → VIDEO', W - CONFIG.margin, 116);
    ctx.restore();

    // 3.6–4.4  MOTION 逐字上滑出场（错峰）
    // 0.55–5.2  MOTION 逐字升起
    // 4.15–5.1  GRAPH 逐字升起
    maskedWord(CONFIG.word1, t, 0.55, {
      exitT: 3.45, exitDir: -1, exitDur: 0.45, stagger: 0.075
    });
    maskedWord(CONFIG.word2, t, 4.55, {
      exitT: 7.55, exitDir: -1, exitDur: 0.45, stagger: 0.075
    });

    // 橙色下划线：进入时从左长出，出场时向右收回
    const b1 = easeOutExpo(prog(t, 2.05, 0.85)) * easeInOutCubic(1 - prog(t, 3.65, 0.45));
    if (b1 > 0.001) {
      ctx.fillStyle = CONFIG.accent;
      ctx.fillRect(CONFIG.margin, CONFIG.wordBaseline + 34, 760 * b1, 18);
    }
    const b2 = easeOutExpo(prog(t, 5.95, 0.85)) * easeInOutCubic(1 - prog(t, 7.7, 0.45));
    if (b2 > 0.001) {
      ctx.fillStyle = CONFIG.accent;
      ctx.fillRect(CONFIG.margin, CONFIG.wordBaseline + 34, 640 * b2, 18);
    }

    // 6.4–7.4  副标（中英）逐字淡入
    const sub = '程序化排版 · 逐帧可控';
    const fSub = font(44, 400, true);
    ctx.font = fSub;
    ctx.fillStyle = CONFIG.ink;
    let sx = CONFIG.margin;
    for (let i = 0; i < sub.length; i++) {
      const a = easeOutCubic(prog(t, 6.45 + i * 0.055, 0.5)) * (1 - prog(t, 7.9, 0.4));
      const w = ctx.measureText(sub[i]).width;
      if (a > 0.001) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillText(sub[i], sx, CONFIG.wordBaseline + 118 + (1 - a) * 16);
        ctx.restore();
      }
      sx += w;
    }

    // 8.5–14.0  段落三：编号条目 + 右上一个橙色弧
    const lines = [
      ['01', '程序化生成', 'code-generated, 无手绘关键帧'],
      ['02', '逐帧可控', 'virtual clock: seek(t), 可位精确重放'],
      ['03', '规格可验', '1920×1080 / 30fps / 14.0s / H.264']
    ];
    const t0s = [8.95, 9.65, 10.35];
    // 右上橙色弧：缓慢扫过
    const pArc = easeInOutCubic(prog(t, 8.3, 1.6));
    if (pArc > 0.001) {
      ctx.save();
      ctx.strokeStyle = CONFIG.accent;
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(W - 380, 360, 190, -Math.PI * 0.55, -Math.PI * 0.55 + Math.PI * 1.35 * pArc);
      ctx.stroke();
      ctx.restore();
    }
    const pArc2 = easeInOutCubic(prog(t, 10.0, 1.4));
    if (pArc2 > 0.001) {
      ctx.save();
      ctx.strokeStyle = CONFIG.gold;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(W - 380, 360, 128, Math.PI * 0.45, Math.PI * 0.45 + Math.PI * 1.1 * pArc2);
      ctx.stroke();
      ctx.restore();
    }

    lines.forEach((ln, i) => {
      const p = easeOutExpo(prog(t, t0s[i], 0.9));
      const y = 250 + i * 150;
      if (p <= 0.001) return;
      // 分隔线从左划出
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = CONFIG.ink;
      ctx.fillRect(CONFIG.margin, y - 62, (W - CONFIG.margin * 2) * easeOutCubic(prog(t, t0s[i], 1.1)), 2);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.rect(CONFIG.margin - 10, y - 84, W, 130);
      ctx.clip();
      const off = (1 - p) * 96;
      ctx.fillStyle = CONFIG.accent;
      ctx.font = font(70, 700);
      ctx.fillText(ln[0], CONFIG.margin, y + off);
      ctx.fillStyle = CONFIG.ink;
      ctx.font = font(70, 700, true);
      ctx.fillText(ln[1], CONFIG.margin + 130, y + off);
      ctx.font = font(34, 400);
      ctx.fillStyle = 'rgba(21,18,14,0.62)';
      ctx.fillText(ln[2], CONFIG.margin + 520, y + off - 4);
      ctx.restore();
    });

    // 11.2–12.6 底部细线扫过 + 编号小标
    const pFoot = easeInOutCubic(prog(t, 11.4, 1.3));
    if (pFoot > 0.001) {
      ctx.fillStyle = CONFIG.ink;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(CONFIG.margin, H - 118, (W - CONFIG.margin * 2) * pFoot, 2);
      ctx.globalAlpha = 1;
      ctx.font = font(26, 400);
      ctx.fillText('sample_000601 · motiongraph_code2video_demo', CONFIG.margin, H - 76);
      ctx.textAlign = 'right';
      ctx.fillText('1920×1080 · 30 fps', W - CONFIG.margin, H - 76);
      ctx.textAlign = 'left';
    }

    grain(frameIdx);
  }

  // ---- 时间轴接口 ---------------------------------------------------------
  window.DURATION = CONFIG.DURATION;
  window.FPS = CONFIG.FPS;
  window.seek = function (t) {
    const f = Math.round(t * CONFIG.FPS);
    draw(t, f);
  };
  window.seekFrames = function (i) { draw(i / CONFIG.FPS, i); };

  // 直接打开时按实时播放（渲染脚本则只调 seekFrames）
  const params = new URLSearchParams(location.search);
  if (params.get('render') === '1') {
    window.seekFrames(0);
  } else {
    const t0 = performance.now();
    const loop = now => {
      const t = ((now - t0) / 1000) % CONFIG.DURATION;
      window.seek(t);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
