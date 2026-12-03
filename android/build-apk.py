#!/usr/bin/env python3
"""Build the FrameLab Android APK without Gradle / Android Studio / AndroidX.

Pipeline:
  sync web assets -> aapt2 compile/link -> javac -> d8 -> zipalign -> apksigner

Only Python 3, a JDK (11+) and the official Android build-tools / platform are
needed. Missing SDK pieces are downloaded from dl.google.com automatically.

Usage:
    python android/build-apk.py                 # build into project root
    python android/build-apk.py --out x.apk    # custom output path
    python android/build-apk.py --sdk DIR      # reuse an SDK cache
    python android/build-apk.py --no-sync      # keep existing assets/www

SPDX-License-Identifier: MIT
"""
import argparse
import hashlib
import os
import shutil
import subprocess
import sys
import urllib.request
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
BUILD = HERE / "build"
ASSETS_WWW = HERE / "assets" / "www"
REPO = "https://dl.google.com/android/repository/"
BT = "35.0.1"
PLATFORM_ZIP = "platform-35_r02.zip"
VERSION_NAME = "0.8.1"
VERSION_CODE = "81"
MIN_SDK = "24"
TARGET_SDK = "34"
KEYSTORE = HERE / "keystore" / "framelab.jks"
KEY_ALIAS = "framelab"
# 签名口令由环境变量提供，不写入仓库。
KEY_PASS = os.environ.get("FRAMELAB_KEY_PASS")
if not KEY_PASS:
    raise SystemExit("请先设置 FRAMELAB_KEY_PASS 环境变量后再构建。")

WEB_FILES = [
    "index.html", "app.js", "device.js", "i18n.js", "style.css", "sw.js",
    "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png",
    "icon-maskable-512.png", "apple-touch-icon.png",
]


def run(cmd, **kw):
    print("  $", " ".join(str(c) for c in cmd[:6]), "..." if len(cmd) > 6 else "")
    return subprocess.run([str(c) for c in cmd], check=True,
                          stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                          text=True, errors="replace", **kw)


def host_tag():
    if sys.platform.startswith("win"):
        return "windows"
    if sys.platform == "darwin":
        return "macosx"
    return "linux"


def exe(name, folder):
    p = folder / name
    return p.with_suffix(".exe") if sys.platform.startswith("win") else p


def download(url, dest):
    if dest.exists():
        print("  cached", dest.name)
        return
    print("  downloading", url)
    tmp = dest.with_suffix(dest.suffix + ".part")
    with urllib.request.urlopen(url, timeout=180) as r, open(tmp, "wb") as f:
        shutil.copyfileobj(r, f)
    tmp.replace(dest)


def find_sdk(root):
    """Locate build-tools and android.jar in either our cache layout or a
    standard sdkmanager layout (build-tools/<ver>, platforms/android-N)."""
    bt = None
    base = root / "build-tools"
    if base.exists():
        for d in sorted(base.iterdir(), reverse=True):
            if d.is_dir() and ((d / "aapt2").exists() or (d / "aapt2.exe").exists()):
                bt = d
                break
    jar = None
    for base in (root / "platform", root / "platforms"):
        if not base.exists():
            continue
        for d in sorted(base.iterdir(), reverse=True):
            if d.is_dir() and (d / "android.jar").exists():
                jar = d / "android.jar"
                break
        if jar:
            break
    return bt, jar


def ensure_sdk(root):
    """Return (build_tools_dir, android_jar), downloading official zips if needed."""
    root = Path(root)
    root.mkdir(parents=True, exist_ok=True)
    bt_root, android_jar = find_sdk(root)

    if bt_root is None:
        zname = "build-tools_r%s_%s.zip" % (BT, host_tag())
        z = root / zname
        download(REPO + zname, z)
        print("  unpacking", zname)
        with zipfile.ZipFile(z) as f:
            f.extractall(root / "build-tools")
        bt_root, android_jar = find_sdk(root)
    if android_jar is None:
        download(REPO + PLATFORM_ZIP, root / PLATFORM_ZIP)
        print("  unpacking", PLATFORM_ZIP)
        with zipfile.ZipFile(root / PLATFORM_ZIP) as f:
            f.extractall(root / "platform")
        bt_root, android_jar = find_sdk(root)

    if bt_root is None or android_jar is None:
        raise SystemExit("Could not locate build-tools / android.jar under %s" % root)

    # zipfile.extractall() drops Unix mode bits; restore +x on Linux/macOS.
    if not sys.platform.startswith("win"):
        for name in ("aapt2", "zipalign", "aapt", "aidl", "apksigner", "d8",
                     "dexdump", "split-select", "bcc_compat"):
            p = bt_root / name
            if p.exists():
                p.chmod(0o755)

    for p in (exe("aapt2", bt_root), exe("zipalign", bt_root),
              bt_root / "lib" / "d8.jar", bt_root / "lib" / "apksigner.jar",
              android_jar):
        if not p.exists():
            raise SystemExit("SDK file missing: %s" % p)
    return bt_root, android_jar


def sync_web():
    ASSETS_WWW.mkdir(parents=True, exist_ok=True)
    keep = set(WEB_FILES)
    for f in ASSETS_WWW.iterdir():
        if f.is_file() and f.name not in keep:
            f.unlink()
    for name in WEB_FILES:
        src = ROOT / name
        if not src.exists():
            raise SystemExit("Missing web asset: %s" % src)
        shutil.copy2(src, ASSETS_WWW / name)
    print("  synced %d web assets" % len(WEB_FILES))


