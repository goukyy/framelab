/* FrameLab · device.js
 * ---------------------------------------------------------------------------
 * 设备能力层：把「不同 Android 机型 / ROM / WebView 对摄像头 API 的实现差异」
 * 全部收口在这一个文件里。上层 UI 只消费 snapshot()，不直接碰硬件约束。
 *
 * 设计原则（也是本项目开源后给贡献者的约定）：
 *   1. 先探测，再显示。任何控件在 getCapabilities() 没暴露对应能力时都禁用，
 *      按机型实测能力生成可用控件。
 *   2. 请求用 ideal，回读 getSettings()。浏览器协商到什么就如实显示什么，
 *      不把「请求 4K」当成「拿到 4K」。
 *   3. 逐级降级。精确约束失败就退到宽松约束，再失败退到 video:true，
 *      全程记录 fallbacks，方便用户提 issue 时贴出来。
 *   4. 零依赖、纯标准 API、不联网、不上传。诊断报告只在用户主动复制/导出时
 *      离机，且 deviceId 做脱敏。
 *
 * 语法基线：ES2017（async/await、Object.entries）。刻意不用 ?. / ?? /
 * replaceAll / structuredClone，以兼容国内常见的老版 Android WebView。
 *
 * 相关规范：
 *   - W3C Media Capture and Streams (getUserMedia / ConstrainablePattern)
 *   - W3C MediaStream Image Capture (ImageCapture.takePhoto / fillLightMode)
 *   - Chromium 对 MediaTrackCapabilities.torch 的扩展实现
 *
 * 公开 API 见文件末尾 window.FrameLabDevice。
 * SPDX-License-Identifier: MIT
 */
