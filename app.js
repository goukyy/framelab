/* FrameLab v0.8.1 — 取景 / 场景智能引导 / 人工指定 / 自拍构图 / 成片 / 台账 / 三语 / 原生壳桥接
   画面分析全部在本机 Canvas 完成，不上传、不请求任何外部接口。
   设备相关能力统一委托给 device.js，机型差异不散落到业务代码。
   v0.5 增加摄像头会话恢复（切前台 / 重启后自动重连）与成片自动保存。
   v0.6 通过 window.FrameLabNative 对接安卓 APK：成片直写系统相册、
   隐藏安装入口、回前台重连摄像头。浏览器里没有这个对象，仍走 PWA 路径。
   v0.7 默认专注取景：功能收进顶部下拉抽屉（可一键回到完整面板，不删功能）；
   目标提示由人形轮廓改为圆形目标圈，减少取景时的视觉干扰。
   SPDX-License-Identifier: MIT */
(() => {
'use strict';

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt2 = n => String(Math.round(n)).padStart(2, '0');
const I = window.I18N;
const DEV = window.FrameLabDevice;
const t = I.t, d = I.d;
const locDate = ts => new Date(ts).toLocaleString(I.locale);
/* 设备 label / 诊断文案可能来自系统 API，一律转义后再进 innerHTML */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- 元素 ---------------- */
const viewport = $('#viewport'), frameC = $('#frame'), overlayC = $('#overlay');
const fctx = frameC.getContext('2d'), octx = overlayC.getContext('2d');
const srcC = document.createElement('canvas'), sctx = srcC.getContext('2d', { willReadFrequently: true });
const anC = document.createElement('canvas'), actx = anC.getContext('2d', { willReadFrequently: true });
const refSmall = document.createElement('canvas'), refCtx = refSmall.getContext('2d', { willReadFrequently: true });
const frmSmall = document.createElement('canvas'), frmCtx = frmSmall.getContext('2d', { willReadFrequently: true });
anC.width = 64; anC.height = 48;
refSmall.width = frmSmall.width = 48; refSmall.height = frmSmall.height = 36;
const video = $('#video'), refImgEl = $('#refImg');
let sampleImg = null, refImage = null, deferredInstall = null;

/* ---------------- 状态 ---------------- */
const S = {
  source: 'demo', facing: 'environment', deviceId: null, cameraFallback: false,
  cameraWanted: true, lastCameraError: '', chipLive: false,
  quality: 'auto', jpeg: .92, hiRes: true, torch: 'off', zoom: null, ev: null,
  comp: 'thirds', grid: true, guide: true, guideTextOn: true, strength: 1, scanActive: false,
  guideBits: [], guideGood: false,
  subject: null, filter: 'none', scene: 'portrait',
  opacity: 0.4, roll: 0, manualRoll: 0, gyro: false,
  figure: { on: true, snap: true, h: .42, x: .382, y: .382, mode: 'smart' },
  // v0.8：场景引导固定推荐构图点，不再每帧跟着主体跳；manual 时圈完全由人指定
  guideScene: 'people', selfieAuto: true, pickingSubject: false,
  sceneForFacing: { environment: 'people', user: 'selfie' },
  demo: { sunx: 0.72, tilt: 0, seed: 3 },
  target: null, aim: null, score: 0, parts: {}, align: null,
  lastShot: null, logs: [], tick: 0, dpr: 1, w: 0, h: 0
};

const FILTERS = {
  none: 'none',
  fuji: 'contrast(1.06) saturate(.88) sepia(.08) hue-rotate(-6deg) brightness(1.03)',
  kodak: 'contrast(1.08) saturate(1.18) sepia(.16) hue-rotate(-10deg)',
  polar: 'contrast(.94) saturate(.82) sepia(.24) hue-rotate(-14deg) brightness(1.06)',
  mono: 'grayscale(1) contrast(1.22) brightness(1.02)',
  cool: 'contrast(1.05) saturate(.9) hue-rotate(12deg) brightness(1.02)'
};
const TARGETS = {
  thirds:   [[1/3,1/3],[2/3,1/3],[1/3,2/3],[2/3,2/3]],
  golden:   [[.382,.382],[.618,.382],[.382,.618],[.618,.618]],
  center:   [[.5,.5]],
  diagonal: [[1/3,1/3],[2/3,2/3],[2/3,1/3],[1/3,2/3]],
  spiral:   [[.618,.382],[.382,.618]],
  off:      [[.382,.382]]
};
/* v0.8 场景引导表：智能模式把圈固定在场景推荐构图点，主体移动时圈不跳，
   引导箭头负责把主体带进圈；理由键让「为什么这样引导」在画面上说得出来。 */
const GUIDE_SCENES = {
  people:    { comp:'golden',   aim:[.382,.382], h:.42, why:'guide.why.people',    tip:'guide.tip.people' },
  scenery:   { comp:'thirds',   aim:[.333,.667], h:.50, why:'guide.why.scenery',   tip:'guide.tip.scenery' },
  animals:   { comp:'thirds',   aim:[.333,.333], h:.36, why:'guide.why.animals',   tip:'guide.tip.animals' },
  buildings: { comp:'center',   aim:[.5,.5],     h:.55, why:'guide.why.buildings', tip:'guide.tip.buildings' },
  motion:    { comp:'diagonal', aim:[.618,.382], h:.46, why:'guide.why.motion',    tip:'guide.tip.motion' },
  wide:      { comp:'thirds',   aim:[.5,.667],   h:.62, why:'guide.why.wide',      tip:'guide.tip.wide' },
  selfie:    { comp:'center',   aim:[.5,.42],    h:.44, why:'guide.why.selfie',    tip:'guide.tip.selfie' }
};
const GUIDE_SCENE_KEYS = ['people','scenery','animals','buildings','motion','wide','selfie'];
const GUIDE_KEY = 'framelab.guide.v1';
const scenes = () => d('scenes');
const scene = () => scenes()[S.scene];
const compName = key => t('comps.' + (key || S.comp));
const filterName = key => t('filters.' + (key || S.filter));
const phaseName = key => t('phase.' + key);

/* ---------------- 工具 ---------------- */
let toastTimer;
function toast(key, vars) {
  const el = $('#toast');
  el.textContent = t(key, vars); el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}
function setGuide(msg, ok) {
  const el = $('#guideToast');
  el.textContent = msg;
  el.style.color = ok ? '#8ff0c4' : '#fff';
}
function coverRect(sw, sh, W, H) {
  const r = Math.max(W / sw, H / sh), w = sw * r, h = sh * r;
  return [(W - w) / 2, (H - h) / 2, w, h];
}

/* ---------------- 演示背景（无摄像头时只画场景底图） ---------------- */
function drawDemo(c, W, H) {
  const dm = S.demo;
  const sky = c.createLinearGradient(0, 0, 0, H * .72);
  sky.addColorStop(0, '#7fa8c6'); sky.addColorStop(.5, '#c9c7bd'); sky.addColorStop(1, '#f0c58c');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);

  const sx = W * dm.sunx, sy = H * .27, rad = Math.min(W, H) * .05;
  const glow = c.createRadialGradient(sx, sy, 0, sx, sy, rad * 5);
  glow.addColorStop(0, 'rgba(255,230,180,.75)'); glow.addColorStop(1, 'rgba(255,230,180,0)');
  c.fillStyle = glow; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff0cf'; c.beginPath(); c.arc(sx, sy, rad, 0, Math.PI * 2); c.fill();

  c.save();
  c.translate(W / 2, H * .64); c.rotate(dm.tilt * Math.PI / 180);
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#8b8570'); g.addColorStop(1, '#3d4a42');
  c.fillStyle = g; c.fillRect(-W, 0, W * 2, H);
  c.fillStyle = 'rgba(255,236,200,.55)'; c.fillRect(-W, 0, W * 2, 2);
  c.fillStyle = 'rgba(52,66,61,.5)';
  for (let i = 0; i < 7; i++) {
    const x = -W + (i + .5) * (W * 2 / 7) + (dm.seed * 13 % 17);
    const hh = H * (.025 + (i % 3) * .01);
    c.fillRect(x, -hh, Math.max(3, W * .007), hh);
  }
  c.restore();

  c.fillStyle = 'rgba(28,42,36,.7)';
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * .88);
  c.quadraticCurveTo(W * .12, H * .9, W * .19, H); c.closePath(); c.fill();
}

/* ---------------- 尺寸 / 渲染 ---------------- */
function resize() {
  const r = viewport.getBoundingClientRect();
  S.w = Math.round(r.width); S.h = Math.round(r.height);
  S.dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (!S.w || !S.h) return;
  [frameC, overlayC].forEach(cv => {
    cv.width = Math.round(S.w * S.dpr); cv.height = Math.round(S.h * S.dpr);
  });
  srcC.width = S.w; srcC.height = S.h;
  fctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
  octx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
}
function renderFrame() {
  const W = S.w, H = S.h; if (!W || !H) return;
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  sctx.clearRect(0, 0, W, H);
  if (S.source === 'camera' && video.readyState >= 2 && video.videoWidth) {
    const r = coverRect(video.videoWidth, video.videoHeight, W, H);
    sctx.drawImage(video, r[0], r[1], r[2], r[3]);
  } else if (S.source === 'image' && sampleImg) {
    const r = coverRect(sampleImg.naturalWidth, sampleImg.naturalHeight, W, H);
    sctx.drawImage(sampleImg, r[0], r[1], r[2], r[3]);
  } else if (S.source === 'camera') {
    // 摄像头会话存在但首帧还没到（或刚被系统挂起）：留暗底，别误画成演示风景
    sctx.fillStyle = '#20262f'; sctx.fillRect(0, 0, W, H);
  } else drawDemo(sctx, W, H);
  fctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
  fctx.clearRect(0, 0, W, H);
  fctx.filter = FILTERS[S.filter];
  fctx.drawImage(srcC, 0, 0, W, H);
  fctx.filter = 'none';
}

