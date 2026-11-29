# FrameLab · Viewfinder

> A shooting-assistant PWA for creators: live viewfinder, circular target ring with on-screen text tips, framing replay and a shooting log.
> Frames never leave the device. Zero dependencies, zero build step, zero accounts.

[中文说明](README.md) · [Android APK: install & build](docs/BUILD_APK.md) · [First-time GitHub publishing walkthrough](docs/GITHUB_FIRST_RELEASE.md) · [Publishing guide](docs/PUBLISH_GITHUB.md) · [Android compatibility matrix](docs/DEVICE_COMPAT.md) · [Privacy](PRIVACY.md) · [Contributing](CONTRIBUTING.md)

**Live demo:** https://goukyy.github.io/framelab/
(Hosted on GitHub Pages over public HTTPS — open it on your phone and choose "Install app". Self-hosting is just serving these files over HTTPS.)

---

## What it is

A framing tool for people who publish episodic content. It focuses on two repetitive chores:

1. **Consistent framing across episodes** — a circular target ring over the live camera view; move the subject into it. Optionally overlay last episode's frame semi-transparently to replay the exact camera position.
2. **Reviewable shoots** — log camera position, score, light, subject and target settings to an on-device journal, exportable as JSON.

The guide runs on **explainable local rules** (saliency → composition point → how to move the phone). No frame is uploaded.

## Quick start

### On a phone (test build)

Open the link above. **Focus view is the default**: the screen holds only the live view, a circular target ring and the shutter — scoring, grids, guide bubbles and all six tabs are tucked away. Tap **Adjust ⌄** at the top or swipe down from the top edge to pull down the drawer with every control; **Full panel** inside restores the original two-column layout, and **Focus view** in the top bar hides it again. The choice is remembered. Tap the dimmed backdrop, swipe up on the drawer header, press Escape or use the back button to close it.

**Nothing is removed, only hidden**: camera, composition rules, filters, quality presets, torch, scan, framing replay, settings cards, light, journal, language switching and the guide all live in the drawer and behave exactly as they do in the full panel. A first-run banner points to the in-app **Guide** tab (8 steps + 10 FAQ, all three languages); the `?` button top-right reopens it anytime.

**Smart guide vs manual aim**: with the Smart guide chip on, the ring stays pinned to the scene's recommended composition point instead of jumping with the subject, and the reason is printed above it. Tap anywhere in the frame or drag the ring to switch to Manual aim — the ring then follows your finger only; tap the chip again to return to the recommendation. Picking a subject is a separate button, so it no longer competes with moving the ring.

**Scenes and selfies**: the drawer top row offers seven guides — people, scenery, animals, architecture, action, wide angle and selfie — each with its own composition, target point, ring size and reason, all still adjustable by hand. A flip button in the focus view switches cameras; the front camera defaults to selfie framing and each camera remembers the scene you picked. The basic loop is: **pick a scene → align the ring → scan → follow the text tips → shoot**.

- iPhone: Safari → Share → Add to Home Screen
- Android: Chrome → menu → Install app / Add to Home Screen
- **If Install says "Cannot install this app":** choose **Create shortcut** instead — identical features, it just opens as a browser tab. The test link is share-code protected, so the browser's installability check cannot fetch the manifest. A public HTTPS release installs normally; see the [publishing guide](docs/PUBLISH_GITHUB.md).

The **Install** button at the top right is a browser-only hint. Once the app is installed (standalone / home-screen mode, or the `appinstalled` event), the button and the install section inside the Guide tab are hidden — no install prompts remain inside the app.

Once installed it works offline. **A real camera requires HTTPS or localhost** — opening `index.html` via `file://` will not work. After switching away and back, or reopening the installed app, the camera session is restored automatically; a persistent reconnect bar appears only if repeated attempts fail.

### Android APK (no Chrome needed)

PWA installation depends on Chrome, and the share-code-protected test link also breaks installability checks. The delivery bundle therefore includes **`FrameLab-v0.8.apk`**: the same web app packaged inside a native WebView shell. It installs directly, needs no Chrome, no network and no account, and works fully offline.

Copy the APK to the phone → open it → allow installs from unknown sources → grant camera permission on first launch. Shots go **straight into the FrameLab album in the system gallery**, and the Install button is hidden. Full installation steps, permissions, signing/upgrade notes and troubleshooting are in the [APK guide](docs/BUILD_APK.md).

Rebuilding needs only Python 3 + JDK 11: `python3 android/build-apk.py` (official build-tools download on first run). A GitHub Actions workflow can also produce the APK from the repo.

### Run locally

```bash
python -m http.server 8777
# open http://localhost:8777
```

No camera? The app silently falls back to a demo view; every guide, score, log and export still works.

### Deploy

Upload every file in this directory (including `sw.js` and `manifest.webmanifest`) to any static host. HTTPS is the only requirement, because `getUserMedia` needs a secure context. No backend, no environment variables, no API keys.

