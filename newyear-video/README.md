# 点染新元 · 2027 元旦短片

竖屏 1080×1920 / 30fps / 38 秒。画面与配乐全部由程序生成，没有使用外部图片、视频或音乐素材。

| 时间 | 内容 |
|---|---|
| 0–10s | 一点墨，山河初成 |
| 10–19s | 一点青，万象更新 |
| 19–28s | 一点朱，旭日东升 |
| 28–38s | 红日 + 地平线化为「旦」字，元旦 2027 |

## 重新生成
依赖：`pip install numpy pillow opencv-python-headless numba` 与 ffmpeg。
字体（均为 OFL 开源授权，可商用，来自 google/fonts）：Ma Shan Zheng、Noto Serif SC，放入工作目录的 `fonts/`。
工作目录由 `src/scene.py` 与 `src/terrain.py`、`src/*.sh` 中的路径指定，换机器时需要修改。

1. `python3 terrain.py` 生成地形
2. `bash render.sh` 渲染画面
3. `python3 music.py music.wav` 生成配乐
4. ffmpeg 合成（母带均衡：`highpass=f=38,bass=g=-5:f=140,treble=g=4:f=2600,loudnorm=I=-15:TP=-1.5`）

改文案：`src/film.py` 里的 `CAP`（三段题字）和 `frame()` 末尾的 `smalltext`（落款）。
