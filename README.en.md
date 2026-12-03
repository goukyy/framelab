# FrameLab · Viewfinder

A shooting assistant for creators: live viewfinder, circular target ring, explainable framing guidance, framing replay and a local shooting log. Frames are processed on the device only. No dependencies, no build step, no accounts.

[简体中文](README.md) · [Android package](docs/BUILD_APK.md) · [Device compatibility](docs/DEVICE_COMPAT.md) · [iOS notes](docs/IOS_DISTRIBUTION.md) · [Privacy](PRIVACY.md) · [Changelog](CHANGELOG.md)

Live demo: https://goukyy.github.io/framelab/

## Quick start

Open the link on a phone. Use Safari on iPhone and a PWA-capable browser on Android.

**Focus view is the default**: full-screen frame, circular target ring and shutter. Tap **Adjust** at the top or swipe down from the top edge to reveal the drawer with every feature; tap **Full panel** to return to the two-column layout. Features are hidden, never removed.

The loop is: **pick a scene → align the ring → scan → follow the text tips → shoot.**

- Top chip **Smart guide**: the ring stays at the scene's recommended position with the reason shown above it. Tap anywhere in the frame or drag the ring to switch to **Manual**; tap the chip again to return to the recommendation.
- The drawer offers seven scenes — people, scenery, animals, buildings, motion, wide and selfie — each with its own composition rule, target point, ring size and tip. Manual overrides remain available.
- Flip between rear and front cameras from the focus view. Front camera defaults to selfie framing; each facing remembers its own scene choice.
- Add to home screen with Safari's Share → Add to Home Screen, or the browser menu on Android. It then works offline. A real camera feed requires HTTPS or localhost.

### Android package

For users who would rather not go through PWA installation, the APK bundles all assets, needs neither Chrome nor a network connection and requires no account. Allow camera access on first launch; photos go straight to the FrameLab album in the system gallery. See [Android package](docs/BUILD_APK.md).

### Run locally

```bash
python -m http.server 8777
# open http://localhost:8777
```

Without camera access the app quietly falls back to a demo frame while guidance, scoring, the log and export keep working. Deploy the directory to any HTTPS static host; there is no backend, environment variable or API key.

## Features

| Area | What it does |
| --- | --- |
| Live viewfinder | Opens the camera, restores after backgrounding or relaunch; falls back to demo without permission |
| Focus view | Frame, ring and shutter only; all controls live in the dropdown drawer |
| Target ring | Dashed circle with centre cross and four ticks; draggable, resizable, snaps to thirds or golden points |
| Smart / manual | Smart holds the recommended point and explains why; manual follows your hand; one tap switches |
| Scene guidance | Seven subjects with their own rule, point, ring size and action tip |
| Front / rear and selfie | Front camera defaults to selfie framing; each facing remembers its scene |
| Composition | Six grid rules, subject scan, movement tips and text bubbles |
| Framing replay | Overlay the previous shot and read live alignment feedback |
| Scoring | Heuristic score for level, composition, exposure and depth, plus a gyro level |
| Parameters and light | Subject parameter cards and locally calculated golden / blue hour |
| Device support | Quality negotiation, multiple lenses, torch, zoom / exposure, capability matrix and diagnostics |
| Shots and log | Six film filters, automatic JPG saving, local log and JSON export |
| Three languages | Simplified Chinese, Traditional Chinese and English, switched instantly and persisted |
| In-app guide | Eight steps and ten FAQ entries |

## Current release scope

- **v0.8.1** — on top of v0.8's scene guides and selfie framing, restored the screen-reader heading hierarchy and gave both images a default resource, improved text contrast and small-text readability, removed coloured glows and one-sided accent bars.
- **v0.8** — unified target-ring gestures (tap anywhere to place it), separate smart and manual modes, persistent recommendation reasons, seven scene guides, camera flip and selfie framing, expanded trilingual FAQ.
- Earlier changes are listed in the [changelog](CHANGELOG.md).

## Privacy and limits

Frames stay in memory and are never uploaded or stored. The log keeps metadata and thumbnails only. There are no accounts, backend, analytics SDK, third-party scripts or cookies. See [Privacy](PRIVACY.md).

Phone lenses have a fixed physical aperture; `torch` is a continuous light, not a flash synchronised with the shutter. The web version downloads a JPG instead of writing silently to the photo library; the Android APK handles that natively. The log lives on this device — export JSON regularly.

## Project layout

```
index.html / style.css        markup and styles
app.js                        viewfinder, guidance, scoring, shutter, log
device.js                     device capabilities and constraint negotiation
i18n.js                       three-language dictionary
sw.js / manifest.webmanifest  offline shell and PWA manifest
android/                      WebView shell and build script
ios/                          home-screen profile
docs/                         package, compatibility and iOS notes
```

The stack is plain HTML, CSS and ES2017 JavaScript — no npm, bundler, CDN or external fonts.

## Contributing and licence

Device compatibility reports and feature suggestions are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md).

[MIT](LICENSE) — commercial use, modification and closed-source redistribution are allowed with the copyright notice retained.
