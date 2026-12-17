# sample_000601 · Kinetic Typography — MOTION / GRAPH

**类型**：程序化动效（Code to Video）　**规格**：1920×1080 / 30 fps / 14.0 s / H.264 MP4
**工程形态**：Canvas 2D（HTML + CSS + JavaScript），无外部素材、无第三方库

## 动效说明
三段式排版动效：① MOTION 逐字自遮罩升起、橙色下划线生长；② 换词 GRAPH 并出中英副标；③ 编号条目 01/02/03 与右上双层圆弧落版。

## 文件结构
```
sample_000601/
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
| `word1` / `word2` | `MOTION` / `GRAPH` | 两段主词 |
| `wordSize` / `wordTracking` / `wordBaseline` | 300 / -8 / 690 | 主词字号、字距、基线 |
| `margin` | 120 | 版心边距 |
| `stagger` | 0.085 s（主词入场）、0.075 s（出场） | 逐字错峰 |
| `dur` | 0.95 s 入场 / 0.45–0.5 s 出场 | 单字母动效时长 |
| 时间点 | MOTION 0.55→3.45；GRAPH 4.55→7.55；条目 8.95 / 9.65 / 10.35 | 主轴节拍 |
| 配色 | `#F6F0E5` 纸底 / `#15120E` 墨 / `#DE4A26` 朱橙 / `#C6952C` 金 | — |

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