> **Exclude local metadata before deploying** (`.workbuddy/`, `*.genie` — see `.gitignore`). Static servers often serve ordinary filenames inside dot-directories (e.g. `.workbuddy/memory/*.md`), and some hosts deploy by overlaying files, so old uploads are never removed. Publish from a clean directory. The Git repository already ignores these paths.

## Features

| Module | Details |
| --- | --- |
| Live view | Requests the rear camera on load; persists the intent, auto-reconnects after backgrounding / relaunch, force-rebuilds on the camera button; falls back to demo only when the camera is unwanted or unavailable |
| Focus view (default) | Full-screen viewfinder, target ring and shutter only; tap Adjust or swipe down from the top to pull out all six tabs and quick tools, and switch back to the full panel in one tap — features are hidden, not removed |
| Target ring | One dashed circle with a centre crosshair and four short ticks, sized against the short screen edge; draggable, resizable, snaps to thirds or golden points |
| Smart / manual aim | Smart pins the ring to the scene's recommended point with the reason on screen; tap or drag to take manual control, one tap to return |
| Scene guides | People, scenery, animals, architecture, action, wide angle and selfie — each with a composition, target point, ring size and reason, still adjustable by hand |
| Front / rear & selfie | One-tap flip in focus view; front camera defaults to selfie framing and each camera remembers your scene |
| Composition | 6 grid rules, subject scan, guide arrows with a text bubble (can be turned off separately) |
| Framing replay | Overlay a previous shot, live alignment score and nudge direction |
| Heuristic score | Level 25 / composition 30 / exposure 25 / tonal range 20, plus a gyroscope level |
| Settings cards | Target focal length / aperture / shutter / ISO for 4 subjects, with the reasoning |
| Light timing | Offline simplified NOAA solar position, golden / blue hour timeline, no API calls |
| Device & quality | 6 quality presets, multi-camera selection, torch, zoom / EV, native-resolution stills, capability matrix, diagnostics |
| Output | 6 film filters, JPEG quality, automatic JPG save on shutter (no download button), local journal, JSON export |
| Languages | 简体中文 / 繁體中文 / English, instant switch, persisted |
| In-app guide | Guide tab: 8-step walkthrough, 10 FAQ entries, first-run banner — fully translated |
| Android APK | Chrome-free standalone package, zero network permission, bundled assets, shots written directly to the system gallery, native camera-permission and file-picker bridging |

## Device & quality adaptation (v0.3)

Camera API behaviour varies wildly across Android ROMs and WebViews. Instead of dead controls, FrameLab **probes, then renders, then reports honestly**. The contract is documented at the top of [`device.js`](device.js):

- **Capability probe** — `getCapabilities()` drives the matrix. No `torch` → fill-light control disabled. No `zoom` / `exposureCompensation` → sliders hidden with an explanation.
- **Quality negotiation** — requests use `ideal`, never `exact`; `getSettings()` reads back the real resolution and frame rate. A 4K request that lands at 1080p is labelled auto-downgraded.
- **Progressive fallback** — exact constraints → drop `deviceId` → `facingMode` only → `video: true`. Every failure is recorded in the diagnostic report.
- **Torch** — `applyConstraints({advanced:[{torch:true}]})` for continuous fill light, with always-on and on-shutter modes. Failures disable the control and state the reason.
- **Native-resolution stills** — `ImageCapture.takePhoto()` where supported, silently falling back to a Canvas frame. Both paths share the same filter and crop.
- **Diagnostics** — copy / export UA, available APIs, negotiated values, capability matrix and fallback log, with `deviceId` hashed. **Attach it to any compatibility issue.**

See the [Android compatibility matrix](docs/DEVICE_COMPAT.md) for known quirks.

## v0.6: Android APK and direct gallery writes

- **Chrome-free distribution** — `android/` is a single-file `MainActivity.java` shell using only framework APIs (no AndroidX, Gradle or Android Studio). The whole web app lives in `assets/www` and is served by `shouldInterceptRequest` from the secure origin `https://appassets.androidplatform.net`, so `getUserMedia` works inside a WebView. The app declares **no INTERNET permission**; off-origin requests are blocked natively.
- **`window.FrameLabNative` bridge** — on shutter, JS streams the JPEG base64 to the native layer in 256 KB chunks, which writes straight into MediaStore's FrameLab album; on failure it falls back to the browser download. With the bridge present the Install button is hidden, Service Worker registration is skipped and an APK-specific FAQ appears. In a browser the object is absent and PWA behaviour is unchanged.
- **Camera & permissions** — runtime CAMERA permission plus `onPermissionRequest` granting only video capture; resume dispatches `framelab:nativeresume` to rebuild the camera session; a denied grant shows a localized hint. `onShowFileChooser` keeps sample / reference image imports working.
- **Build & delivery** — `android/build-apk.py` hand-builds with aapt2 / javac / d8 / zipalign / apksigner, signs with v1 + v2 + v3 and is reproducible. `.github/workflows/build-apk.yml` builds artifacts and release attachments. See the [APK guide](docs/BUILD_APK.md).
- Footer text, diagnostic `app` field and manifest version unified at v0.6; offline cache bumped to `framelab-shell-v7`.