def ensure_keystore():
    if KEYSTORE.exists():
        return
    KEYSTORE.parent.mkdir(parents=True, exist_ok=True)
    print("  generating self-signed test keystore")
    run(["keytool", "-genkeypair", "-alias", KEY_ALIAS, "-keyalg", "RSA",
         "-keysize", "2048", "-validity", "10950", "-storetype", "PKCS12",
         "-keystore", KEYSTORE, "-storepass", KEY_PASS, "-keypass", KEY_PASS,
         "-dname", "CN=FrameLab, OU=Open Source, O=FrameLab, L=Shanghai, ST=Shanghai, C=CN"])


def build(sdk, out, do_sync):
    if BUILD.exists():
        shutil.rmtree(BUILD)
    (BUILD / "compiled").mkdir(parents=True)
    (BUILD / "gen").mkdir()
    (BUILD / "classes").mkdir()
    (BUILD / "dex").mkdir()

    if do_sync:
        sync_web()
    ensure_keystore()
    bt, android_jar = ensure_sdk(sdk)
    aapt2 = exe("aapt2", bt)
    zipalign = exe("zipalign", bt)
    d8 = bt / "lib" / "d8.jar"
    apksigner = bt / "lib" / "apksigner.jar"

    print("[1/7] aapt2 compile resources")
    run([aapt2, "compile", "--dir", HERE / "res", "-o", BUILD / "compiled"])
    flats = sorted(str(p) for p in (BUILD / "compiled").rglob("*.flat"))
    if not flats:
        raise SystemExit("no compiled resources")

    print("[2/7] aapt2 link")
    link = [aapt2, "link", "-o", BUILD / "base.apk", "-I", android_jar,
            "--manifest", HERE / "AndroidManifest.xml",
            "--java", BUILD / "gen",
            "--min-sdk-version", MIN_SDK, "--target-sdk-version", TARGET_SDK,
            "--version-code", VERSION_CODE, "--version-name", VERSION_NAME,
            "-A", HERE / "assets", "--auto-add-overlay"]
    for f in flats:
        link += ["-R", f]
    run(link)

    print("[3/7] javac")
    java_sources = [str(p) for p in (HERE / "java").rglob("*.java")]
    java_sources += [str(p) for p in (BUILD / "gen").rglob("R.java")]
    if not java_sources:
        raise SystemExit("no java sources")
    run(["javac", "--release", "11", "-encoding", "UTF-8", "-Xlint:-options",
         "-cp", android_jar, "-d", BUILD / "classes"] + java_sources)

    print("[4/7] d8 -> classes.dex")
    classes = [str(p) for p in (BUILD / "classes").rglob("*.class")]
    run(["java", "-cp", d8, "com.android.tools.r8.D8", "--lib", android_jar,
         "--min-api", MIN_SDK, "--output", BUILD / "dex"] + classes)

    print("[5/7] assemble APK")
    unsigned = BUILD / "unsigned.apk"
    with zipfile.ZipFile(BUILD / "base.apk") as src, \
            zipfile.ZipFile(unsigned, "w", zipfile.ZIP_DEFLATED) as dst:
        for item in src.infolist():
            dst.writestr(item, src.read(item.filename))
        # 固定时间戳，让同样源码 + 同样密钥的两次构建字节一致
        dex_info = zipfile.ZipInfo("classes.dex", (1980, 1, 1, 0, 0, 0))
        dex_info.compress_type = zipfile.ZIP_STORED
        dex_info.external_attr = 0o644 << 16
        dst.writestr(dex_info, (BUILD / "dex" / "classes.dex").read_bytes())

    print("[6/7] zipalign")
    aligned = BUILD / "aligned.apk"
    run([zipalign, "-f", "-p", "4", unsigned, aligned])

    print("[7/7] apksigner sign + verify")
    signed = BUILD / "signed.apk"
    run(["java", "-jar", apksigner, "sign",
         "--ks", KEYSTORE, "--ks-key-alias", KEY_ALIAS,
         "--ks-pass", "pass:" + KEY_PASS, "--key-pass", "pass:" + KEY_PASS,
         "--v1-signing-enabled", "true", "--v2-signing-enabled", "true",
         "--v3-signing-enabled", "true", "--out", signed, aligned])
    verify = run(["java", "-jar", apksigner, "verify", "--verbose",
                  "--print-certs", signed])
    print(verify.stdout.strip())

    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(signed, out)
    with zipfile.ZipFile(out) as z:
        names = set(z.namelist())
        shell = [n for n in names if n.startswith("assets/www/")]
    digest = hashlib.sha256(out.read_bytes()).hexdigest()
    print("\nAPK ready : %s" % out)
    print("size      : %d bytes (%.1f MB)" % (out.stat().st_size,
                                              out.stat().st_size / 1048576.0))
    print("SHA-256   : %s" % digest)
    print("embedded  : %d web assets, classes.dex=%s, AndroidManifest.xml=%s"
          % (len(shell), "classes.dex" in names, "AndroidManifest.xml" in names))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--sdk", default=os.environ.get("FRAMELAB_SDK",
                    str(ROOT.parent / "_android_sdk")), help="SDK cache dir")
    ap.add_argument("--out", default=str(ROOT / ("FrameLab-v%s.apk" % VERSION_NAME)))
    ap.add_argument("--no-sync", action="store_true", help="do not refresh assets/www")
    args = ap.parse_args()
    try:
        build(Path(args.sdk), args.out, not args.no_sync)
    except subprocess.CalledProcessError as e:
        print("\nBUILD FAILED\n" + (e.stdout or ""), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