/* ---------------- 视觉分析（规则式，非大模型） ---------------- */
function detectSubject(lum, w, h) {
  let mean = 0;
  for (let i = 0; i < lum.length; i++) mean += lum[i];
  mean /= lum.length;
  let varSum = 0;
  for (let i = 0; i < lum.length; i++) varSum += (lum[i] - mean) ** 2;
  const std = Math.sqrt(varSum / lum.length) || 1;

  const weights = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const edge = (Math.abs(lum[i] - lum[i + 1]) + Math.abs(lum[i] - lum[i + w])) / 90;
    const darkness = Math.max(0, (mean - lum[i]) / std) * .35;
    const dev = Math.abs(lum[i] - mean) / std;
    const cx = (x / w - .5), cy = (y / h - .5);
    const centerPrior = 1 - .25 * Math.min(1, Math.hypot(cx, cy) * 1.6);
    weights[i] = Math.max(0, (edge * 1.5 + dev * .35 + darkness) * centerPrior);
  }
  const sorted = Array.from(weights).sort((a, b) => b - a);
  const thr = sorted[Math.floor(sorted.length * .11)] || 0;
  let sw = 0, sx = 0, sy = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = Math.max(0, weights[y * w + x] - thr);
    if (v <= 0) continue;
    sw += v; sx += x * v; sy += y * v;
  }
  if (sw < .001) return { x: .5, y: .5, w: .2, h: .3 };
  const mx = sx / sw / w, my = sy / sw / h;
  let vx = 0, vy = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = Math.max(0, weights[y * w + x] - thr);
    vx += v * ((x / w) - mx) ** 2; vy += v * ((y / h) - my) ** 2;
  }
  return {
    x: clamp(mx, .05, .95), y: clamp(my, .05, .95),
    w: clamp(Math.sqrt(vx / sw) * 3.2, .12, .55),
    h: clamp(Math.sqrt(vy / sw) * 3.2, .16, .65)
  };
}
function pickTarget(subj) {
  const list = TARGETS[S.comp] || [[.382, .382]];
  let best = list[0], bd = Infinity;
  for (const p of list) {
    const dst = Math.hypot(p[0] - subj.x, p[1] - subj.y);
    if (dst < bd) { bd = dst; best = p; }
  }
  return { x: best[0], y: best[1] };
}
/* v0.8 场景 / 模式的状态读写：单一 mode 取代 snap 布尔，避免手动位置被每帧覆盖 */
function activeGuideScene() {
  // 前置/后置各自记住场景：切到前置默认进自拍引导，手动挑过的仍被尊重
  const k = S.sceneForFacing[S.facing];
  return Object.prototype.hasOwnProperty.call(GUIDE_SCENES, k) ? k : 'people';
}
function guideCfg() { return GUIDE_SCENES[activeGuideScene()]; }
function guideAim() { const a = guideCfg().aim; return { x: a[0], y: a[1] }; }
function saveGuidePrefs() {
  try {
    localStorage.setItem(GUIDE_KEY, JSON.stringify({
      mode: S.figure.mode, scene: S.guideScene, auto: S.selfieAuto, scenes: S.sceneForFacing
    }));
  } catch (_) {}
}
function loadGuidePrefs() {
  try {
    const o = JSON.parse(localStorage.getItem(GUIDE_KEY) || 'null');
    if (!o) return;
    if (o.mode === 'smart' || o.mode === 'manual') S.figure.mode = o.mode;
    if (Object.prototype.hasOwnProperty.call(GUIDE_SCENES, o.scene)) S.guideScene = o.scene;
    if (typeof o.auto === 'boolean') S.selfieAuto = o.auto;
    if (o.scenes && typeof o.scenes === 'object') {
      if (Object.prototype.hasOwnProperty.call(GUIDE_SCENES, o.scenes.environment)) S.sceneForFacing.environment = o.scenes.environment;
      if (Object.prototype.hasOwnProperty.call(GUIDE_SCENES, o.scenes.user)) S.sceneForFacing.user = o.scenes.user;
    } else if (Object.prototype.hasOwnProperty.call(GUIDE_SCENES, o.scene)) {
      S.sceneForFacing[S.facing] = o.scene; // 兼容旧版单场景存档
    }
    S.figure.snap = S.figure.mode === 'smart';
  } catch (_) {}
}
function figurePos() {
  if (S.figure.mode === 'smart') return guideAim();
  return { x: S.figure.x, y: S.figure.y };
}
function renderSceneBar() {
  const bar = $('#guideSceneBar'); if (!bar) return;
  const cur = activeGuideScene();
  bar.innerHTML = GUIDE_SCENE_KEYS.map(k =>
    `<button type="button" data-guide-scene="${k}" class="${k === cur ? 'active' : ''}">${esc(t('guide.scene.' + k))}</button>`
  ).join('');
  Array.prototype.forEach.call(bar.querySelectorAll('button'), b => {
    b.onclick = () => applyGuideScene(b.dataset.guideScene, true);
  });
}
function renderFocusMode() {
  const btn = $('#btnSmartMode');
  if (btn) {
    const manual = S.figure.mode === 'manual';
    btn.textContent = t(manual ? 'guide.manualMode' : 'guide.smartMode');
    btn.classList.toggle('manual', manual);
    btn.setAttribute('aria-pressed', manual ? 'true' : 'false');
  }
  const why = $('#focusReason');
  if (why) {
    const k = activeGuideScene(), cfg = GUIDE_SCENES[k];
    why.textContent = t('guide.reasonPrefix', {
      scene: t('guide.scene.' + k), comp: compName(cfg.comp), why: t(cfg.why)
    });
  }
  const flip = $('#btnFocusFlip');
  if (flip) {
    flip.disabled = !S.chipLive;
    flip.textContent = S.facing === 'user' ? '⟲' : '⇄';
    flip.title = t(S.facing === 'user' ? 'bar.flipBack' : 'bar.flipFront');
  }
  ['#btnPickSubject', '#btnPickSubject2'].forEach(id => {
    const p = $(id); if (p) p.classList.toggle('active', !!S.pickingSubject);
  });
}
function setFigureMode(mode, silent) {
  mode = mode === 'manual' ? 'manual' : 'smart';
  if (S.figure.mode === mode) return;
  S.figure.mode = mode;
  S.figure.snap = mode === 'smart';
  const box = $('#chkFigureSnap'); if (box) box.checked = S.figure.snap;
  saveGuidePrefs();
  renderFocusMode();
  if (!silent) toast(mode === 'smart' ? 'toast.guideSmart' : 'toast.guideManual');
  updateGuideText();
}
function applyGuideScene(key, byUser) {
  if (!Object.prototype.hasOwnProperty.call(GUIDE_SCENES, key)) return;
  if (byUser) {
    S.guideScene = key; S.sceneForFacing[S.facing] = key;
    S.selfieAuto = false; saveGuidePrefs();
  }
  const cfg = GUIDE_SCENES[key];
  // 切场景即接受这一套推荐：构图法则、目标点与圈径一起换；之后仍可手动改
  S.comp = cfg.comp;
  Array.prototype.forEach.call($$('#compModes button'), b => {
    b.classList.toggle('active', b.dataset.mode === cfg.comp);
  });
  S.figure.h = cfg.h;
  const sl = $('#figureHeight');
  if (sl) {
    sl.value = String(Math.round(cfg.h * 100));
    const lab = $('#figureHeightVal'); if (lab) lab.textContent = Math.round(cfg.h * 100) + '%';
  }
  if (S.figure.mode === 'manual') { S.figure.x = cfg.aim[0]; S.figure.y = cfg.aim[1]; }
  renderSceneBar(); renderFocusMode(); updateGuideText();
  if (byUser) toast('toast.sceneApplied', { name: t('guide.scene.' + key) });
}

function computeAlign() {
  if (!refImage || !refImage.complete) return null;
  refCtx.clearRect(0, 0, 48, 36); frmCtx.clearRect(0, 0, 48, 36);
  const r = coverRect(refImage.naturalWidth, refImage.naturalHeight, 48, 36);
  refCtx.drawImage(refImage, r[0], r[1], r[2], r[3]);
  frmCtx.drawImage(srcC, 0, 0, S.w, S.h, 0, 0, 48, 36);
  const A = grayNorm(refCtx.getImageData(0, 0, 48, 36).data);
  const B = grayNorm(frmCtx.getImageData(0, 0, 48, 36).data);
  let best = { mse: Infinity, dx: 0, dy: 0 };
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
    let sum = 0, n = 0;
    for (let y = 6; y < 30; y++) for (let x = 6; x < 42; x++) {
      const a = A[y * 48 + x], b = B[(y + dy) * 48 + (x + dx)];
      sum += (a - b) ** 2; n++;
    }
    const mse = sum / n;
    if (mse < best.mse) best = { mse, dx, dy };
  }
  const score = clamp(Math.round(100 * (1 - best.mse / 2.3)), 0, 100);
  const bits = [];
  if (best.dx > 1) bits.push(t('align.right')); else if (best.dx < -1) bits.push(t('align.left'));
  if (best.dy > 1) bits.push(t('align.up')); else if (best.dy < -1) bits.push(t('align.down'));
  return { score, hint: bits.length ? bits.join(' · ') : t('align.matched') };
}
function grayNorm(data) {
  const g = new Float32Array(48 * 36);
  let m = 0;
  for (let i = 0; i < g.length; i++) { g[i] = .299 * data[i*4] + .587 * data[i*4+1] + .114 * data[i*4+2]; m += g[i]; }
  m /= g.length;
  let v = 0; for (let i = 0; i < g.length; i++) v += (g[i] - m) ** 2;
  const sd = Math.sqrt(v / g.length) || 1;
  for (let i = 0; i < g.length; i++) g[i] = (g[i] - m) / sd;
  return g;
}

function analyze() {
  const W = S.w, H = S.h; if (!W || !H) return;
  actx.clearRect(0, 0, 64, 48);
  actx.drawImage(srcC, 0, 0, W, H, 0, 0, 64, 48);
  const px = actx.getImageData(0, 0, 64, 48).data;
  const lum = new Float32Array(64 * 48);
  let mean = 0, over = 0, under = 0;
  for (let i = 0; i < lum.length; i++) {
    const v = .299 * px[i*4] + .587 * px[i*4+1] + .114 * px[i*4+2];
    lum[i] = v; mean += v;
    if (v > 246) over++; if (v < 12) under++;
  }
  mean /= lum.length;
  let vs = 0; for (let i = 0; i < lum.length; i++) vs += (lum[i] - mean) ** 2;
  const std = Math.sqrt(vs / lum.length);

  if (!S.subject || !S.subject.manual) S.subject = detectSubject(lum, 64, 48);
  S.target = pickTarget(S.subject);
  S.aim = S.figure.on ? figurePos() : S.target;

  const level = clamp(25 - Math.abs(S.roll) * 4.5, 0, 25);
  const dist = Math.hypot(S.aim.x - S.subject.x, S.aim.y - S.subject.y);
  const comp = 30 * Math.exp(-dist * 4.2);
  const expo = clamp(25 - (over / lum.length) * 110 - (under / lum.length) * 80, 0, 25);
  const contrast = clamp(std / 62 * 20, 0, 20);
  S.parts = { level, comp, expo, contrast };
  S.score = Math.round(level + comp + expo + contrast);

  S.align = computeAlign();
  updateHUD();
  updateGuideText();
}

/* ---------------- 叠加层：网格 + 圆形目标圈 + 引导箭头 ---------------- */
function line(x1, y1, x2, y2, color, width, dash) {
  octx.beginPath(); octx.setLineDash(dash || []); octx.strokeStyle = color; octx.lineWidth = width || 1;
  octx.moveTo(x1, y1); octx.lineTo(x2, y2); octx.stroke(); octx.setLineDash([]);
}
function dot(x, y, r, color) {
  octx.beginPath(); octx.arc(x, y, r, 0, Math.PI * 2); octx.fillStyle = color; octx.fill();
}
/* 圆形目标圈：单个虚线圆 + 极淡的中心十字，主体进入圈心时点亮。
   半径 = 屏高 × S.figure.h ÷ 2，滑块语义由「身高」变成「圈的直径」。
   不再勾头 / 肩 / 手臂 / 腿，取景时只剩一个需要对齐的目标。 */
function drawTargetRing(cx, cy, radius, color, lit) {
  const r = Math.max(12, radius);
  octx.save();
  octx.strokeStyle = color;
  octx.shadowColor = 'rgba(0,0,0,.8)'; octx.shadowBlur = 6; octx.shadowOffsetY = 1;
  octx.lineCap = 'round';

  octx.beginPath(); octx.arc(cx, cy, r, 0, Math.PI * 2);
  octx.fillStyle = lit ? 'rgba(125,240,174,.10)' : 'rgba(124,224,211,.045)';
  octx.fill();
  octx.setLineDash(lit ? [] : [11, 8]);
  octx.lineWidth = lit ? 2.8 : 2.2;
  octx.stroke();
  octx.setLineDash([]);

  // 圆心十字：短、淡，只用来确认目标点
  const tick = Math.min(11, r * .14);
  octx.globalAlpha = .85; octx.lineWidth = 1.4;
  octx.beginPath();
  octx.moveTo(cx - tick, cy); octx.lineTo(cx + tick, cy);
  octx.moveTo(cx, cy - tick); octx.lineTo(cx, cy + tick);
  octx.stroke();

  // 四个方位的短刻度，帮判断主体是否居中，不额外占画面
  octx.globalAlpha = .5;
  const m = 7;
  octx.beginPath();
  octx.moveTo(cx, cy - r - m); octx.lineTo(cx, cy - r + 2);
  octx.moveTo(cx, cy + r - 2); octx.lineTo(cx, cy + r + m);
  octx.moveTo(cx - r - m, cy); octx.lineTo(cx - r + 2, cy);
  octx.moveTo(cx + r - 2, cy); octx.lineTo(cx + r + m, cy);
  octx.stroke();
  octx.restore();
}