## v0.5: session recovery and automatic saving

- **Camera session** — Switching an installed PWA to the background often suspends or releases the camera track without reloading the page, leaving a frozen video element and a button that still reads "Stop camera". The video source is now kept off-screen but in the render tree (`display:none` stops frame decoding on some Android WebViews). On `visibilitychange` / `pageshow` / `focus` the app calls `play()`, checks `track.readyState` plus `video.readyState`, rebuilds the whole stream when unhealthy and retries with backoff. Tapping the camera button always forces a rebuild. Concurrent `open()` calls are invalidated by a sequence token in `device.js`.
- **Automatic saving** — Pressing the shutter triggers a JPG download inside the same call chain; the manual download button is gone. Android saves to Downloads (most galleries index it), iOS to Downloads in the Files app, and the full-resolution preview can be long-pressed to save to Photos. The web has no API to write silently into the system gallery.
- **Install UI** — Hidden in standalone / home-screen mode; only browsers show the button and the install instructions.

## Honest limits

- **Physical aperture** is fixed on phones and not controllable from a web page. The settings card gives targets and the reasoning behind them.
- **Torch is a continuous fill light**, not hardware flash sync. "On shutter" briefly turns it on; latency varies by device.
- **Optical zoom** is unavailable in most mobile browsers. Stepping back two paces is the practical fix.
- **No large model** is attached. Subject detection is a local rule-based visual algorithm; no AI API is called.
- **No cloud sync.** The journal lives in `localStorage` on this device.
- **Writing directly into the system gallery (web build)** is not possible from a web page. Photos are saved to the system Downloads folder (usually picked up by gallery apps); iOS can also long-press the preview to save to Photos. A browser may ask for download confirmation the first time. **The Android APK solves this natively** — shots land in the FrameLab album.
- **The APK is not a native camera** — it still runs the web app in a WebView, so camera support depends on the system WebView build. Very old or heavily customized WebViews may lack `getUserMedia`; in that case use Chrome with the online build. See the [APK guide](docs/BUILD_APK.md) for install and upgrade caveats.

## Project layout

```
index.html            Markup (no framework)
style.css             Light theme, responsive
app.js                Viewfinder / guides / scoring / shutter / log / solar position
device.js             Capability layer: constraints, torch, zoom, ImageCapture, diagnostics
i18n.js               3-language dictionaries (base + v0.3 device / v0.4 guide / v0.5 session / v0.6 shell / v0.7 focus / v0.8 scene-guide extensions)
sw.js                 Offline cache v8 (network-first shell so test builds update immediately)
manifest.webmanifest  PWA manifest (relative paths, works under a Pages subfolder)
icon.svg              Vector icon
icon-*.png            192 / 512 / maskable / Apple touch icons (required for install)
android/              Chrome-free WebView shell: MainActivity.java, res/, assets/www/
android/build-apk.py  Gradle-free build (aapt2 -> javac -> d8 -> zipalign -> apksigner)
.github/workflows/build-apk.yml  GitHub Actions APK build
docs/BUILD_APK.md     APK install, permissions, signing, build and troubleshooting
docs/DEVICE_COMPAT.md Compatibility matrix
docs/PUBLISH_GITHUB.md GitHub / Pages publishing guide
```

Plain HTML / CSS / ES2017 JavaScript. No npm, no bundler, no CDN, no remote fonts.

## Open-source release

The repository is release-ready (MIT, bilingual README, contribution guide, privacy note, compatibility matrix, issue template, `.gitignore`). **GitHub Pages is the recommended host**: public HTTPS without a share code, which is exactly what PWA installation needs — and it doubles as the public source release.

Upload via the web UI, `git push`, or `gh` CLI; subpath notes, a pre-flight checklist and a post-release verification table are in [docs/PUBLISH_GITHUB.md](docs/PUBLISH_GITHUB.md). Remember to replace the test link at the top of this file with the live Pages URL.

Once the repo is pushed, `.github/workflows/build-apk.yml` can produce an Android APK from the Actions tab — handy for sending a link to testers without Chrome. **Never commit the signing keystore to a public repo**; see the [APK guide](docs/BUILD_APK.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The most valuable contribution is **real device data**: open the Device tab on your Android phone, export the diagnostic report and file it through the [compatibility issue template](.github/ISSUE_TEMPLATE/device-compat.yml).

## License

[MIT](LICENSE) — commercial use, modification and closed-source redistribution are permitted with the copyright notice retained.
