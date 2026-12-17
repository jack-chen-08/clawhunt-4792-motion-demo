#!/usr/bin/env python3
"""verify.py — 交付包自检：目录结构 / 视频实测参数 / metadata 一致 / 必填字段"""
from __future__ import annotations
import json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REQUIRED = ["sample_id", "video_path", "video_format", "resolution", "fps", "duration",
            "project_path", "project_format", "software", "render_type", "data_source"]


def probe(p: Path) -> dict:
    """用 ffmpeg -i 的 stderr 解析实测参数（本机无 ffprobe 时也可用）。"""
    import re
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p)], capture_output=True, text=True)
    txt = r.stderr
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", txt)
    dur = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    v = re.search(r"Video: (\w+).*? (\d{3,5})x(\d{3,5})", txt)
    f = re.search(r"([\d.]+) fps", txt)
    px = re.search(r"yuv\w+", txt)
    codec, w, h = v.group(1), int(v.group(2)), int(v.group(3))
    return dict(w=w, h=h, fps=round(float(f.group(1)), 3), codec=codec,
                pix=(px.group(0) if px else "-"), dur=round(dur, 3),
                frames=round(dur * float(f.group(1))))


def main() -> int:
    errs, rows = [], []
    lines = [json.loads(l) for l in (ROOT / "meta" / "metadata.jsonl").read_text("utf-8").splitlines() if l.strip()]
    assert len(lines) == 3, f"metadata 行数 {len(lines)}"
    for m in lines:
        sid = m["sample_id"]
        miss = [k for k in REQUIRED if k not in m or m[k] in (None, "")]
        if miss:
            errs.append(f"{sid}: 缺字段 {miss}")
        vp, pp = ROOT / m["video_path"], ROOT / m["project_path"]
        if not vp.is_file():
            errs.append(f"{sid}: 缺 {m['video_path']}"); continue
        if not pp.is_dir():
            errs.append(f"{sid}: 缺 {m['project_path']}"); continue
        if not (pp / m.get("project_entry", "index.html")).is_file():
            errs.append(f"{sid}: 缺入口 {m.get('project_entry')}")
        if not vp.parent.name == sid or not pp.parent.name == sid:
            errs.append(f"{sid}: 路径与 sample_id 不一致")
        p = probe(vp)
        exp = m["resolution"].split("x")
        if p["w"] != int(exp[0]) or p["h"] != int(exp[1]):
            errs.append(f"{sid}: 分辨率 {p['w']}x{p['h']} ≠ metadata {m['resolution']}")
        if abs(p["fps"] - float(m["fps"])) > 0.01:
            errs.append(f"{sid}: fps {p['fps']} ≠ {m['fps']}")
        if abs(p["dur"] - float(m["duration"])) > 0.15:
            errs.append(f"{sid}: 时长 {p['dur']} ≠ {m['duration']}")
        if p["w"] < 1920 or p["fps"] < 24 or p["dur"] < 10:
            errs.append(f"{sid}: 不满足硬指标（≥1080p / ≥24fps / ≥10s）")
        rows.append((sid, p["w"], p["h"], p["fps"], p["dur"], p["frames"], p["codec"], p["pix"], vp.stat().st_size))

    print("sample_id      W×H        fps   dur(s) frames codec  pix_fmt  size(MB)")
    for r in rows:
        print(f"{r[0]}  {r[1]}×{r[2]}  {r[3]:>5}  {r[4]:>6}  {r[5]:>5}  {r[6]:<6} {r[7]:<8} {r[8]/1e6:>6.2f}")
    if errs:
        print("\nFAIL:"); [print("  -", e) for e in errs]; return 1
    print("\nALL CHECKS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
