#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 iOS Web Clip 配置描述文件（.mobileconfig）。

它把一个带图标、可全屏打开的 FrameLab 入口装到 iPhone 主屏，
**不是**把网页资源内置进来的离线应用：图标只是入口，内容仍从 URL 加载。

用法：
    python ios/make_webclip.py                          # 默认指向当前测试链接
    python ios/make_webclip.py --url https://用户名.github.io/framelab/
    python ios/make_webclip.py --url URL --output ios/FrameLab-WebClip.mobileconfig

发布到公开 HTTPS 地址后请用 --url 重新生成，测试链接带访问码，
换地址后旧描述文件里的入口会失效。

只需要 Python 3 标准库，无第三方依赖。
SPDX-License-Identifier: MIT
"""

import argparse
import base64
import plistlib
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_URL = "https://framelab-viewfinder.app.workbuddy.host/?sharecode=YQZVQ7S6OD"
ICON = ROOT / "apple-touch-icon.png"
NAMESPACE = uuid.UUID("6f0e8d3a-6d0b-4f18-9b6e-9b8f7a2c1d40")


def fixed_uuid(name):
    """固定 UUID，保证同一份配置每次生成结果一致，便于比对。"""
    return str(uuid.uuid5(NAMESPACE, name)).upper()


def build(url, label, display_name, icon_bytes):
    clip = {
        "PayloadType": "com.apple.webClip.managed",
        "PayloadIdentifier": "cn.framelab.webclip.item",
        "PayloadUUID": fixed_uuid("webclip-item"),
        "PayloadVersion": 1,
        "PayloadDisplayName": label,
        "URL": url,
        "Label": label,
        "Icon": icon_bytes,
        "FullScreen": True,      # 从主屏启动时隐藏 Safari 界面
        "IsRemovable": True,     # 允许用户自行删除
        "Precomposed": False,
    }
    return {
        "PayloadType": "Configuration",
        "PayloadIdentifier": "cn.framelab.webclip.profile",
        "PayloadUUID": fixed_uuid("webclip-profile"),
        "PayloadVersion": 1,
        "PayloadDisplayName": display_name,
        "PayloadDescription": (
            "在主屏幕添加 FrameLab 取景台的图标。图标是网页入口，"
            "应用内容从所选网址加载，需要联网；不会在本机安装任何程序，"
            "也不会读取照片或通讯录。"
        ),
        "PayloadOrganization": "FrameLab",
        "PayloadRemovalDisallowed": False,
        "PayloadContent": [clip],
    }


def main():
    ap = argparse.ArgumentParser(description="生成 iOS Web Clip 描述文件")
    ap.add_argument("--url", default=DEFAULT_URL, help="应用入口地址（必须 HTTPS）")
    ap.add_argument("--label", default="FrameLab", help="主屏图标下方的名称")
    ap.add_argument("--display-name", default="FrameLab 取景台 · 主屏入口",
                    help="安装时显示的描述文件名称")
    ap.add_argument("--output", default=str(ROOT / "ios" / "FrameLab-WebClip.mobileconfig"),
                    help="输出文件路径")
    args = ap.parse_args()

    if not args.url.lower().startswith("https://"):
        raise SystemExit("入口必须是 HTTPS 地址：摄像头只在安全源下可用")
    if not ICON.exists():
        raise SystemExit("找不到图标：%s" % ICON)

    icon_bytes = ICON.read_bytes()
    profile = build(args.url, args.label, args.display_name, icon_bytes)
    out = Path(args.output)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(plistlib.dumps(profile, fmt=plistlib.FMT_XML, sort_keys=False))

    # 回读自检：确认 URL、图标与全屏标记都写进去了
    check = plistlib.loads(out.read_bytes())
    item = check["PayloadContent"][0]
    assert item["URL"] == args.url
    assert item["Icon"] == icon_bytes
    assert item["FullScreen"] is True
    print("已生成：%s" % out)
    print("  入口：%s" % args.url)
    print("  图标：%s（%d 字节，base64 长度 %d）"
          % (ICON.name, len(icon_bytes), len(base64.b64encode(icon_bytes))))
    print("  大小：%d 字节" % out.stat().st_size)
    print("  提示：描述文件未签名，iOS 会显示「未签名」，需手动确认安装。")


if __name__ == "__main__":
    main()