(() => {
'use strict';

/* ---------------- 画质档 ----------------
 * 只给 ideal，不给 exact / min：机型不支持时由浏览器协商到最近可用档，
 * 不抛 OverconstrainedError。max 仅在 60fps 档使用，避免被强制锁 30fps。 */
const PRESETS = {
  auto:   { w: 1920, h: 1080, fps: 30 },
  uhd:    { w: 3840, h: 2160, fps: 30 },
  fhd:    { w: 1920, h: 1080, fps: 30 },
  hd:     { w: 1280, h: 720,  fps: 30 },
  smooth: { w: 1280, h: 720,  fps: 60 },
  lite:   { w: 960,  h: 540,  fps: 24 }
};
const PRESET_ORDER = ['auto', 'uhd', 'fhd', 'hd', 'smooth', 'lite'];

/* getCapabilities() 里我们关心的能力，用于生成支持矩阵 */
const CAP_KEYS = [
  'torch', 'zoom', 'exposureCompensation', 'focusMode', 'pointsOfInterest',
  'whiteBalanceMode', 'colorTemperature', 'iso', 'brightness', 'contrast',
  'saturation', 'sharpness', 'frameRate', 'width', 'height',
  'facingMode', 'resizeMode'
];

/* 已知机型 / 平台差异。数据放在代码里，UI 与 docs/DEVICE_COMPAT.md 共用，
 * 避免文档与实现各说各话。 */
const KNOWN_QUIRKS = [
  { id: 'torch', level: 'warn', targets: 'Chrome Android / iOS Safari / WebView',
    zh: 'torch（常亮补光）主要由 Chromium 系实现，且通常只在后置主摄可用；iOS Safari、微信 / 厂商内置 WebView 大多不暴露该能力。能力缺失时应用会自动禁用开关，而不是静默失败。',
    tw: 'torch（常亮補光）主要由 Chromium 系實作，且通常只在後置主攝可用；iOS Safari、微信 / 廠商內建 WebView 大多不暴露該能力。能力缺失時應用會自動停用開關，而不是靜默失敗。',
    en: 'The torch capability is mainly a Chromium feature and usually works only on the rear main camera. iOS Safari, WeChat and vendor WebViews rarely expose it. When missing, the control is disabled instead of failing silently.' },
  { id: 'torch-verify', level: 'info', targets: '部分国产 ROM / Vendor ROMs',
    zh: '某些机型 applyConstraints 不报错、getSettings() 也不回读 torch，但灯实际没亮。应用只能如实说明「指令已下发、无法验证硬件」，请以肉眼为准。',
    tw: '某些機型 applyConstraints 不報錯、getSettings() 也不回讀 torch，但燈實際沒亮。應用只能如實說明「指令已下發、無法驗證硬體」，請以肉眼為準。',
    en: 'On some devices applyConstraints succeeds and getSettings() never reports torch, yet the LED stays off. The app honestly says "command sent, hardware state unverified" — trust your eyes.' },
  { id: 'zoom', level: 'warn', targets: 'Pixel / 部分三星 / Most other devices',
    zh: 'zoom 只在少数机型暴露。多数安卓上网页拿不到光学变焦，只能靠移动机位；这也是参数卡里建议「退后两步用 2×」而不是给变焦滑块的原因。',
    tw: 'zoom 只在少數機型暴露。多數安卓上網頁拿不到光學變焦，只能靠移動機位；這也是參數卡裡建議「退後兩步用 2×」而不是給變焦滑桿的原因。',
    en: 'zoom is exposed on very few devices. Most Android browsers cannot access optical zoom at all, so moving the camera is the real fix — which is why the settings card suggests stepping back and using 2× rather than offering a zoom slider.' },
  { id: 'uhd', level: 'info', targets: '中端安卓机 / Mid-range Android',
    zh: '4K 预览在部分机型会掉帧、发热或被系统悄悄降到 1080P。应用显示的是协商后的真实值；连拍请优先用 1080P。',
    tw: '4K 預覽在部分機型會掉幀、發熱或被系統悄悄降到 1080P。應用顯示的是協商後的真實值；連拍請優先用 1080P。',
    en: '4K preview can drop frames, heat the phone, or be silently downgraded to 1080p by the system. The app shows the negotiated values; use 1080p for burst shooting.' },
  { id: 'imagecapture', level: 'warn', targets: 'Chrome Android / WebView',
    zh: 'ImageCapture.takePhoto() 能拿到传感器原生的高分辨率成片，但部分机型会短暂冻结预览或直接抛错。失败时自动降级为 Canvas 抓帧，不影响拍摄。',
    tw: 'ImageCapture.takePhoto() 能拿到感光元件原生的高解析度成片，但部分機型會短暫凍結預覽或直接拋錯。失敗時自動降級為 Canvas 抓幀，不影響拍攝。',
    en: 'ImageCapture.takePhoto() returns a sensor-resolution still, but some devices briefly freeze the preview or throw. Failures fall back to a Canvas capture without interrupting the shot.' },
  { id: 'devices', level: 'info', targets: '国产 ROM 多摄 / Multi-camera ROMs',
    zh: 'enumerateDevices() 在多摄机型上常把「逻辑摄像头」和物理镜头混在一起列出，label 也可能为空。切换后请以实际画面为准。',
    tw: 'enumerateDevices() 在多攝機型上常把「邏輯相機」和物理鏡頭混在一起列出，label 也可能為空。切換後請以實際畫面為準。',
    en: 'enumerateDevices() often mixes logical cameras with physical lenses on multi-camera phones, and labels may be empty. Trust the actual preview when switching.' },
  { id: 'facing', level: 'warn', targets: '老 WebView / Legacy WebViews',
    zh: 'facingMode 用 exact 在部分机型会直接触发 OverconstrainedError。这里统一用 ideal，并在失败时逐级放宽约束。',
    tw: 'facingMode 用 exact 在部分機型會直接觸發 OverconstrainedError。這裡統一用 ideal，並在失敗時逐級放寬約束。',
    en: 'Using exact for facingMode triggers OverconstrainedError on some devices. This app always uses ideal and progressively loosens constraints on failure.' },
  { id: 'ended', level: 'info', targets: '全平台 / All platforms',
    zh: '切后台、系统回收相机或被别的应用抢占时，track 会触发 ended，视频元素也可能停帧但会话仍在。应用回前台会先 play()，再检查 track.readyState 与 readyState，不健康就自动重建整条流；连续失败才给常驻的重连按钮。',
    tw: '切背景、系統回收相機或被別的應用搶佔時，track 會觸發 ended，影片元素也可能停幀但會話仍在。應用回前景會先 play()，再檢查 track.readyState 與 readyState，不健康就自動重建整條流；連續失敗才給常駐的重連按鈕。',
    en: 'Backgrounding, system camera reclaim, or another app taking the camera fires ended; the video element may also freeze while the session remains. On resume the app calls play(), checks track.readyState and readyState, rebuilds the stream when unhealthy, and only shows a persistent reconnect button after repeated failures.' },
  { id: 'apk-webview', level: 'info', targets: '安卓 APK / Android APK WebView',
    zh: '安卓 APK 跑在系统自带的 Android System WebView 上，摄像头与补光等能力由该内核版本决定。2018 年之后的内核才普遍支持 getUserMedia；过旧或深度定制的内核可能一直黑屏或反复重连，更新「Android System WebView」即可，能力探测会照实显示哪些控件不可用。',
    tw: '安卓 APK 跑在系統內建的 Android System WebView 上，攝影機與補光等能力由該核心版本決定。2018 年之後的核心才普遍支援 getUserMedia；過舊或深度客製的核心可能一直黑畫面或反覆重連，更新「Android System WebView」即可，能力探測會如實顯示哪些控制項不可用。',
    en: 'The Android APK runs on the system Android System WebView, so camera and fill-light support depends on that engine version. getUserMedia became broadly available after 2018; very old or heavily customized engines may leave the view black or reconnecting. Update Android System WebView — the capability probe reports honestly which controls are unavailable.' }
];

/* 每次 open()/close() 都自增：作废仍处于 await 中的旧请求，避免 PWA 回前台时
 * 「旧流刚拿到、新流又打开」互相覆盖。 */
let openSeq = 0;
const state = {
  stream: null, track: null, caps: {}, settings: {},
  capsError: null, fallbacks: [], constraintsUsed: null,
  devices: [], deviceId: null, facing: 'environment', quality: 'auto',
  negotiated: null, torchMode: 'off', torchOn: false,
  torchSupported: false, torchVerified: false, torchError: null,
  hiResError: null, hiResWorks: null,
  captureCount: 0, lastCapture: null
};

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj || {}, key);
const safe = (fn, fallback) => { try { const v = fn(); return v === undefined || v === null ? fallback : v; } catch (e) { return fallback; } };
const wait = ms => new Promise(r => setTimeout(r, ms));
const clone = o => { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return {}; } };