/* 引导线旁的文字气泡：与 updateGuideText() 共用同一份提示，语言切换即时重绘 */
function roundRectPath(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function drawGuideBubble(W, H, anchorX, anchorY) {
  const good = S.guideGood;
  const bits = S.guideBits.slice(0, 3);
  const lines = good ? [t('guide.bubbleOk')]
    : [t('guide.bubbleTitle')].concat(bits.map((s, i) => (S.guideSymbols[i] || '·') + '  ' + s));
  if (!good && !bits.length) return;

  octx.save();
  octx.font = '600 12.5px -apple-system, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
  const padX = 11, padY = 8, lh = 18;
  let bw = 0;
  lines.forEach((s, i) => {
    const prefix = (!good && i === 0) ? '◆  ' : (good ? '✓  ' : '');
    bw = Math.max(bw, octx.measureText(prefix + s).width);
  });
  bw = Math.min(bw + padX * 2 + 8, W - 20);
  const bh = padY * 2 + lh * lines.length;
  // 放到箭头终点的水平外侧，避开圆形目标圈，再用细引线连回引导线
  const gap = Math.max(28, Math.min(W, H) * S.figure.h * .5);
  let bx = anchorX + gap, by = anchorY - bh / 2;
  if (bx + bw > W - 10) bx = anchorX - bw - gap;
  bx = clamp(bx, 10, Math.max(10, W - bw - 10));
  by = clamp(by, 10, Math.max(10, H - bh - 10));

  octx.beginPath(); octx.moveTo(bx > anchorX ? bx : bx + bw, by + bh / 2);
  octx.lineTo(anchorX, anchorY);
  octx.strokeStyle = good ? 'rgba(125,240,174,.55)' : 'rgba(255,209,102,.5)';
  octx.lineWidth = 1; octx.setLineDash([3, 4]); octx.stroke(); octx.setLineDash([]);

  roundRectPath(octx, bx, by, bw, bh, 9);
  octx.fillStyle = good ? 'rgba(20,62,45,.90)' : 'rgba(18,28,34,.88)';
  octx.fill();
  octx.strokeStyle = good ? 'rgba(125,240,174,.75)' : 'rgba(255,209,102,.6)';
  octx.lineWidth = 1; octx.stroke();

  lines.forEach((s, i) => {
    const prefix = (!good && i === 0) ? '◆  ' : (good ? '✓  ' : '');
    octx.fillStyle = i === 0 ? (good ? '#8ff5be' : '#ffd166') : '#f2f6f8';
    octx.fillText(prefix + s, bx + padX, by + padY + 13 + i * lh);
  });
  octx.restore();
}
function drawOverlay() {
  const W = S.w, H = S.h; if (!W || !H) return;
  octx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
  octx.clearRect(0, 0, W, H);
  const soft = 'rgba(255,255,255,.36)', strong = 'rgba(255,255,255,.78)';
  // 专注取景只画目标圈：网格、评分 HUD、引导箭头与文字气泡都收进完整面板，
  // 开关状态一点没动，切回完整面板立刻按原设置恢复。
  const focus = isFocusMode();

  if (!focus && S.grid && S.comp !== 'off') {
    const mode = S.comp;
    if (mode === 'thirds' || mode === 'diagonal' || mode === 'golden') {
      const a = mode === 'golden' ? .382 : 1/3, b = 1 - a;
      [a, b].forEach(p => { line(W*p, 0, W*p, H, soft, 1); line(0, H*p, W, H*p, soft, 1); });
      [a, b].forEach(x => [a, b].forEach(y => dot(W*x, H*y, 2.4, strong)));
      if (mode === 'diagonal') { line(0, 0, W, H, soft, 1); line(W, 0, 0, H, soft, 1); }
    } else if (mode === 'center') {
      line(W/2, 0, W/2, H, soft, 1); line(0, H/2, W, H/2, soft, 1);
      octx.beginPath(); octx.arc(W/2, H/2, Math.min(W,H)*.16, 0, Math.PI*2);
      octx.strokeStyle = soft; octx.lineWidth = 1; octx.stroke();
      dot(W/2, H/2, 2.6, strong);
    } else if (mode === 'spiral') {
      [.382, .618].forEach(p => { line(W*p, 0, W*p, H, 'rgba(255,255,255,.18)', 1); line(0, H*p, W, H*p, 'rgba(255,255,255,.18)', 1); });
      octx.beginPath();
      let cx = W*.5, cy = H*.5, r = Math.min(W,H)*.46, start = 0;
      for (let i = 0; i < 4; i++) {
        octx.arc(cx, cy, r, start, start + Math.PI/2);
        start += Math.PI/2; r *= .618;
        cx += Math.cos(start) * (r*.4); cy += Math.sin(start) * (r*.4);
      }
      octx.strokeStyle = 'rgba(255,220,140,.72)'; octx.lineWidth = 1.6; octx.stroke();
      dot(W*.618, H*.382, 3, '#ffd166');
    }
  }

  const aim = S.figure.on ? figurePos() : (S.target || { x:.382, y:.382 });
  const ax = W * aim.x, ay = H * aim.y;
  // 直径按短边算：竖屏手机上圈不会横贯整屏，才真的减少取景干扰
  const ringR = Math.min(W, H) * S.figure.h * .5;
  const subj = S.subject;
  let inside = false;
  if (subj && S.figure.on) {
    // 用像素距离对比圆半径：圈越大容差越大，比原来的固定归一化阈值更直观
    const distPx = Math.hypot((aim.x - subj.x) * W, (aim.y - subj.y) * H);
    inside = distPx < ringR * .72;
  }
  if (S.figure.on) {
    drawTargetRing(ax, ay, ringR, inside ? '#7df0ae' : '#7ce0d3', inside);
  }

  if (!focus && S.guide && S.scanActive && subj && S.comp !== 'off') {
    const sx = W * subj.x, sy = H * subj.y;
    const dd = Math.hypot(ax - sx, ay - sy);
    let ex = ax, ey = ay;
    if (S.strength > 0 && dd > Math.min(W, H) * .07) {
      const ang = Math.atan2(ay - sy, ax - sx);
      ex = ax - Math.cos(ang) * (ringR * .85);
      ey = ay - Math.sin(ang) * (ringR * .85);
      line(sx, sy, ex, ey, 'rgba(255,209,102,.95)', 2.4, [7, 5]);
      octx.save(); octx.translate(ex, ey); octx.rotate(ang);
      octx.beginPath(); octx.moveTo(0, 0); octx.lineTo(-12, -6); octx.lineTo(-12, 6); octx.closePath();
      octx.fillStyle = '#ffd166'; octx.fill(); octx.restore();
    }
    if (S.strength > 1) {
      octx.save(); octx.setLineDash([4, 4]); octx.strokeStyle = 'rgba(124,224,211,.8)'; octx.lineWidth = 1.5;
      octx.strokeRect(sx - W*subj.w/2, sy - H*subj.h/2, W*subj.w, H*subj.h); octx.restore();
    }
    if (S.strength > 0) dot(sx, sy, 3.2, 'rgba(255,209,102,.9)');
    // 引导线与文字提示共用一份机位建议；「仅文字」档下只显示气泡
    if (S.guideTextOn) drawGuideBubble(W, H, S.strength > 0 ? ex : sx, S.strength > 0 ? ey : sy);
  }
}

/* ---------------- HUD / 引导文案 ---------------- */
function updateHUD() {
  $('#scoreVal').textContent = S.score;
  const bars = $('#scoreBars');
  if (!bars.children.length) bars.innerHTML = '<i></i><i></i><i></i><i></i>';
  const vals = [S.parts.level, S.parts.comp, S.parts.expo, S.parts.contrast];
  const max = [25, 30, 25, 20];
  Array.from(bars.children).forEach((el, i) => el.style.setProperty('--w', (vals[i]/max[i]*100).toFixed(0) + '%'));
  bars.title = t('hud.scoreTip', {
    a: Math.round(vals[0]), b: Math.round(vals[1]), c: Math.round(vals[2]), d: Math.round(vals[3])
  });

  const roll = S.roll;
  $('#levelVal').textContent = Math.abs(roll).toFixed(1) + '°';
  const needle = $('#levelNeedle');
  needle.style.transform = `rotate(${roll}deg)`;
  const ok = Math.abs(roll) < 1.5;
  needle.classList.toggle('ok', ok);
  $('#levelState').textContent = ok ? t('hud.levelOk') : (roll > 0 ? t('hud.levelRight') : t('hud.levelLeft'));
  $('#manualLevelVal').textContent = S.manualRoll.toFixed(1) + '°';

  if (S.align) {
    $('#alignVal').textContent = S.align.score;
    $('#alignHint').textContent = S.align.hint;
    $('#alignBarVal').textContent = S.align.score + '% · ' + S.align.hint;
    $('#alignBar').style.width = S.align.score + '%';
  } else {
    $('#alignVal').textContent = '--';
    $('#alignHint').textContent = t('hud.alignOff');
    $('#alignBarVal').textContent = t('align.barOff');
    $('#alignBar').style.width = '0%';
  }
  $('#phaseText').textContent = S.phaseShort || t('hud.phasePending');
}
function updateGuideText() {
  S.guideBits = []; S.guideSymbols = []; S.guideGood = false;
  if (!S.scanActive) { setGuide(S.cameraFallback ? t('guide.cameraFallback') : t('guide.initial'), false); return; }
  if (S.comp === 'off') { setGuide(t('guide.off'), false); return; }
  const s = S.subject || { x:.5, y:.5, w:.2, h:.3 };
  const aim = S.figure.on ? figurePos() : (S.target || { x:.382, y:.382 });
  const dx = aim.x - s.x, dy = aim.y - s.y;
  // 同一份建议既进底部引导条，也进画面里的气泡
  const acts = [];
  if (dx > .055) acts.push(['guide.turnLeft', '←']);
  else if (dx < -.055) acts.push(['guide.turnRight', '→']);
  if (dy > .055) acts.push(['guide.up', '↑']);
  else if (dy < -.055) acts.push(['guide.down', '↓']);
  if (s.h < S.figure.h * .55) acts.push(['guide.closer', '＋']);
  else if (s.h > S.figure.h * 1.5) acts.push(['guide.farther', '－']);
  if (Math.abs(S.roll) >= 1.5) acts.push(['guide.bubbleLevel', '↺']);
  S.guideBits = acts.map(a => t(a[0]));
  S.guideSymbols = acts.map(a => a[1]);
  S.guideGood = acts.length === 0;
  // 场景 tip 与方向提示同源：既能告诉往哪挪，也能说清为什么这样引导
  const tip = t(guideCfg().tip);
  if (S.guideGood) setGuide(t(S.source === 'camera' ? 'guide.done' : 'guide.demoGood') + ' · ' + tip, true);
  else setGuide(t('guide.follow') + S.guideBits.join(' · ') + ' · ' + tip, false);
}

/* ---------------- 主循环 ---------------- */
function loop() {
  renderFrame();
  drawOverlay();
  if (++S.tick % 7 === 0) { try { analyze(); } catch (_) { /* 首帧尺寸未就绪 */ } }
  if (S.tick % 90 === 0) { try { monitorCamera(); } catch (_) {} }
  requestAnimationFrame(loop);
}

/* ---------------- 摄像头会话 / 素材 ----------------
 * 视频流、约束协商、能力探测统一交给 device.js；这里只负责 UI 状态。
 *
 * v0.5 的会话恢复：PWA / 主屏快捷方式切后台再回来，安卓常把摄像头 track
 * 挂起或释放，页面本身却不重新加载，于是视频元素停帧、按钮还停在「关闭摄像头」。
 * 处理方式：
 *   1. 把「是否想用实时取景」持久化，重启后照原意图恢复；
 *   2. 每次回前台 / pageshow 主动 play() 并检查 track.readyState + readyState；
 *   3. 不健康就自动重建整条流，失败按退避重试，多次失败给常驻的重连按钮；
 *   4. 手动点摄像头按钮一律走强制重建，不再出现「点了只是切到演示画面」。 */
const CAM_KEY = 'framelab.camera.v1';
let camSeq = 0, camRetryTimer = null, camAttempt = 0, camBadTicks = 0, camRecoverBusy = false;
function wantCamera(v) {
  S.cameraWanted = !!v;
  try { localStorage.setItem(CAM_KEY, S.cameraWanted ? 'on' : 'off'); } catch (_) {}
}
function stopCamera() { DEV.close(); }
function syncSourceUI() {
  // 会话还在但画面停帧时，按钮必须显示「开启摄像头」而不是「关闭摄像头」
  const live = S.source === 'camera' && cameraHealthy();
  S.chipLive = live;
  const camLabel = t(live ? 'bar.cameraOff' : 'bar.camera');
  const chip = live
    ? t(S.facing === 'user' ? 'chip.front' : 'chip.back')
    : (S.source === 'camera' ? t('chip.connecting')
      : t(S.source === 'image' ? 'chip.sample' : 'chip.demo'));
  $('#btnCam').textContent = camLabel;
  $('#camChip').textContent = chip;
  // 专注取景里顶栏被收起，快捷工具与状态角标同步同一份状态
  $('#btnQuickCam').textContent = camLabel;
  $('#focusStatus').textContent = chip;
  $('#btnFlip').disabled = !live;
  $('#btnQuickFlip').disabled = !live;
  updateTorchUI();
  renderFocusMode();
}
function resumePlayback() {
  if (!video.srcObject) return;
  try {
    video.muted = true;
    if (video.paused) {
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } catch (_) {}
}
function cameraHealthy() {
  const s = DEV.snapshot();
  if (!s.running || s.trackState !== 'live') return false;
  if (!video.srcObject || video.readyState < 2 || !video.videoWidth || video.paused) return false;
  return true;
}
function showCameraNotice(reason) {
  $('#cameraNoticeText').textContent = reason
    ? t('camera.blocked', { reason: reason }) : t('camera.lost');
  $('#cameraNotice').hidden = false;
}
function hideCameraNotice() { $('#cameraNotice').hidden = true; }
function scheduleCameraRetry(ms) {
  if (!S.cameraWanted || camRetryTimer) return;
  camRetryTimer = setTimeout(() => { camRetryTimer = null; recoverCamera(); }, ms);
}
async function startCamera(opts = {}) {
  const seq = ++camSeq;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (opts.auto) { S.cameraFallback = true; updateGuideText(); }
    else toast('toast.cameraNoApi');
    return false;
  }
  // force 先清掉旧流，device.js 的 openSeq 同时作废仍挂起的 getUserMedia
  if (opts.force) DEV.close();
  try {
    const snap = await DEV.open({
      video: video, facing: S.facing, deviceId: S.deviceId,
      quality: S.quality, torchMode: S.torch
    });
    if (seq !== camSeq) return 'stale';
    S.source = 'camera'; S.subject = null; S.cameraFallback = false;
    S.lastCameraError = ''; S.zoom = null; S.ev = null;
    wantCamera(true);
    resumePlayback(); hideCameraNotice();
    syncSourceUI(); renderDevicePanel();
    if (!opts.auto && !opts.quiet) toast('toast.cameraOn');
    if (snap.fallbacks.length && !opts.auto) {
      toast('toast.qualityFallback', { actual: actualText(snap.negotiated) });
    }
    return true;
  } catch (e) {
    if (seq !== camSeq || (e && e.message === 'superseded camera request')) return 'stale';
    S.lastCameraError = e && e.name === 'NotAllowedError' ? t('toast.denied') : ((e && (e.message || e.name)) || '');
    S.source = 'demo'; S.cameraFallback = true;
    syncSourceUI(); updateGuideText(); renderDevicePanel();
    if (!opts.auto) toast('toast.cameraFail', { reason: S.lastCameraError });
    // 画质档 / 镜头切换这类直接调用也要能自愈；recoverCamera 自己管理退避
    if (S.cameraWanted && !opts.retryManaged) scheduleCameraRetry(1500);
    return false;
  }
}
/* opts.manual=true：由用户点击触发，失败不再自动退避，直接给常驻重连入口 */
async function recoverCamera(opts) {
  const o = opts || {};
  if (!S.cameraWanted) return;
  if (!o.manual && camRecoverBusy) return;   // 自动重连不并发，避免互相作废
  if (!o.force && !o.manual && cameraHealthy()) {
    resumePlayback(); hideCameraNotice(); camAttempt = 0; camBadTicks = 0;
    return;
  }
  camRecoverBusy = true;
  try {
    resumePlayback();
    const r = await startCamera({ auto: !o.manual, quiet: !o.manual, force: true, retryManaged: true });
    if (r === true) { camAttempt = 0; camBadTicks = 0; return; }
    if (r === 'stale' || !S.cameraWanted) return;   // 更新的调用已接管
    camAttempt++;
    if (o.manual) { showCameraNotice(S.lastCameraError); return; }
    const delays = [700, 1500, 3000, 6000];
    if (camAttempt >= 2) showCameraNotice(S.lastCameraError);
    if (camAttempt <= delays.length) scheduleCameraRetry(delays[camAttempt - 1]);
  } finally { camRecoverBusy = false; }
}
async function manualReconnect() {
  wantCamera(true);
  clearTimeout(camRetryTimer); camRetryTimer = null;
  camAttempt = 0; camBadTicks = 0;
  hideCameraNotice();
  toast('toast.cameraRetrying');
  await recoverCamera({ manual: true, force: true });
}
function monitorCamera() {
  if (!S.cameraWanted || S.source !== 'camera') return;
  if (cameraHealthy()) {
    camBadTicks = 0; hideCameraNotice();
    if (!S.chipLive) syncSourceUI();   // 自行恢复出帧时把角标改回后置/前置
    return;
  }
  if (S.chipLive) syncSourceUI();
  resumePlayback();
  // 连续两次采样都不健康才重建，避开首帧与切前台时的短暂掉帧
  if (++camBadTicks >= 2) { camBadTicks = 0; recoverCamera(); }
}
function useDemo() {
  stopCamera(); wantCamera(false);
  clearTimeout(camRetryTimer); camRetryTimer = null;
  hideCameraNotice();
  S.source = 'demo'; S.subject = null; S.cameraFallback = false;
  syncSourceUI(); renderDevicePanel(); shuffleDemo();
}
function shuffleDemo(silent) {
  S.demo = { sunx: .18 + Math.random() * .64, tilt: -4 + Math.random() * 8, seed: Math.floor(Math.random() * 20) };
  S.subject = null;
  if (!silent) toast('toast.demoShuffle');
}
function loadFileTo(file, cb) {
  const rd = new FileReader();
  rd.onload = () => { const im = new Image(); im.onload = () => cb(im, rd.result); im.src = rd.result; };
  rd.readAsDataURL(file);
}

/* ---------------- 拍摄 ----------------
 * 两条路径用同一套滤镜与 cover 裁切：
 *   A. ImageCapture.takePhoto() 取传感器原生分辨率（部分安卓支持）
 *   B. 降级：直接抓已渲染的预览帧（frameC 自带滤镜）
 * 快门补光模式由 device.js 包住整个抓帧过程，失败不影响成片。 */
async function capture() {
  const W = S.w, H = S.h; if (!W || !H) return;
  const out = document.createElement('canvas');
  out.width = Math.round(W * S.dpr); out.height = Math.round(H * S.dpr);
  const oc = out.getContext('2d');
  let usedHiRes = false, hiResFailed = false;

  const grab = async () => {
    let bmp = null;
    if (S.source === 'camera' && S.hiRes && S.torch !== 'shutter') {
      bmp = await DEV.grabHighRes();
      if (!bmp) hiResFailed = true;
    }
    oc.setTransform(1, 0, 0, 1, 0, 0);
    oc.clearRect(0, 0, out.width, out.height);
    if (bmp) {
      usedHiRes = true;
      // 从原生画面中裁出与取景器相同的宽高比，避免成片构图跑偏
      const ar = W / H, br = bmp.width / bmp.height;
      let cw, ch;
      if (br > ar) { ch = bmp.height; cw = ch * ar; } else { cw = bmp.width; ch = cw / ar; }
      const sx = (bmp.width - cw) / 2, sy = (bmp.height - ch) / 2;
      let ow = Math.round(cw), oh = Math.round(ch);
      const MAX_PX = 12000000; // 4K 以上做上限，防止低端机 OOM
      if (ow * oh > MAX_PX) { const k = Math.sqrt(MAX_PX / (ow * oh)); ow = Math.round(ow * k); oh = Math.round(oh * k); }
      out.width = ow; out.height = oh;
      oc.filter = FILTERS[S.filter];
      oc.drawImage(bmp, sx, sy, cw, ch, 0, 0, ow, oh);
      oc.filter = 'none';
      if (typeof bmp.close === 'function') bmp.close();
    } else {
      oc.drawImage(frameC, 0, 0);
    }
  };

  await DEV.withShutterFlash(grab);
  if (hiResFailed && !S.hiResWarned) { S.hiResWarned = true; toast('toast.hiresFail'); }

  const url = out.toDataURL('image/jpeg', S.jpeg);
  const thumbC = document.createElement('canvas');
  thumbC.width = 240; thumbC.height = Math.round(240 * out.height / out.width);
  thumbC.getContext('2d').drawImage(out, 0, 0, thumbC.width, thumbC.height);
  const sc = scene(), snap = DEV.snapshot();
  const ts = Date.now();
  S.lastShot = {
    url, thumb: thumbC.toDataURL('image/jpeg', .6), ts, savedName: '',
    sceneKey: S.scene, compKey: S.comp, filterKey: S.filter, phaseKey: S.phaseKey || 'night',
    score: S.score, align: S.align ? S.align.score : null,
    params: sc.rows[0][1] + ' · ' + sc.rows[1][1],
    lat: +$('#lat').value, lon: +$('#lon').value, roll: +S.roll.toFixed(1),
    resolution: out.width + '×' + out.height,
    qualityKey: S.quality, jpeg: S.jpeg, hiRes: usedHiRes,
    negotiated: snap.negotiated ? snap.negotiated.width + '×' + snap.negotiated.height : null,
    torchKey: S.torch, deviceKey: S.source === 'camera' ? (snap.negotiated ? snap.negotiated.label : '') : ''
  };
  DEV.noteCapture({ resolution: S.lastShot.resolution, hiRes: usedHiRes, quality: S.quality, jpeg: S.jpeg });
  $('#lastShot').hidden = false;
  // 缩略位放全分辨率图：iOS 上可长按直接「存储到照片」，作为下载失效时的兜底
  $('#lastShotImg').src = url;
  syncLastShotInfo();
  autoSaveShot(url, ts);
  toast(S.lastShot && S.lastShot.savedVia === 'gallery' ? 'toast.gallerySaved' : 'toast.autoSaved');
}

/* ---------------- 成片自动保存 ----------------
 * 安卓 APK 里由 window.FrameLabNative 分片写入 MediaStore 的「相册 / FrameLab」，
 * 真正进入系统相册；浏览器里没有该对象，退回到同一条调用链触发 JPG 下载：
 * 安卓 Chrome 落到「下载」目录，多数相册会收录；iOS 落到「文件」App 下载项。
 * 不用 data: URL 直接下载，blob: 更可靠；同步转换避免异步丢掉用户手势。
 * 原生侧按 256 KB 分片，避免 4K 成片的一次性跨桥字符串过大。 */
function shotFileName(ts) {
  return 'FrameLab_' + new Date(ts).toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.jpg';
}
function dataUrlToBlob(dataUrl) {
  try {
    const parts = String(dataUrl).split(',');
    const mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/jpeg';
    const bin = atob(parts[1]);
    const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return new Blob([buf], { type: mime });
  } catch (e) { return null; }
}
/* 原生壳只在 APK 里注入；浏览器 / PWA 恒为 null，所有分支都安全 */
function nativeBridge() {
  const N = window.FrameLabNative;
  return (N && typeof N.saveStart === 'function' &&
          typeof N.saveChunk === 'function' && typeof N.saveEnd === 'function') ? N : null;
}
function nativeSavePhoto(dataUrl, name) {
  const N = nativeBridge();
  if (!N) return false;
  try {
    const i = String(dataUrl).indexOf(',');
    if (i < 0) return false;
    const b64 = String(dataUrl).slice(i + 1);
    if (!b64.length) return false;
    const CHUNK = 262144; // 4 的倍数：base64 每段都能独立解码
    if (!N.saveStart(name)) return false;
    for (let p = 0; p < b64.length; p += CHUNK) {
      if (!N.saveChunk(b64.slice(p, p + CHUNK))) {
        try { if (N.saveAbort) N.saveAbort(); } catch (_) {}
        return false;
      }
    }
    return !!N.saveEnd();
  } catch (e) {
    try { if (N.saveAbort) N.saveAbort(); } catch (_) {}
    return false;
  }
}
function autoSaveShot(dataUrl, ts) {
  const name = shotFileName(ts);
  let ok = false;
  let via = 'download';
  if (nativeBridge()) {
    ok = nativeSavePhoto(dataUrl, name);   // APK：直写相册
    if (ok) via = 'gallery';
  }
  if (!ok) {                              // PWA 或原生写入失败：回退浏览器下载
    const blob = dataUrlToBlob(dataUrl);
    if (blob && typeof URL.createObjectURL === 'function') {
      try {
        const objUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objUrl; a.download = name; a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        ok = true;
        // 下载是异步落盘的，留足时间再释放 blob URL；节点先摘掉，避免 DOM 堆积
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(() => { try { URL.revokeObjectURL(objUrl); } catch (_) {} }, 15000);
      } catch (e) { ok = false; }
    }
  }
  if (S.lastShot) {
    S.lastShot.savedName = name;
    S.lastShot.savedOk = ok;
    S.lastShot.savedVia = via;
  }
  syncLastShotSave();
  if (!ok) toast('toast.saveFail');
}
function syncLastShotInfo() {
  const l = S.lastShot; if (!l) return;
  $('#lastShotInfo').textContent =
    `${locDate(l.ts)} · ${t('scenes.' + l.sceneKey + '.name')} · ${compName(l.compKey)} · ${l.resolution || ''} · ${l.score} ${t('log.scoreUnit')}`;
}
function syncLastShotSave() {
  const l = S.lastShot, el = $('#lastShotSave');
  if (!l || !el) return;
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
  const isMobile = isIOS || /Android|Mobile/i.test(ua);
  const where = l.savedVia === 'gallery' ? t('shot.whereGallery')
    : t(isIOS ? 'shot.whereIOS' : (isMobile ? 'shot.whereAndroid' : 'shot.whereDesktop'));
  el.textContent = t('shot.saveState', { where: where }) + (l.savedName ? ' · ' + l.savedName : '');
}

/* ---------------- 日志 ---------------- */
const LOG_KEY = 'framelab.logs.v1';
function loadLogs() { try { return JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); } catch (_) { return []; } }
/* 台账只存元数据 + 缩略图：full-size JPEG 的 base64 会把 localStorage 撑爆，
 * 尤其开了 4K / 原生分辨率成片之后。自动保存用的是内存里那一份。 */
