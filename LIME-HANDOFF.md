# 2mv · Personal Branding / Digital Product / Physical Product

圆桌和后续房间请继续使用 `app`、`product`、`person`。三类在 `src/sections/story/kind.ts` 统一指向 `public/media/kind/lime/`。类别名称用于圆桌、选择卡片和辅助功能标签。类别 ID 保持不变。护肤瓶的素材用 milk 前缀。

![护肤瓶](./public/media/kind/lime/Milk.png)

| ID | 页面显示 | 圆桌和旅途 | 剪辑房与最终成片 |
| --- | --- | --- | --- |
| app | Digital Product | 彩色九宫格主屏，中间是黑底青柠绿像素眼 | [中央图标弹出，九个图标旋转重组](./public/media/kind/lime/app-film.mp4) |
| product | Physical Product | 暖灰色磨砂护肤瓶，短圆盖，竖排 milk | [倒瓶滴落、液面飞溅、涟漪中的整瓶特写](./public/media/kind/lime/milk-film.mp4) |
| person | Personal Branding | 双髻、绿发夹、银墨镜的悬浮大头 | [侧眼、推眼镜、闪光抓拍](./public/media/kind/lime/person-film.mp4) |

## 接口

- 保留 TablePick 的原生三秒轮换、弹簧、选择与链接表单。右侧向前进入中央，左侧绕到后面。选中后停止轮换。桌面阴影由 `lime-table.css` 读取相同的位移与深度，三项完整名称以白字沿桌缘弧线排列，与对应投影同步转动。点击名称和点击投影共用同一个选择逻辑。圆桌无 Replay 按钮。
- 每组含 obj、两个拍摄视角、thumb、5 张脚本分镜、竖片、首帧和时间轴图。Research 在项目根目录的 `research-local/` 里读取 TikTok 实拍片段和静帧，见 [原帖索引](./TikTok-sources.md)。互动数来自采集时的站内显示，说明为内容摘要。
- 剪辑页和最终视频使用 `*-film.mp4`。540 × 960，H.264，30 fps，174 帧，5.8 秒，无音轨。切点按第 0、47、86 帧计，时间轴 1440 × 256，按 3 + 2 + 5 排列。方形 5 秒转身视频只供模型展示。
- 继续使用原项目开发预览条件。用 [本机预览](http://localhost:5173/?card=tap#tour) 查看，若旧 Vite 会话仍然缓存旧图，重新启动该会话后也可读取新文件。未部署。
- Blender 场景、原型和视频在本机 `/Users/yiruchen/Documents/2mv 2/output/2mv-Lime/`，App 和 Person 竖屏镜头在 `Blender/Portrait`，成片在 `TikTok`。Physical Product 的新版工程与成片在 `/Users/yiruchen/Documents/2mv 2/output/Milk-Pour/`，网站使用 `Milk-Pour-Captions.mp4`。

瓶身不放品牌名和商标。App 保持彩色九宫格。


## Research · 本机设计预览

[原帖索引](./TikTok-sources.md) 包含 17 条 TikTok 来源和 30 段取材位置。Physical Product 使用护肤瓶开箱、质地和上脸实拍，Digital Product 使用桌面、App 和软件演示，Personal Branding 使用创作者访谈和拍摄花絮。每组 10 段无音轨的 6 秒预览。滚动经过的两组画面从同一批片段的不同位置开始。推荐卡点击后可播放对应片段，点作者名可查看完整原帖。

这些素材用于本地参考，未确认对外发布或商用授权。Vite 构建不会拷贝该目录。请保留在本机。独立 Lime.html 演示圆桌交互。Research 播放和选片在本地 Canvas 中体验。
