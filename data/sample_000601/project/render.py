#!/usr/bin/env python3
"""render.py — 确定性渲染器：Canvas 帧 → PNG 序列 → H.264 MP4

用法（在 project/ 目录下）：
  python3 render.py                 # 渲染完整视频 → ../video.mp4
  python3 render.py --preview 12    # 只出 12 张等距帧拼图 → preview.jpg（自检用）
  python3 render.py --frames 0-90   # 只渲染指定帧区间（调试用）

依赖：Python 3.9+、playwright（含 Chromium）、ffmpeg
说明：动画是 t 的纯函数（window.seekFrames(i)），所以逐帧截图与实时播放结果一致；
      渲染过程不依赖系统时钟，可任意次重复得到同一视频。
"""
from __future__ import annotations
import argparse, glob, os, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
W, H = 1920, 1080


def find_chromium() -> str:
    cands = sorted(glob.glob(os.path.expanduser("~/.cache/ms-playwright/chromium-*/chrome-linux/chrome")))
    if cands:
        return cands[-1]
    for name in ("chromium", "chromium-browser", "google-chrome"):
        p = shutil.which(name)
        if p:
            return p
    raise SystemExit("找不到 Chromium：请先 `playwright install chromium`")


def render_pngs(outdir: Path, frames: list[int]) -> None:
    from playwright.sync_api import sync_playwright
    outdir.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=find_chromium(),
                                    args=["--no-sandbox", "--force-color-profile=srgb"])
        page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        page.goto((HERE / "index.html").as_uri() + "?render=1")
        page.evaluate("document.fonts.ready.then(()=>1)")
        dur = page.evaluate("window.DURATION")
        fps = page.evaluate("window.FPS")
        total = round(dur * fps)  # 第 total 帧 = 末尾静帧
        for i in frames:
            page.evaluate(f"window.seekFrames({i})")
            page.screenshot(path=str(outdir / f"f_{i:04d}.png"))
        browser.close()
    return dur, fps, total


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", type=int, default=0, help="只抽 N 帧拼联系表")
    ap.add_argument("--frames", default="", help="如 0-90 或 15,45,90")
    ap.add_argument("--out", default=str(HERE.parent / "video.mp4"))
    ap.add_argument("--keep", action="store_true", help="保留中间 PNG 序列")
    args = ap.parse_args()

    tmp = Path(tempfile.mkdtemp(prefix=f"render_{HERE.parent.name}_"))
    try:
        # 先取元数据（第 0 帧）
        dur, fps, total = render_pngs(tmp, [0])
        n_frames = total + 1  # 0..total inclusive → 时长 = total/fps
        print(f"[meta] duration={dur}s fps={fps} frames={n_frames}")

        if args.preview:
            picks = [round(i * total / (args.preview - 1)) for i in range(args.preview)]
            render_pngs(tmp, picks)
            from PIL import Image
            cols, rows = 4, 3
            tw, th = 480, 270
            sheet = Image.new("RGB", (cols * tw, rows * th), (18, 18, 18))
            for k, i in enumerate(picks[: cols * rows]):
                im = Image.open(tmp / f"f_{i:04d}.png").convert("RGB").resize((tw, th))
                sheet.paste(im, ((k % cols) * tw, (k // cols) * th))
            out = HERE.parent / "preview.jpg"
            sheet.save(out, quality=88)
            print(f"[preview] {out}  (frames {picks})")
            return 0

        if args.frames:
            if "-" in args.frames:
                a, b = args.frames.split("-")
                fl = list(range(int(a), int(b) + 1))
            else:
                fl = [int(x) for x in args.frames.split(",")]
        else:
            fl = list(range(n_frames))

        render_pngs(tmp, fl)
        print(f"[render] {len(fl)} frames png")

        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps),
               "-i", str(tmp / "f_%04d.png"), "-c:v", "libx264", "-preset", "slow",
               "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", args.out]
        subprocess.run(cmd, check=True)
        print(f"[encode] {args.out}")
        if args.keep:
            shutil.copytree(tmp, HERE.parent / "_frames", dirs_exist_ok=True)
        return 0
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