function slimLogs() { return S.logs.slice(0, 60).map(l => { const c = Object.assign({}, l); delete c.url; return c; }); }
function persist() { try { localStorage.setItem(LOG_KEY, JSON.stringify(slimLogs())); } catch (_) { toast('toast.storageFull'); } }
function logSceneName(l) { return l.sceneKey ? t('scenes.' + l.sceneKey + '.name') : (l.scene || '—'); }
function logCompName(l) { return l.compKey ? compName(l.compKey) : (l.comp || '—'); }
function logPhaseName(l) { return l.phaseKey ? phaseName(l.phaseKey) : (l.phase || ''); }
function renderLogs() {
  const list = $('#logList');
  $('#logCount').textContent = t('log.count', { n: S.logs.length });
  const avg = S.logs.length ? Math.round(S.logs.reduce((a, b) => a + (b.score || 0), 0) / S.logs.length) : 0;
  const counts = {};
  S.logs.forEach(l => { const n = logCompName(l); counts[n] = (counts[n] || 0) + 1; });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  $('#logStats').innerHTML =
    `<div class="stat"><b>${S.logs.length}</b><span>${t('log.total')}</span></div>` +
    `<div class="stat"><b>${avg}</b><span>${t('log.avg')}</span></div>` +
    `<div class="stat"><b style="font-size:13px;line-height:24px">${top ? top[0] : '—'}</b><span>${t('log.top')}</span></div>`;
  if (!S.logs.length) { list.innerHTML = `<div class="log-empty">${t('log.empty')}</div>`; return; }
  list.innerHTML = S.logs.map(l => `
    <div class="log-item">
      <img src="${l.thumb}" alt="">
      <div class="li-body">
        <div class="li-title">${logSceneName(l)} · ${logCompName(l)} · ${l.score} ${t('log.scoreUnit')}</div>
        <div class="li-sub">${locDate(l.ts)}</div>
        <div class="li-sub">${l.params || ''} · ${logPhaseName(l)}${l.align != null ? ' · ' + l.align + '%' : ''}</div>
      </div>
    </div>`).join('');
}

