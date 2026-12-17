# Motion Graph · 程序化动效（Code to Video）demo 交付包

对应订单：**Motion Graph 视觉动效数据 · 程序化动效 Code to Video（第 004/100 批）**
号段：`sample_000601` – `sample_000800`（本 demo 用 601–603 三组，均在单内号段）

## 目录结构（按客户交付结构）

```
motiongraph_code2video_batch004_demo/
├── data/
│   ├── sample_000601/
│   │   ├── video.mp4        1920×1080 / 30 fps / 14.0 s
│   │   └── project/         源代码 + 渲染脚本 + README（入口 index.html）
│   ├── sample_000602/       1920×1080 / 30 fps / 12.0 s
│   └── sample_000603/       1920×1080 / 30 fps / 14.0 s
├── meta/
│   └── metadata.jsonl       3 行，UTF-8，字段按客户规范
├── verify.py                自检脚本：核对视频技术参数、目录结构、metadata 与文件一致性
└── README.md                本文件
```

## 三组的差异（不是"换色/换字"的近重复）

| sample | 视觉系统 | 运动机制 | 时长 | 主要元素 |
|---|---|---|---|---|
| 601 | 排版动效（kinetic typography） | 逐字遮罩升降 + 下划线生长 + 条目错峰入场 | 14.0 s | 主词、细线骨架、圆弧落版 |
| 602 | 模块网格图形系统 | 8×4 单元格按对角线错峰，形状按时间轮转 + 扫描带 | 12.0 s | 五种几何形、同心圆标记 |
| 603 | 等距高度场 | 13×13 立方体 sin 行波 + 颜色相位轮转 + 整体落平 | 14.0 s | 169 个等距立方体、标题落版 |

三组共用一套工程范式（Canvas 2D + 虚拟时钟 `seekFrames(i)` + 确定性渲染），
视觉语言统一（暖纸底色 / 墨 / 朱橙 / 赭黄 / 橄榄），但构图、运动逻辑、元素种类完全不同。

## 工程可复现性（客户验收项「工程可复现性」）

- 动画状态是时间 t 的纯函数：`window.seekFrames(i)` 决定第 i 帧的全部像素；没有 `Math.random`、
  没有系统时钟、没有实时 `requestAnimationFrame` 参与渲染路径（仅在浏览器直接打开时实时播放）。
- `project/render.py` 用无头 Chromium 逐帧调用 `seekFrames(i)` 截图，再以 ffmpeg 编码
  （`libx264 -crf 17 -pix_fmt yuv420p`，30 fps），因此 `video.mp4` 与 `project/` 严格对应。
- 重跑 `python3 render.py` 可复现同一成片；`--preview N` 只输出联系表供自检。

## 运行环境

| 组件 | 版本 | 说明 |
|---|---|---|
| Chromium（headless） | 131.0.6778.33 | 经 Playwright 驱动，也可用任意 Chromium/Chrome |
| Playwright（Python） | 1.x | 仅渲染脚本需要 |
| ffmpeg | 9.0.2 | libx264 编码 |
| Python | 3.9+（实测 3.12） | 渲染与自检脚本 |
| 字体 | Noto Sans CJK SC（系统字体，OFL 1.1） | 未随工程分发字体文件；缺失时回退 DejaVu Sans |

## 数据来源与授权

- `data_source`: `self_produced`（自主生产）——程序化绘制，全部图形由代码生成；
- 未使用任何第三方图片 / 视频 / 模板 / 外部数据集；无客户名称、无真实个人信息；
- 字体为系统自带开源字体（Noto Sans CJK SC，SIL Open Font License 1.1），仅按名称引用，
  不随工程分发字体文件。

## 自检

```bash
python3 verify.py    # 检查 3 组：目录结构、ffprobe 实测参数、metadata 必填字段、路径存在性
```
