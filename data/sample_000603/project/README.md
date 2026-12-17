# sample_000603 · Isometric Field — ISO WAVE 03

**类型**：程序化动效（Code to Video）　**规格**：1920×1080 / 30 fps / 14.0 s / H.264 MP4
**工程形态**：Canvas 2D（HTML + CSS + JavaScript），无外部素材、无第三方库

## 动效说明
13×13 个 2:1 等距立方体（169 个）按 `sin(0.52i + 0.41j − 1.7t)` 行波起伏，配色按列相位轮转（6 色盘）；入场时按 `i+j` 顺序从高处落位；9.6 s 起整体落平并淡出，11 s 起标题 `ISO WAVE 03` 与副标落版（落版处加柔化底衬保证可读）。

## 文件结构
```
sample_000603/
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
| `N` | 13 | 每边立方体数（13×13 = 169） |
| `hw` / `hh` | 54 / 27 | 2:1 等距半宽 / 半高 |
| `base` / `amp` | 22 / 78 px | 基准高度 / 波幅 |
| `waveSpeed` | 1.7 rad/s | 行波角速度 |
| 入场 | 按 `i+j` 错峰 `0.045 s`，落高 120 px | 波浪式落位 |
| 落平 | 9.6 s 起 2.2 s，高度 ×(1−0.86)，10.3 s 起淡出至 6% | 收束 |
| 配色 | `#DE4A26` `#C6952C` `#6B7A48` `#2E3A46` `#B4552F` `#8C9A5B` | 六色盘（顶/左/右面用同色 −14% / −30% / +16% 调明暗） |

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