/* ---------------- 参数面板 ---------------- */
function renderParams() {
  const sc = scene();
  $('#paramTable').innerHTML = sc.rows.map(([k, v]) =>
    `<div class="param-cell"><span>${k}</span><b>${v}</b></div>`).join('');
  $('#paramWhy').innerHTML = sc.why.map(p => `<p>${p}</p>`).join('');
}
function setStrengthLabel() {
  $('#strengthVal').textContent = t('compose.strength' + S.strength);
}

/* ---------------- 太阳位置（NOAA 简化式） ---------------- */
function sunElev(date, lat, lon, tz = 8) {
  const y = date.getUTCFullYear(), m = date.getUTCMonth(), dd = date.getUTCDate();
  const doy = Math.floor((Date.UTC(y, m, dd) - Date.UTC(y, 0, 0)) / 86400000);
  const utcMin = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  const g = 2 * Math.PI / 365 * (doy - 1 + (utcMin / 60 - 12) / 24);
  const eq = 229.18 * (.000075 + .001868*Math.cos(g) - .032077*Math.sin(g)
            - .014615*Math.cos(2*g) - .040849*Math.sin(2*g));
  const dec = .006918 - .399912*Math.cos(g) + .070257*Math.sin(g) - .006758*Math.cos(2*g)
            + .000907*Math.sin(2*g) - .002697*Math.cos(3*g) + .00148*Math.sin(3*g);
  const localMin = utcMin + 60 * tz;
  const tst = localMin + eq + 4 * lon - 60 * tz;
  const ha = (tst / 4 - 180) * Math.PI / 180, la = lat * Math.PI / 180;
  const cz = Math.sin(la)*Math.sin(dec) + Math.cos(la)*Math.cos(dec)*Math.cos(ha);
  return 90 - Math.acos(clamp(cz, -1, 1)) * 180 / Math.PI;
}
const phaseOf = e => e > 6 ? 'day' : e > -.833 ? 'gold' : e > -6 ? 'blue' : 'night';
const PHASE_CSS = { day:'#dbe2e8', gold:'#eab35b', blue:'#6f8fc4', night:'#48566b' };
function hhmm(min) { const m = ((min % 1440) + 1440) % 1440; return fmt2(Math.floor(m/60)) + ':' + fmt2(m % 60); }

function computeLight() {
  const lat = clamp(parseFloat($('#lat').value) || 39.9042, -89, 89);
  const lon = clamp(parseFloat($('#lon').value) || 116.4074, -180, 180);
  const tz = 8;
  const today = new Date(Date.now() + tz * 3600000);
  const y = today.getUTCFullYear(), m = today.getUTCMonth(), dd = today.getUTCDate();
  const localMinNow = today.getUTCHours() * 60 + today.getUTCMinutes();
  const instant = localMin => new Date(Date.UTC(y, m, dd, 0, 0) + localMin * 60000 - tz * 3600000);
  const segs = []; let cur = null;
  for (let tm = 0; tm <= 1440; tm += 4) {
    const p = phaseOf(sunElev(instant(tm), lat, lon, tz));
    if (cur && cur.p === p) cur.end = tm;
    else { if (cur) segs.push(cur); cur = { p, start: tm, end: tm }; }
  }
  if (cur) segs.push(cur);

  const elevNow = sunElev(new Date(), lat, lon, tz);
  const phase = phaseOf(elevNow);
  S.phaseKey = phase;
  S.phaseShort = phaseName(phase);

  $('#todayLabel').textContent = `${y}-${fmt2(m+1)}-${fmt2(dd)} · UTC+8`;
  $('#phaseText').textContent = S.phaseShort;
  $('#lightNow').innerHTML =
    `<div class="big">${t('light.nowPrefix')}${S.phaseShort}</div>` +
    `<div class="sub">${t('light.sunAlt')} ${elevNow.toFixed(1)}° · ${t('light.local')} ${hhmm(localMinNow)} · ${lat.toFixed(2)}°, ${lon.toFixed(2)}°</div>`;

  $('#lightTimeline').innerHTML =
    segs.map(sg => `<i style="left:${sg.start/1440*100}%;width:${(sg.end-sg.start)/1440*100}%;background:${PHASE_CSS[sg.p]}" title="${phaseName(sg.p)} ${hhmm(sg.start)}–${hhmm(sg.end)}"></i>`).join('') +
    `<div class="now" style="left:${localMinNow/1440*100}%"></div>`;
  const labels = document.createElement('div');
  labels.className = 'timeline-labels';
  labels.innerHTML = ['00:00','06:00','12:00','18:00','24:00'].map(x => `<span>${x}</span>`).join('');
  const tl = $('#lightTimeline');
  if (tl.nextElementSibling && tl.nextElementSibling.className === 'timeline-labels') tl.nextElementSibling.remove();
  tl.after(labels);

  const goldSegs = segs.filter(sg => sg.p === 'gold');
  const windowText = goldSegs.map(sg => `${hhmm(sg.start)}–${hhmm(sg.end)}`).join(' / ') || t('light.noneToday');
  const nextGold = goldSegs.find(sg => sg.start > localMinNow);
  const mins = Math.round((goldSegs[0] && goldSegs[0].end - goldSegs[0].start) || 60);
  const key = { day:'adviceDay', gold:'adviceGold', blue:'adviceBlue', night:'adviceNight' }[phase];
  const vars = { win: windowText, mins, next: nextGold ? hhmm(nextGold.start) : t('light.tomorrow') };
  $('#lightAdvice').innerHTML =
    t('light.' + key + '.0', vars) + '<p>' + t('light.' + key + '.1', vars) + '</p>' +
    `<p style="color:var(--ink-3)">${t('light.window')}${windowText}</p>`;
}