/* 诊断报告里不输出原始 deviceId（同一浏览器内可跨会话标识设备） */
function shortId(s) {
  if (!s) return '';
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36).slice(0, 6);
}

function emit(name, detail) {
  try { document.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (e) {}
}

/* ---------------- 环境探测（无需摄像头权限） ---------------- */
function probeEnvironment() {
  const md = navigator.mediaDevices;
  return {
    schema: 'framelab.device-report/1',
    app: 'FrameLab v0.8.1',
    at: new Date().toISOString(),
    lang: document.documentElement.lang || '',
    ua: navigator.userAgent || '',
    uaData: navigator.userAgentData ? {
      brands: safe(() => navigator.userAgentData.brands.map(b => b.brand + '/' + b.version), []),
      mobile: !!navigator.userAgentData.mobile,
      platform: navigator.userAgentData.platform || ''
    } : null,
    platform: navigator.platform || '',
    secureContext: !!window.isSecureContext,
    protocol: location.protocol,
    standalone: !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || !!navigator.standalone,
    screen: { w: safe(() => screen.width, 0), h: safe(() => screen.height, 0), dpr: safe(() => window.devicePixelRatio, 0) },
    api: {
      mediaDevices: !!md,
      getUserMedia: !!(md && md.getUserMedia),
      enumerateDevices: !!(md && md.enumerateDevices),
      getCapabilities: !!(window.MediaStreamTrack && MediaStreamTrack.prototype.getCapabilities),
      getSettings: !!(window.MediaStreamTrack && MediaStreamTrack.prototype.getSettings),
      applyConstraints: !!(window.MediaStreamTrack && MediaStreamTrack.prototype.applyConstraints),
      ImageCapture: typeof window.ImageCapture === 'function',
      createImageBitmap: typeof window.createImageBitmap === 'function',
      serviceWorker: 'serviceWorker' in navigator,
      clipboard: !!(navigator.clipboard && navigator.clipboard.writeText),
      deviceOrientation: 'DeviceOrientationEvent' in window
    }
  };
}

/* ---------------- 设备枚举 ---------------- */
function guessFacing(label) {
  const s = (label || '').toLowerCase();
  if (/front|user|前置|前摄|selfie/.test(s)) return 'user';
  if (/back|rear|environment|后置|后摄/.test(s)) return 'environment';
  return '';
}
async function enumerate() {
  const md = navigator.mediaDevices;
  if (!md || !md.enumerateDevices) return state.devices;
  try {
    const all = await md.enumerateDevices();
    state.devices = all.filter(x => x.kind === 'videoinput').map((x, i) => ({
      id: x.deviceId || '',
      label: x.label || ('Camera ' + (i + 1)),
      groupId: x.groupId || '',
      facing: guessFacing(x.label)
    }));
  } catch (e) { state.devices = []; }
  return state.devices;
}

/* ---------------- 约束构造与逐级降级 ---------------- */
function buildConstraints(facing, deviceId, quality, level) {
  const p = PRESETS[quality] || PRESETS.auto;
  if (level === 2) return { video: true, audio: false };
  const v = { facingMode: { ideal: facing } };
  if (level === 0) {
    v.width = { ideal: p.w };
    v.height = { ideal: p.h };
    v.frameRate = { ideal: p.fps };
    if (quality === 'smooth') v.frameRate.max = 60;
    if (deviceId) v.deviceId = { exact: deviceId };
  }
  return { video: v, audio: false };
}

function readNegotiated() {
  const s = state.settings || {};
  const vw = safe(() => state.track.getSettings().width, 0) || s.width || 0;
  const vh = safe(() => state.track.getSettings().height, 0) || s.height || 0;
  const fps = safe(() => state.track.getSettings().frameRate, 0) || s.frameRate || 0;
  const p = PRESETS[state.quality] || PRESETS.auto;
  return {
    width: Math.round(vw), height: Math.round(vh), fps: Math.round(fps * 10) / 10,
    ratio: vw && vh ? (vw / vh).toFixed(3) : '',
    facing: s.facingMode || state.facing,
    deviceId: s.deviceId || state.deviceId || '',
    label: s.deviceId ? (state.devices.filter(x => x.id === s.deviceId)[0] || {}).label || '' : '',
    requested: { width: p.w, height: p.h, fps: p.fps },
    downgraded: !!(vw && (vw < p.w || vh < p.h))
  };
}

function refreshCaps() {
  if (!state.track) return;
  state.caps = safe(() => state.track.getCapabilities(), {}) || {};
  state.settings = safe(() => state.track.getSettings(), {}) || {};
  if (!Object.keys(state.caps).length) state.capsError = 'empty';
  else state.capsError = null;
  state.torchSupported = state.caps.torch === true;
  state.torchVerified = false;
  state.torchError = null;
  state.negotiated = readNegotiated();
}

function onEnded() {
  if (state.videoEl) { try { state.videoEl.srcObject = null; } catch (e) {} }
  state.stream = null; state.track = null; state.torchOn = false;
  state.caps = {}; state.settings = {}; state.negotiated = null;
  emit('framelab:deviceended');
}

/* 已被更新的 open()/close() 接管时丢弃本次结果：停掉刚拿到的流，
 * 只在 state 仍指向它时清理，避免把新会话的状态一起抹掉。 */
function abortIfStale(seq, stream) {
  if (seq === openSeq) return;
  try { stream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
  if (state.stream === stream) {
    state.stream = null; state.track = null; state.negotiated = null;
    state.caps = {}; state.settings = {};
    if (state.videoEl) { try { state.videoEl.srcObject = null; } catch (e) {} }
  }
  const err = new Error('superseded camera request');
  err.name = 'AbortError';
  throw err;
}

async function open(opts) {
  const o = opts || {};
  state.facing = o.facing || state.facing;
  state.quality = PRESETS[o.quality] ? o.quality : 'auto';
  state.deviceId = o.deviceId || null;
  state.torchMode = o.torchMode || 'off';
  state.fallbacks = [];
  state.hiResError = null;
  state.hiResWorks = null;
  const videoEl = o.video || state.videoEl || null;
  close();                 // 作废旧请求，并释放可能已死掉的 stream
  const seq = ++openSeq;   // 本次请求的 token
  state.videoEl = videoEl;

  const md = navigator.mediaDevices;
  if (!md || !md.getUserMedia) {
    const err = new Error('getUserMedia unavailable');
    err.name = 'NotSupportedError';
    throw err;
  }

  let stream = null, lastErr = null, usedLevel = 0;
  for (let level = 0; level <= 2; level++) {
    const c = buildConstraints(state.facing, state.deviceId, state.quality, level);
    try {
      stream = await md.getUserMedia(c);
      state.constraintsUsed = clone(c);
      usedLevel = level;
      break;
    } catch (e) {
      lastErr = e;
      state.fallbacks.push({ level: level, name: e.name || 'Error', message: e.message || '' });
      if (level === 0 && state.deviceId) {
        // 指定设备失败时先去掉 deviceId 再试同一档画质
        try {
          const c2 = buildConstraints(state.facing, null, state.quality, 0);
          stream = await md.getUserMedia(c2);
          state.constraintsUsed = clone(c2);
          usedLevel = 0;
          state.fallbacks.push({ level: 0, name: 'recovered', message: 'deviceId dropped' });
          break;
        } catch (e2) {
          lastErr = e2;
          state.fallbacks.push({ level: 0, name: e2.name || 'Error', message: 'deviceId dropped, still failed' });
        }
      }
    }
  }
  if (!stream) throw lastErr || new Error('getUserMedia failed');
  abortIfStale(seq, stream);

  state.stream = stream;
  state.track = stream.getVideoTracks()[0] || null;
  if (!state.track) { close(); throw new Error('No video track'); }
  state.track.addEventListener('ended', onEnded);
  if (state.videoEl) {
    state.videoEl.srcObject = stream;
    // autoplay / playsinline 已在 DOM 上声明；部分 WebView 仍可能拒绝 play()
    try { await state.videoEl.play(); } catch (e) { /* 首帧由 loop() 兜底 */ }
  }

  // 先枚举（有权限后 label 才可见），再读协商值，label 才能对上
  await enumerate();
  abortIfStale(seq, stream);
  refreshCaps();
  if (usedLevel > 0) state.fallbacks.push({ level: usedLevel, name: 'settled', message: 'looser constraints accepted' });

  if (state.torchMode === 'on') await setTorch(true);
  emit('framelab:devicechange');
  return snapshot();
}

function close() {
  openSeq++;   // 让仍在 await getUserMedia 的旧调用自动作废
  if (state.torchOn) setTorch(false);
  if (state.track) { try { state.track.removeEventListener('ended', onEnded); } catch (e) {} }
  if (state.stream) {
    try { state.stream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
  }
  if (state.videoEl) { try { state.videoEl.srcObject = null; } catch (e) {} }
  state.videoEl = null;
  state.stream = null; state.track = null;
  state.torchOn = false; state.caps = {}; state.settings = {};
  state.negotiated = null; state.constraintsUsed = null;
}

/* ---------------- 闪光灯 ----------------
 * Chromium 的 torch 是 advanced 约束，不是独立 API。
 * 前置摄像头基本没有补光灯，能力缺失或调用失败都要明确回传原因。 */
async function setTorch(on) {
  if (!state.track) return { ok: false, reason: 'no-track' };
  if (state.caps.torch !== true) return { ok: false, reason: 'no-capability' };
  try {
    await state.track.applyConstraints({ advanced: [{ torch: !!on }] });
    const s = safe(() => state.track.getSettings(), {}) || {};
    state.torchOn = !!on;
    state.torchVerified = has(s, 'torch') ? s.torch === !!on : false;
    state.torchError = null;
    emit('framelab:torchchange', { on: state.torchOn, verified: state.torchVerified });
    return { ok: true, verified: state.torchVerified };
  } catch (e) {
    state.torchError = e.name || 'Error';
    state.torchOn = false;
    state.torchSupported = false;
    emit('framelab:torchchange', { on: false, verified: false, error: state.torchError });
    return { ok: false, reason: state.torchError };
  }
}

/* 拍摄瞬间补光：开灯 → 等待硬件稳定 → 抓帧 → 关灯。
 * 这不是氙气闪光同步，只是短时常亮，且部分机型延迟不可控；
 * 因此只在「常亮」模式之外单独提供，且失败不影响成片。 */
async function withShutterFlash(grab) {
  if (state.torchMode !== 'shutter' || !state.torchSupported) return grab();
  const r = await setTorch(true);
  if (!r.ok) return grab();
  await wait(260);
  try { return await grab(); }
  finally { await setTorch(false); }
}

/* ---------------- 变焦 / 曝光 ---------------- */
function capRange(key) {
  const c = state.caps[key];
  if (!c) return null;
  if (Array.isArray(c)) return { kind: 'list', values: c, min: 0, max: c.length - 1, step: 1 };
  if (typeof c === 'object') return {
    kind: 'range', min: typeof c.min === 'number' ? c.min : 0,
    max: typeof c.max === 'number' ? c.max : 1,
    step: typeof c.step === 'number' ? c.step : 0.1,
    values: c.values || null
  };
  return null;
}
async function setAdvanced(key, value) {
  if (!state.track || !state.caps[key]) return { ok: false, reason: 'no-capability' };
  const patch = {};
  patch[key] = value;
  try {
    await state.track.applyConstraints({ advanced: [patch] });
    state.settings = safe(() => state.track.getSettings(), {}) || {};
    return { ok: true, actual: state.settings[key] };
  } catch (e) { return { ok: false, reason: e.name || 'Error' }; }
}

/* 点击画面测光 / 对焦（pointsOfInterest 只在少数机型可用） */
async function focusAt(x, y) {
  if (!state.caps.pointsOfInterest) return false;
  const r = await setAdvanced('pointsOfInterest', [{ x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) }]);
  return r.ok;
}

/* ---------------- 高分辨率成片 ----------------
 * Canvas 抓的是预览帧（受画质档限制）；ImageCapture.takePhoto() 能拿传感器
 * 原生分辨率。部分机型会冻结预览或抛错，一律静默降级，不打断拍摄。 */
async function grabHighRes() {
  if (typeof window.ImageCapture !== 'function') { state.hiResWorks = false; return null; }
  if (typeof window.createImageBitmap !== 'function') { state.hiResWorks = false; return null; }
  if (!state.track) return null;
  try {
    const ic = new ImageCapture(state.track);
    const blob = await ic.takePhoto();
    if (!blob || !blob.size) { state.hiResError = 'empty-blob'; state.hiResWorks = false; return null; }
    let bmp;
    try { bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' }); }
    catch (e) { bmp = await createImageBitmap(blob); }
    state.hiResWorks = true; state.hiResError = null;
    return bmp;
  } catch (e) {
    state.hiResWorks = false;
    state.hiResError = e.name || 'Error';
    return null;
  }
}

/* ---------------- 能力矩阵 ---------------- */
function capabilityMatrix() {
  const out = {};
  CAP_KEYS.forEach(function (k) {
    const c = state.caps[k];
    if (c === undefined) { out[k] = { supported: false, detail: '' }; return; }
    if (c === true) { out[k] = { supported: true, detail: 'boolean' }; return; }
    if (Array.isArray(c)) { out[k] = { supported: !!c.length, detail: c.join(' / ') }; return; }
    if (c && typeof c === 'object') {
      const bits = [];
      if (typeof c.min === 'number') bits.push(c.min + '…' + c.max);
      if (c.values) bits.push([].concat(c.values).join(' / '));
      out[k] = { supported: true, detail: bits.join(' · ') };
      return;
    }
    out[k] = { supported: !!c, detail: String(c) };
  });
  return out;
}

/* ---------------- 诊断报告 ---------------- */
function diagnostics() {
  const env = probeEnvironment();
  const n = state.negotiated || {};
  env.active = {
    source: state.track ? 'camera' : 'none',
    qualityPreset: state.quality,
    requested: n.requested || (PRESETS[state.quality] ? {
      width: PRESETS[state.quality].w, height: PRESETS[state.quality].h, fps: PRESETS[state.quality].fps
    } : null),
    negotiated: n.width ? { width: n.width, height: n.height, fps: n.fps, ratio: n.ratio, facing: n.facing, label: n.label } : null,
    downgraded: !!n.downgraded,
    constraintsUsed: state.constraintsUsed,
    fallbacks: clone(state.fallbacks),
    deviceIdHash: shortId(n.deviceId),
    capsError: state.capsError,
    torch: { mode: state.torchMode, on: state.torchOn, supported: state.torchSupported, verified: state.torchVerified, error: state.torchError },
    hiRes: { supported: env.api.ImageCapture, works: state.hiResWorks, error: state.hiResError },
    captures: state.captureCount,
    lastCapture: state.lastCapture
  };
  env.capabilities = state.track ? capabilityMatrix() : null;
  env.devices = state.devices.map(function (x) {
    return { label: x.label, facing: x.facing, idHash: shortId(x.id) };
  });
  env.quirks = KNOWN_QUIRKS.map(function (x) { return x.id; });
  return env;
}

function diagnosticsText() {
  const r = diagnostics();
  const a = r.active;
  const L = [
    'FrameLab 设备诊断 / Device report',
    '----------------------------------------',
    'Time      : ' + r.at,
    'App       : ' + r.app + ' (' + r.lang + ')',
    'UA        : ' + r.ua,
    'Platform  : ' + r.platform + ' | ' + r.protocol + ' | secure=' + r.secureContext + ' | standalone=' + r.standalone,
    'Screen    : ' + r.screen.w + 'x' + r.screen.h + ' @' + r.screen.dpr,
    'APIs      : ' + Object.keys(r.api).map(function (k) { return k + '=' + (r.api[k] ? 1 : 0); }).join(' '),
    'Cameras   : ' + (r.devices.length ? r.devices.map(function (x) { return x.label + '[' + (x.facing || '?') + ']'; }).join(' | ') : 'none'),
    'Preset    : ' + a.qualityPreset,
    'Requested : ' + JSON.stringify(a.requested),
    'Negotiated: ' + (a.negotiated ? JSON.stringify(a.negotiated) : 'n/a (camera not running)'),
    'Fallbacks : ' + JSON.stringify(a.fallbacks),
    'Torch     : ' + JSON.stringify(a.torch),
    'High-res  : ' + JSON.stringify(a.hiRes),
    'CapsError : ' + (a.capsError || 'none'),
    'Capabilities:'
  ];
  if (r.capabilities) {
    Object.keys(r.capabilities).forEach(function (k) {
      const c = r.capabilities[k];
      L.push('  ' + (c.supported ? '[Y] ' : '[ ] ') + k + (c.detail ? ' :: ' + c.detail : ''));
    });
  } else L.push('  (camera not running)');
  L.push('----------------------------------------');
  L.push('Full JSON follows:');
  L.push(JSON.stringify(r, null, 2));
  return L.join('\n');
}

function snapshot() {
  return {
    running: !!state.track,
    trackState: state.track ? state.track.readyState : 'none',
    muted: state.track ? !!state.track.muted : true,
    facing: state.facing, quality: state.quality, deviceId: state.deviceId,
    devices: state.devices.slice(), caps: clone(state.caps), settings: clone(state.settings),
    negotiated: state.negotiated ? clone(state.negotiated) : null,
    downgraded: !!(state.negotiated && state.negotiated.downgraded),
    fallbacks: clone(state.fallbacks), capsError: state.capsError,
    torch: { mode: state.torchMode, on: state.torchOn, supported: state.torchSupported, verified: state.torchVerified, error: state.torchError },
    hiRes: { works: state.hiResWorks, error: state.hiResError },
    matrix: capabilityMatrix()
  };
}

window.FrameLabDevice = {
  PRESETS: PRESETS, PRESET_ORDER: PRESET_ORDER, CAP_KEYS: CAP_KEYS, KNOWN_QUIRKS: KNOWN_QUIRKS,
  probeEnvironment: probeEnvironment,
  enumerate: enumerate,
  open: open,
  close: close,
  setTorchMode: function (m) { state.torchMode = m; if (m !== 'on') return setTorch(false); return setTorch(true); },
  setTorch: setTorch,
  withShutterFlash: withShutterFlash,
  capRange: capRange,
  setAdvanced: setAdvanced,
  focusAt: focusAt,
  grabHighRes: grabHighRes,
  capabilityMatrix: capabilityMatrix,
  diagnostics: diagnostics,
  diagnosticsText: diagnosticsText,
  snapshot: snapshot,
  noteCapture: function (meta) { state.captureCount++; state.lastCapture = meta || null; }
};
})();
