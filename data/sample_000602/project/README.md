# sample_000602 · Geometric System — SHAPE GRID 02

**类型**：程序化动效（Code to Video）　**规格**：1920×1080 / 30 fps / 12.0 s / H.264 MP4
**工程形态**：Canvas 2D（HTML + CSS + JavaScript），无外部素材、无第三方库

## 动效说明
8×4 模块网格，32 个单元格按对角线错峰入场；每格每 1.5 s 切换一次形状（方 / 圆 / 四分之一圆 / 三角 / 半圆），切换时旧形状内缩、新形状外扩；暖色扫描带沿对角线来回扫过并高亮单元格；7.4 s 起网格收束、形状缩退，末段同心圆标记 + 标题 + 副标落版。

## 文件结构
```
sample_000602/
├── video.mp4          成片（由本目录 project/ 渲染，1:1 对应）
└── project/
    ├── index.html     入口（浏览器直接打开即实时播放）
    ├── style.css      画布样式
    ├── anim.js        全部动画逻辑与参数（顶部 CONFIG）
    ├── render.py      确定性渲染器（逐帧 seek → PNG → ffmpeg）
    └── README.md      本文件
```

## 关键参数（anim.js 顶部 `CONFIG`）
| 参数 | 值 | 含义 |
|---|---|---|
| `cols` / `rows` | 8 / 4 | 网格规模（32 格） |
| `cellMs` | 1500 | 单个形状驻留时长 |
| `margin` | 120 | 版心边距 |
| 形状序列 | 0 方 / 1 圆 / 2 四分之一圆 / 3 三角 / 4 半圆 | `shape()` 五种基本形 |
| 扫描带 | `sweepPos = -0.25 + 1.5·ease(t·0.20 mod 1)`，带宽 0.14（对角坐标） | 高亮带运动 |
| 收束 | 7.4 s 起 0.9 s 内网格与形状收束；8.15 s 圆标、8.75 s 标题 | 落版节拍 |
| 配色 | 墨 `#17140F` / 朱橙 `#DE4A26` / 赭黄 `#C6952C` / 橄榄 `#6B7A48` / 沙 `#E3D8C2` | — |

## 运行 / 复现
```bash
# 1) 看效果（实时播放，循环）
#    直接用 Chrome / Chromium 打开 index.html

# 2) 重新渲染成片（与交付的 video.mp4 一致）
pip install playwright pillow      # 需已安装 Chromium（playwright install chromium）与 ffmpeg
cd project && python3 render.py    # → ../video.mp4
python3 render.py --preview 12     # 只出 12 帧联系表 preview.jpg（自检）
```

**确定性**：动画是时间 t 的纯函数（`window.seekFrames(i)`），无 `Math.random`、无系统时钟
（颗粒噪点用 LCG 按帧号播种）。因此**同一份代码在任何机器上逐帧重放结果一致**，
视频与代码严格对应；重复渲染输出字节近乎一致（x264 编码器线程差异除外）。

## 依赖
- Chromium 131（headless）/ Playwright（Python）
- ffmpeg（libx264，`-crf 17 -pix_fmt yuv420p`）
- 字体：**Noto Sans CJK SC**（系统字体，SIL Open Font License 1.1，可商用；本工程不随附字体文件，
  缺失时自动回退 DejaVu Sans）。渲染环境：Chromium 131.0.6778.33 / ffmpeg 9.0.2 / Python 3.12。

## 来源与授权
自主生产（self_produced），全部代码与图形为本工程原创程序化绘制；未使用任何第三方图片、
视频、模板或外部数据。无客户名称、无真实个人信息。