/* ---------------- 圆形目标圈交互 ---------------- */
function bindFigure() {
  $('#chkFigure').onchange = e => { S.figure.on = e.target.checked; };
  $('#chkFigureSnap').onchange = e => {
    const pos = figurePos();
    if (e.target.checked) setFigureMode('smart', true);
    else { setFigureMode('manual', true); S.figure.x = pos.x; S.figure.y = pos.y; }
  };
  $('#figureHeight').oninput = e => {
    S.figure.h = e.target.value / 100;
    $('#figureHeightVal').textContent = e.target.value + '%';
  };
  $('#btnFigureReset').onclick = () => {
    setFigureMode('smart', true);
    const p = guideAim();
    S.figure.x = p.x; S.figure.y = p.y;
    toast('toast.figureReset');
  };
  ['#btnPickSubject', '#btnPickSubject2'].forEach(id => {
    const b = $(id);
    if (b) b.onclick = () => {
      S.pickingSubject = !S.pickingSubject;
      renderFocusMode();
      toast(S.pickingSubject ? 'toast.pickSubject' : 'toast.pickCancel');
    };
  });

  let drag = null;
  const norm = e => {
    const r = viewport.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height,
             px: e.clientX - r.left, py: e.clientY - r.top, w: r.width, h: r.height };
  };
  viewport.addEventListener('pointerdown', e => {
    const n = norm(e), p = figurePos();
    const ringR = Math.min(n.w, n.h) * S.figure.h * .5;
    const inRing = S.figure.on &&
      Math.hypot(n.px - p.x * n.w, n.py - p.y * n.h) < ringR;
    // 「指定主体」是一次性模式，命中时不移动目标圈
    if (S.pickingSubject) {
      S.pickingSubject = false;
      renderFocusMode();
      drag = { hit: false, pick: true, x: n.x, y: n.y, sx: n.x, sy: n.y };
      return;
    }
    if (S.figure.on) {
      // 圈内从当前位置续拖，圈外直接把圈移过来：任何一次点击都能定位
      setFigureMode('manual', true);
      if (inRing) { S.figure.x = p.x; S.figure.y = p.y; }
      else { S.figure.x = clamp(n.x, .06, .94); S.figure.y = clamp(n.y, .1, .92); }
      drag = { hit: true, pick: false, x: n.x, y: n.y, sx: n.x, sy: n.y };
      try { viewport.setPointerCapture(e.pointerId); } catch (_) {}
      updateGuideText();
    } else {
      drag = { hit: false, pick: false, x: n.x, y: n.y, sx: n.x, sy: n.y };
    }
  });
  viewport.addEventListener('pointermove', e => {
    if (!drag || !drag.hit) return;
    const n = norm(e);
    drag.x = n.x; drag.y = n.y;
    S.figure.x = clamp(n.x, .06, .94);
    S.figure.y = clamp(n.y, .1, .92);
    updateGuideText();
  });
  viewport.addEventListener('pointerup', e => {
    if (!drag) return;
    if (drag.pick) {
      S.subject = { x: drag.x, y: drag.y, w: .18, h: .28, manual: true };
      S.scanActive = true;
      setGuide(t('guide.manual'), false);
      toast('toast.subjectSet');
      DEV.focusAt(drag.x, drag.y);
    }
    drag = null;
  });
  viewport.addEventListener('pointercancel', () => { drag = null; });
}

/* ---------------- 设备能力面板 ----------------
 * 面板完全由 DEV.snapshot() 驱动：语言切换、设备插拔、能力变化都重绘同一份数据。 */
function actualText(n) {
  if (!n || !n.width) return '—';
  return `${n.width}×${n.height} @${n.fps}${t('device.fpsUnit')}`;
}
function engineLabel(env) {
  const ua = env.ua || '';
  const br = (ua.match(/(EdgA|Chrome|CRIOS|Firefox|FxIOS|Safari|MicroMessenger|MiuiBrowser|UCBrowser)\/[\d.]+/) || [])[0];
  const os = (ua.match(/Android [\d.]+|iPhone OS [\d_]+|Windows NT [\d.]+|Mac OS X [\d_]+/) || [])[0];
  return [os, br].filter(Boolean).join(' · ') || (env.platform || '—');
}
function updateTorchUI(snap) {
  const s = snap || DEV.snapshot();
  const enabled = !!(s.running && s.torch.supported);
  $$('#torchModes button').forEach(b => {
    b.disabled = !enabled;
    b.classList.toggle('active', b.dataset.torch === s.torch.mode);
  });
  const q = $('#btnTorchQuick');
  q.disabled = !enabled;
  q.classList.toggle('active', s.torch.mode !== 'off');
  const q2 = $('#btnQuickTorch');
  q2.disabled = !enabled;
  q2.classList.toggle('active', s.torch.mode !== 'off');
  const key = !s.running ? 'device.statusNo'
    : !s.torch.supported ? 'device.statusUnsupported'
    : s.torch.mode === 'on' ? 'device.statusOn'
    : s.torch.mode === 'shutter' ? 'device.statusShutter' : 'device.statusOff';
  $('#torchTag').textContent = t(key);
  // 说明常驻；仅在实测不支持时追加一条，避免用户没开摄像头就看不到兼容性解释
  $('#torchNote').textContent = t('device.torchHint') +
    (s.running && !s.torch.supported ? ' ' + t('toast.torchUnsupported') : '');
}
function renderLensControls(snap) {
  const z = snap.running ? DEV.capRange('zoom') : null;
  const e = snap.running ? DEV.capRange('exposureCompensation') : null;
  const showZ = !!(z && z.kind === 'range' && z.max > z.min);
  const showE = !!(e && e.kind === 'range' && e.max > e.min);
  $('#zoomRow').hidden = !showZ; $('#evRow').hidden = !showE;
  $('#lensNo').hidden = showZ || showE;
  if (showZ) {
    const i = $('#zoomRange');
    i.min = z.min; i.max = z.max; i.step = z.step || .1;
    i.value = S.zoom == null ? z.min : S.zoom;
    $('#zoomVal').textContent = (+i.value).toFixed(1) + '×';
  }
  if (showE) {
    const i = $('#evRange');
    i.min = e.min; i.max = e.max; i.step = e.step || .5;
    i.value = S.ev == null ? 0 : S.ev;
    $('#evVal').textContent = (+i.value > 0 ? '+' : '') + (+i.value).toFixed(1);
  }
}
function renderDevicePanel() {
  const snap = DEV.snapshot(), env = DEV.probeEnvironment();
  $$('#qualityModes button').forEach(b => b.classList.toggle('active', b.dataset.quality === S.quality));
  $$('#jpegModes button').forEach(b => b.classList.toggle('active', +b.dataset.jpeg === S.jpeg));
  $('#chkHiRes').checked = S.hiRes;

  const sel = $('#deviceSel'), keep = S.deviceId || '';
  let opts = `<option value="">${esc(t('device.cameraAuto'))}</option>`;
  snap.devices.forEach((x, i) => {
    opts += `<option value="${esc(x.id)}">${esc(x.label || ('Camera ' + (i + 1)))}</option>`;
  });
  sel.innerHTML = opts;
  sel.value = snap.devices.some(x => x.id === keep) ? keep : '';

  const n = snap.negotiated;
  if (!n || !n.width) {
    $('#negotiated').innerHTML = `<div class="kv-empty">${esc(t('device.noCamera'))}</div>`;
  } else {
    const rows = [
      [t('device.req'), `${n.requested.width}×${n.requested.height} @${n.requested.fps}${t('device.fpsUnit')}`],
      [t('device.actual'), esc(actualText(n))],
      [t('device.camera'), esc(n.label || n.facing || '—')],
      [t('device.negotiated'), n.downgraded ? `<em class="warn">${esc(t('device.downgraded'))}</em>` : '—']
    ];
    $('#negotiated').innerHTML = rows.map(r => `<div class="kv-row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
  }

  const names = d('device.capNames') || {}, mx = snap.matrix || {};
  $('#capGrid').innerHTML = DEV.CAP_KEYS.map(k => {
    const c = mx[k] || { supported: false, detail: '' };
    return `<span class="cap ${c.supported ? 'yes' : 'no'}" title="${esc(c.detail)}"><i></i>${esc(names[k] || k)}</span>`;
  }).join('') + (snap.capsError ? `<span class="cap no"><i></i>${esc(t('device.summary.capsEmpty'))}</span>` : '');

  const apiKeys = Object.keys(env.api), apiOk = apiKeys.filter(k => env.api[k]).length;
  const sum = [
    [t('device.summary.api'), apiOk + '/' + apiKeys.length],
    [t('device.summary.cameras'), String(snap.devices.length)],
    [t('device.summary.secure'), esc(env.secureContext ? t('device.summary.yes') : t('device.summary.no'))],
    [t('device.summary.engine'), esc(engineLabel(env))],
    ['ImageCapture', snap.hiRes.works === true ? 'OK' : (snap.hiRes.error ? esc(snap.hiRes.error) : '—')]
  ];
  $('#deviceSummary').innerHTML = sum.map(r => `<div class="kv-row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');

  const qk = I.lang === 'en' ? 'en' : (I.lang === 'zh-TW' ? 'tw' : 'zh');
  $('#quirkList').innerHTML = DEV.KNOWN_QUIRKS.map(q =>
    `<div class="quirk"><b>${esc(q.targets)}</b><p>${esc(q[qk] || q.zh)}</p></div>`).join('');

  updateTorchUI(snap);
  renderLensControls(snap);
}
async function setTorchMode(mode) {
  S.torch = mode;
  const r = await DEV.setTorchMode(mode);
  if (mode === 'on' && !r.ok) {
    toast(r.reason === 'no-capability' ? 'toast.torchUnsupported' : 'toast.torchFailed', { reason: r.reason });
  } else if (mode === 'off' && S.source === 'camera') {
    toast('toast.torchOff');
  }
  updateTorchUI();
  renderDevicePanel();
}
function bindDevice() {
  $$('#qualityModes button').forEach(b => b.onclick = async () => {
    if (S.quality === b.dataset.quality) return;
    S.quality = b.dataset.quality;
    if (S.source !== 'camera') { renderDevicePanel(); return; }
    const ok = await startCamera({ quiet: true });
    if (ok) toast('toast.qualityChanged', {
      name: t('device.presets.' + S.quality), actual: actualText(DEV.snapshot().negotiated)
    });
    renderDevicePanel();
  });
  $('#deviceSel').onchange = async e => {
    S.deviceId = e.target.value || null;
    if (S.source === 'camera') await startCamera({ quiet: true });
    const name = e.target.selectedOptions[0] ? e.target.selectedOptions[0].textContent : '';
    toast('toast.deviceSelected', { name: name });
    renderDevicePanel();
  };
  $$('#jpegModes button').forEach(b => b.onclick = () => { S.jpeg = +b.dataset.jpeg; renderDevicePanel(); });
  $('#chkHiRes').onchange = e => { S.hiRes = e.target.checked; S.hiResWarned = false; };
  $$('#torchModes button').forEach(b => b.onclick = () => setTorchMode(b.dataset.torch));
  $('#btnTorchQuick').onclick = () => {
    const order = ['off', 'on', 'shutter'];
    setTorchMode(order[(order.indexOf(S.torch) + 1) % 3]);
  };
  $('#zoomRange').oninput = async e => {
    S.zoom = +e.target.value;
    $('#zoomVal').textContent = S.zoom.toFixed(1) + '×';
    const r = await DEV.setAdvanced('zoom', S.zoom);
    if (r.ok && typeof r.actual === 'number') $('#zoomVal').textContent = r.actual.toFixed(1) + '×';
  };
  $('#evRange').oninput = async e => {
    S.ev = +e.target.value;
    $('#evVal').textContent = (S.ev > 0 ? '+' : '') + S.ev.toFixed(1);
    const r = await DEV.setAdvanced('exposureCompensation', S.ev);
    if (r.ok && typeof r.actual === 'number') $('#evVal').textContent = (r.actual > 0 ? '+' : '') + r.actual.toFixed(1);
  };
  $('#btnDiagRefresh').onclick = async () => { await DEV.enumerate(); renderDevicePanel(); };
  $('#btnDiagCopy').onclick = async () => {
    const txt = DEV.diagnosticsText();
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('no-clipboard');
      await navigator.clipboard.writeText(txt);
      toast('toast.diagCopied');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
      toast(ok ? 'toast.diagCopied' : 'toast.diagFail');
    }
  };
  $('#btnDiagDownload').onclick = () => {
    const blob = new Blob([JSON.stringify(DEV.diagnostics(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `FrameLab_device_${new Date().toISOString().slice(0, 10)}.json`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('toast.diagDownloaded');
  };
}

/* ---------------- 操作说明 ---------------- */
function renderHelp() {
  const steps = d('help.stepList') || [];
  $('#helpSteps').innerHTML = steps.map(s =>
    `<div class="help-step"><b>${esc(s.t)}</b><p>${esc(s.b)}</p></div>`
  ).join('');
  const faq = d('help.faqList') || [];
  const all = faq.slice();
  const extra = d('help.faqSave'), extra2 = d('help.faqCamera');
  if (extra && extra.q) all.push(extra);
  if (extra2 && extra2.q) all.push(extra2);
  const focusFaq = d('help.faqFocus');
  if (focusFaq && focusFaq.q) all.push(focusFaq);
  const guideFaq = d('help.faqGuide');
  if (guideFaq && guideFaq.q) all.push(guideFaq);
  const apkFaq = nativeBridge() ? d('help.faqApk') : null;
  if (apkFaq && apkFaq.q) all.push(apkFaq);
  $('#helpFaq').innerHTML = all.map(f =>
    `<details class="help-q"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`
  ).join('');
}
function switchTab(name) {
  const btn = $$('#tabs button').filter(b => b.dataset.tab === name)[0];
  if (!btn) return;
  $$('#tabs button').forEach(x => x.classList.remove('active'));
  $$('.tab-panel').forEach(x => x.classList.remove('active'));
  btn.classList.add('active');
  $('.tab-panel[data-panel="' + name + '"]').classList.add('active');
  if (name === 'light') computeLight();
  if (name === 'device') renderDevicePanel();
  if (name === 'help') renderHelp();
}

/* ---------------- 安装入口 ----------------
 * 已装到手机（standalone / 主屏快捷方式 / appinstalled）后，安装按钮与安装
 * 说明都不再出现；只有浏览器里打开时才提示安装。 */
const INSTALL_KEY = 'framelab.installed.v1';
function isStandalone() {
  if (navigator.standalone === true) return true;
  if (window.matchMedia) {
    const modes = ['standalone', 'minimal-ui', 'fullscreen', 'window-controls-overlay'];
    for (let i = 0; i < modes.length; i++) {
      try { if (window.matchMedia('(display-mode: ' + modes[i] + ')').matches) return true; } catch (_) {}
    }
  }
  return /^android-app:\/\//.test(document.referrer || '');
}
function syncInstallUI() {
  // APK 本身就是已安装的应用：不显示「装到手机」，也不显示浏览器安装说明
  let installed = isStandalone() || !!window.FrameLabNative;
  try { if (localStorage.getItem(INSTALL_KEY) === '1') installed = true; } catch (_) {}
  $('#btnInstall').hidden = installed;
  $('#btnInstallDrawer').hidden = installed;
  $('#helpInstallBlock').hidden = installed;
  if (installed) $('#installTip').hidden = true;
}

/* ---------------- 专注取景 / 下拉调整 (v0.7) ----------------
 * 默认进入专注取景：画面里只有实时取景 + 圆形目标圈 + 快门。
 * 六个功能页、所有参数与开关都收进顶部下拉抽屉，点「完整面板」随时恢复
 * 原来的双栏视图。这里只做显隐，不改也不删任何功能状态。
 *
 * 抽屉打开时压一条 history 记录：安卓 WebView 的返回键会先触发 popstate
 * 收起抽屉，再按才是原来的「再按一次退出」，不会出现一按就退出应用。 */
const UI_KEY = 'framelab.ui.v1', HINT_KEY = 'framelab.focusHint.v1';
let drawerHistory = false, hintTimer = null, hintFadeTimer = null;
function isFocusMode() { return document.documentElement.classList.contains('ui-focus'); }
function drawerIsOpen() { return document.documentElement.classList.contains('drawer-open'); }

function applyUIMode(focus, silent) {
  const root = document.documentElement;
  root.classList.toggle('ui-focus', !!focus);
  root.classList.toggle('ui-full', !focus);
  try { localStorage.setItem(UI_KEY, focus ? 'focus' : 'full'); } catch (_) {}
  closeDrawer();
  syncSourceUI();
  // 全屏取景改了 viewport 尺寸，等一帧再重算 canvas
  setTimeout(resize, 60);
  if (!silent) toast(focus ? 'toast.focusOn' : 'toast.focusOff');
  if (focus) showFocusHint(); else hideFocusHint();
}
function openDrawer() {
  if (!isFocusMode() || drawerIsOpen()) return;
  document.documentElement.classList.add('drawer-open');
  hideFocusHint();
  if (!drawerHistory) {
    try { history.pushState({ framelabDrawer: 1 }, ''); drawerHistory = true; } catch (_) {}
  }
}
function closeDrawer(fromPop) {
  document.documentElement.classList.remove('drawer-open');
  if (drawerHistory && !fromPop) {
    drawerHistory = false;
    try { history.back(); } catch (_) {}
  } else if (fromPop) drawerHistory = false;
}
window.addEventListener('popstate', () => {
  drawerHistory = false;
  document.documentElement.classList.remove('drawer-open');
});

function showFocusHint() {
  const el = $('#focusHint');
  clearTimeout(hintTimer); clearTimeout(hintFadeTimer);
  let seen = false;
  try { seen = !!localStorage.getItem(HINT_KEY); } catch (_) {}
  if (!isFocusMode() || seen) { el.hidden = true; return; }
  el.hidden = false; el.classList.remove('gone');
  hintTimer = setTimeout(() => {
    el.classList.add('gone');
    hintFadeTimer = setTimeout(() => {
      el.hidden = true;
      try { localStorage.setItem(HINT_KEY, '1'); } catch (_) {}
    }, 450);
  }, 6000);
}
function hideFocusHint() {
  const el = $('#focusHint');
  clearTimeout(hintTimer); clearTimeout(hintFadeTimer);
  el.classList.add('gone'); el.hidden = true;
  try { localStorage.setItem(HINT_KEY, '1'); } catch (_) {}
}

function bindFocusUI() {
  $('#btnTools').onclick = () => drawerIsOpen() ? closeDrawer() : openDrawer();
  $('#btnDrawerClose').onclick = () => closeDrawer();
  $('#drawerScrim').onclick = () => closeDrawer();
  $('#btnShutterFocus').onclick = capture;
  $('#btnFocus').onclick = () => applyUIMode(true);
  $('#btnFull').onclick = () => applyUIMode(false);
  $('#btnHelpDrawer').onclick = () => switchTab('help');
  // 快捷工具只是转发到原有控件，行为与完整面板完全一致
  $('#btnQuickCam').onclick = () => $('#btnCam').click();
  $('#btnQuickFlip').onclick = () => $('#btnFlip').click();
  $('#btnQuickTorch').onclick = () => $('#btnTorchQuick').click();
  $('#btnQuickScan').onclick = () => $('#btnScan').click();
  $('#btnQuickLog').onclick = () => $('#btnSaveLog').click();
  $('#btnInstallDrawer').onclick = () => $('#btnInstall').click();
  $('#langSelDrawer').value = I.lang;
  $('#langSelDrawer').onchange = e => I.setLang(e.target.value);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawerIsOpen()) closeDrawer();
  });

  // 顶部边缘下滑唤出调整抽屉
  let edge = null;
  viewport.addEventListener('touchstart', e => {
    if (!isFocusMode() || e.touches.length !== 1) return;
    const p = e.touches[0], r = viewport.getBoundingClientRect();
    edge = (p.clientY - r.top <= 68) ? { x: p.clientX, y: p.clientY } : null;
  }, { passive: true });
  viewport.addEventListener('touchmove', e => {
    if (!edge || drawerIsOpen() || e.touches.length !== 1) return;
    const p = e.touches[0], dy = p.clientY - edge.y, dx = p.clientX - edge.x;
    if (dy > 46 && dy > Math.abs(dx) * 1.3) { edge = null; openDrawer(); }
  }, { passive: true });
  viewport.addEventListener('touchend', () => { edge = null; }, { passive: true });

  // 抽屉头部上滑收起
  const head = $('#drawerHead');
  let headY = null;
  head.addEventListener('touchstart', e => {
    headY = e.touches.length === 1 ? e.touches[0].clientY : null;
  }, { passive: true });
  head.addEventListener('touchend', e => {
    if (headY == null || !e.changedTouches.length) return;
    if (e.changedTouches[0].clientY - headY < -42) closeDrawer();
    headY = null;
  }, { passive: true });
}

/* ---------------- 事件绑定 ---------------- */
function bind() {
  $('#btnCam').onclick = () => {
    // 只有流真的活着才是「关闭」；否则一律强制重连，避免按钮点了没反应
    if (S.source === 'camera' && cameraHealthy()) useDemo();
    else manualReconnect();
  };
  $('#btnCameraReconnect').onclick = manualReconnect;
  $('#btnDemo').onclick = useDemo;
  $('#btnShuffle').onclick = () => shuffleDemo();
  $('#btnFlip').onclick = () => {
    S.facing = S.facing === 'user' ? 'environment' : 'user';
    S.deviceId = null; // 前后置切换后让系统重新选默认镜头
    // 前置/后置各自的场景选择：切到前置默认进自拍引导，手动挑过的仍被记住
    applyGuideScene(activeGuideScene(), false);
    syncSourceUI(); // 状态角标立刻反映新的前后置，不等异步重连结束
    if (S.source === 'camera') startCamera({ quiet: true });
    else { syncSourceUI(); renderFocusMode(); }
  };
  const focusFlip = $('#btnFocusFlip');
  if (focusFlip) focusFlip.onclick = () => $('#btnFlip').click();
  const smartBtn = $('#btnSmartMode');
  if (smartBtn) smartBtn.onclick = () => setFigureMode(S.figure.mode === 'manual' ? 'smart' : 'manual');
  $('#fileSample').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    loadFileTo(f, im => { stopCamera(); wantCamera(false); hideCameraNotice();
      sampleImg = im; S.source = 'image'; S.subject = null;
      S.cameraFallback = false; syncSourceUI(); renderDevicePanel(); toast('toast.sampleLoaded'); });
  };
  $('#fileRef').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    loadFileTo(f, (im, url) => { refImage = im; refImgEl.src = url; refImgEl.hidden = false;
      refImgEl.style.opacity = S.opacity; $('#btnClearRef').disabled = false;
      toast('toast.refLoaded'); });
  };
  $('#btnClearRef').onclick = () => { refImage = null; refImgEl.hidden = true; refImgEl.src = 'icon.svg';
    $('#btnClearRef').disabled = true; S.align = null; toast('toast.refCleared'); };
  $('#opacity').oninput = e => { S.opacity = e.target.value / 100; refImgEl.style.opacity = S.opacity;
    $('#opacityVal').textContent = e.target.value + '%'; };
  $('#selFilter').onchange = e => S.filter = e.target.value;
  $('#btnShutter').onclick = capture;
  $('#btnSaveLog').onclick = () => { if (!S.lastShot) return;
    S.logs.unshift(S.lastShot); persist(); renderLogs(); toast('toast.saved'); };

  const doScan = () => {
    S.scanActive = true; S.subject = null;
    const sw = $('#scanSweep'); sw.hidden = false; sw.style.animation = 'none'; void sw.offsetWidth; sw.style.animation = '';
    setTimeout(() => sw.hidden = true, 1100);
    setTimeout(() => toast('toast.scanDone'), 420);
  };
  $('#btnScan').onclick = doScan; $('#btnScan2').onclick = doScan;

  $$('#compModes button').forEach(b => b.onclick = () => {
    $$('#compModes button').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); S.comp = b.dataset.mode; S.target = null;
  });
  $$('#sceneModes button').forEach(b => b.onclick = () => {
    $$('#sceneModes button').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); S.scene = b.dataset.scene; renderParams();
  });
  $$('#tabs button').forEach(b => b.onclick = () => switchTab(b.dataset.tab));

  $('#chkGrid').onchange = e => S.grid = e.target.checked;
  $('#chkGuide').onchange = e => S.guide = e.target.checked;
  $('#chkGuideText').onchange = e => S.guideTextOn = e.target.checked;
  $('#guideStrength').oninput = e => { S.strength = +e.target.value; setStrengthLabel(); };
  $('#levelSlider').oninput = e => { S.manualRoll = e.target.value / 10; if (!S.gyro) S.roll = S.manualRoll; };
  $('#btnLevelCalibrate').onclick = enableGyro;

  $('#citySel').onchange = e => { const [a, b] = e.target.value.split(',');
    $('#lat').value = a; $('#lon').value = b; computeLight(); };
  $('#lat').onchange = $('#lon').onchange = computeLight;
  $('#btnLocate').onclick = () => {
    if (!navigator.geolocation) { toast('toast.geoNo'); return; }
    toast('toast.locating');
    navigator.geolocation.getCurrentPosition(p => {
      $('#lat').value = p.coords.latitude.toFixed(4); $('#lon').value = p.coords.longitude.toFixed(4);
      computeLight(); toast('toast.located');
    }, () => toast('toast.locateFail'));
  };
  $('#btnExport').onclick = () => {
    const blob = new Blob([JSON.stringify(slimLogs(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `FrameLab_log_${new Date().toISOString().slice(0,10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $('#btnClear').onclick = () => {
    if (!S.logs.length) return;
    if (confirm(t('log.confirm', { n: S.logs.length }))) {
      S.logs = []; persist(); renderLogs(); toast('toast.cleared');
    }
  };

  $('#langSel').value = I.lang;
  $('#langSel').onchange = e => I.setLang(e.target.value);
  $('#btnInstall').onclick = async () => {
    if (deferredInstall) {
      const p = deferredInstall; deferredInstall = null;
      try { await p.prompt(); } catch (_) {}
      if (p.userChoice && p.userChoice.then) {
        p.userChoice.then(r => {
          if (r && r.outcome === 'accepted') {
            try { localStorage.setItem(INSTALL_KEY, '1'); } catch (_) {}
            syncInstallUI();
          }
        }).catch(() => {});
      }
      return;
    }
    const tip = $('#installTip'); tip.hidden = !tip.hidden;
  };
  $('#btnInstallClose').onclick = () => { $('#installTip').hidden = true; };
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferredInstall = e;
    // Chrome 认为可安装，说明当前并未装到手机：清掉可能过期的安装标记
    try { localStorage.removeItem(INSTALL_KEY); } catch (_) {}
    syncInstallUI();
  });
  window.addEventListener('appinstalled', () => {
    deferredInstall = null;
    try { localStorage.setItem(INSTALL_KEY, '1'); } catch (_) {}
    $('#installTip').hidden = true;
    syncInstallUI();
    toast('toast.installed');
  });
  try {
    const mq = window.matchMedia('(display-mode: standalone)');
    if (mq.addEventListener) mq.addEventListener('change', syncInstallUI);
    else if (mq.addListener) mq.addListener(syncInstallUI);
  } catch (_) {}

  $('#btnHelp').onclick = () => { switchTab('help'); if (isFocusMode()) openDrawer(); };
  const hideWelcome = () => {
    $('#welcome').hidden = true;
    try { localStorage.setItem('framelab.welcomed', '1'); } catch (_) {}
  };
  $('#btnWelcomeHelp').onclick = () => { hideWelcome(); switchTab('help'); if (isFocusMode()) openDrawer(); };
  $('#btnWelcomeLater').onclick = hideWelcome;

  bindFigure();
  bindDevice();
  bindFocusUI();
  document.addEventListener('framelab:langchange', () => {
    $('#langSel').value = I.lang;
    $('#langSelDrawer').value = I.lang;
    $('#toast').classList.remove('show');
    syncSourceUI();
    $('#levelSource').textContent = t(S.gyro ? 'tag.gyroLive' : 'tag.gyroDemo');
    setStrengthLabel();
    renderParams(); renderLogs(); computeLight(); renderDevicePanel(); renderHelp();
    renderSceneBar(); renderFocusMode();
    updateHUD(); updateGuideText(); syncLastShotInfo(); syncLastShotSave();
    if (!$('#cameraNotice').hidden) showCameraNotice(S.lastCameraError);
  });
}

/* ---------------- 陀螺仪 ---------------- */
function enableGyro() {
  if (!('DeviceOrientationEvent' in window)) { toast('toast.gyroNo'); return; }
  const req = DeviceOrientationEvent.requestPermission;
  if (typeof req === 'function') {
    req().then(r => { if (r === 'granted') attachGyro(); else toast('toast.gyroDenied'); })
        .catch(() => toast('toast.gyroFail'));
  } else attachGyro();
}
function attachGyro() {
  window.addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    if (!S.gyro) {
      S.gyro = true; $('#levelSource').textContent = t('tag.gyroLive');
      $('#btnLevelCalibrate').hidden = true; $('#levelSlider').disabled = true;
      toast('toast.gyroOn');
    }
    S.roll = clamp(e.gamma, -30, 30);
  });
}

/* ---------------- 启动 ---------------- */
function init() {
  I.apply();
  S.logs = loadLogs();
  try { S.cameraWanted = localStorage.getItem(CAM_KEY) !== 'off'; } catch (_) {}
  loadGuidePrefs();
  bind();
  applyUIMode(isFocusMode(), true);   // 规范化首屏 class / 偏好 / 抽屉状态，静默
  syncInstallUI();
  applyGuideScene(activeGuideScene(), false); // 恢复场景推荐：构图点、圈径、理由
  renderParams(); renderLogs(); computeLight(); setStrengthLabel(); syncSourceUI();
  renderDevicePanel(); renderHelp();
  resize();
  new ResizeObserver(resize).observe(viewport);
  if ('DeviceOrientationEvent' in window) {
    $('#btnLevelCalibrate').hidden = false;
    if (typeof DeviceOrientationEvent.requestPermission !== 'function') attachGyro();
  }
  setInterval(computeLight, 60000);
  shuffleDemo(true);
  requestAnimationFrame(loop);
  // WebView 没有 Service Worker；APK 的网页资源本来就整包内置在 assets 里
  if (!nativeBridge() && 'serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  // 原生壳生命周期：回前台 / 权限变化后主动检查并重建摄像头会话
  document.addEventListener('framelab:nativeresume', () => {
    if (!S.cameraWanted) return;
    if (cameraHealthy()) { hideCameraNotice(); return; }
    showCameraNotice(); recoverCamera();
  });
  document.addEventListener('framelab:nativepermission', e => {
    const granted = !!(e && e.detail && e.detail.camera);
    if (!granted) { toast('toast.permDenied'); return; }
    if (S.cameraWanted && !cameraHealthy()) recoverCamera();
  });
  // 设备层事件：track 被系统释放、补光状态变化、外接摄像头插拔
  document.addEventListener('framelab:deviceended', () => {
    S.source = 'demo'; S.subject = null; S.cameraFallback = true;
    syncSourceUI(); updateGuideText(); renderDevicePanel();
    if (S.cameraWanted) { showCameraNotice(); recoverCamera(); }
    else toast('toast.trackEnded');
  });
  document.addEventListener('framelab:torchchange', () => updateTorchUI());
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
    navigator.mediaDevices.addEventListener('devicechange', () => {
      DEV.enumerate().then(renderDevicePanel).catch(() => {});
    });
  }
  // 已安装 PWA 从后台恢复 / bfcache 还原时，页面不会重新执行 init：
  // 主动恢复播放并检查流健康，不健康就整条重建。
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !S.cameraWanted) return;
    resumePlayback();
    setTimeout(() => recoverCamera(), 150);
    setTimeout(() => recoverCamera(), 1200);
  });
  window.addEventListener('pageshow', () => {
    if (!S.cameraWanted) return;
    resumePlayback();
    setTimeout(() => recoverCamera(), 100);
  });
  window.addEventListener('focus', () => { if (S.cameraWanted) resumePlayback(); });
  DEV.enumerate().then(renderDevicePanel).catch(() => {});
  // 仅调试页（?debug=1）暴露内部状态，便于自动化验证，不影响正式链接
  if (new URLSearchParams(location.search).has('debug')) {
    window.FrameLabDebug = { S, figurePos, DEV, capture, startCamera, recoverCamera,
      cameraHealthy, syncInstallUI, autoSaveShot, renderDevicePanel, renderHelp,
      updateGuideText, switchTab, drawGuideBubble, drawTargetRing,
      isFocusMode, drawerIsOpen, openDrawer, closeDrawer, applyUIMode,
      activeGuideScene, guideCfg, guideAim, setFigureMode, applyGuideScene,
      renderSceneBar, renderFocusMode, loadGuidePrefs, saveGuidePrefs };
  }
  // 按持久化的意图恢复实时取景；首次失败会退避重试，不再一次失败就停在演示画面
  if (S.cameraWanted) setTimeout(() => recoverCamera(), 350);
  // 首次使用弹一次轻量引导；不用遮罩，避免挡住系统摄像头授权弹窗
  let welcomed = false;
  try { welcomed = !!localStorage.getItem('framelab.welcomed'); } catch (_) {}
  if (!welcomed) setTimeout(() => { $('#welcome').hidden = false; }, 1600);
}
document.addEventListener('DOMContentLoaded', init);
})();
