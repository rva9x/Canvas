# 2mv 官网

2mv 官网，React 项目：Vite + React + TypeScript，包管理用 pnpm。
原来这个仓库里是两个 80 MB 的单文件网页（`index.html`、`light.html`），现在是同一个网站的源码；旧的两个文件在提交记录里还能找到。

## 怎么预览

用 VS Code 打开这个文件夹，按 **F5**。浏览器会自己打开网站，改完文件保存，页面自己刷新。停掉预览按 Shift+F5。

第一次（或换了电脑）先在 VS Code 的终端里（菜单 Terminal → New Terminal）装一次依赖：

```bash
pnpm install
```

不用 F5 的话，在终端里跑这一条是一样的：

```bash
pnpm run dev
```

- 默认浅色。深色在地址后面加 `?theme=dark`，或点页面右上角的切换按钮。
- 打包成可以上线的文件夹：`pnpm run build`，结果在 `dist/`，可以放到任意地址或子目录下。

## 东西在哪

| 位置 | 是什么 |
| --- | --- |
| `src/data/site.ts` | **文字基本都在这里**：各屏的标题、句子、名单、价格、问答。只出现一次的短词（按钮上的字、小标签）直接写在那一屏的组件里 |
| `src/App.tsx` | 整页，从上到下一屏一屏排好。调顺序、加一屏、去掉一屏在这里 |
| `src/sections/` | 每一屏一个组件。大的一屏再拆成小组件，放在同名文件夹里（`tour/`、`team/`、`premiere/`、`closing/`） |
| `src/components/` | 几屏共用的零件：按钮、图标、小人、圆桌、画布上的卡片和连线 |
| `src/hooks.ts` | 几屏共用的行为：自己轮播、进入视野才播放、画布板跟着页面缩放 |
| `src/media.ts` | 图片和视频的地址表 |
| `src/engine/site.js` | 滚动引擎：团队走进来、五个房间横向滚动、成片落到画布上，这些长滚动场景由它驱动 |
| `public/styles/` | 样式。`site.css` 是底，其余按屏分（首屏是 `hero-round.css`） |
| `public/media/` | 图片、视频、字体 |
| `public/canvas/` | 页面中段自己在播放的那块 canvas |
| `public/workspace.html` | 点 "start free" 打开的 canvas 试用 |

## 页面从上到下

导航 `Nav` → 首屏 `Hero`（滚动抬镜头的圆桌和满桌视频 `Roundtable`，团队 `LandingTeam`、小鸭子 `Traveler`）→ `Proof` → `Brief` → 团队 `Team` → 五个房间 `Tour` → 成片和画布 `Premiere` → 实时画布 `LiveCanvas` → 适用人群 `Cases` → 一条视频多种用法 `Uses` → 几周 / 几小时 `WeeksHours` → 对比 `Versus` → 模板 `Templates` → `Why` → 定价、评价、问答 `Closing` → 页脚 `Footer`。

## 要知道的几点

- **两种屏。** 自己会变的几屏（实时画布、适用人群、多种用法、对比、首屏的链接框）是普通的 React 组件，状态在组件里。跟着滚动走的几屏（首屏到成片）只负责画出结构，动起来靠滚动引擎按 class 名去找元素，所以这些屏里的 class 名不要随便改。
- **滚动引擎还是一整份脚本**，没有拆成 React 的写法。它会重画几个小地方（proof 那一行、brief、适用人群的文件夹、切换月付年付的价格、模板库），读的是 `src/data/site.ts` 里同一份文字。
- **样式没有走 Vite 的处理**，放在 `public/styles/` 由 `index.html` 直接引用，顺序不能换。Vite 会改写规则，并且弄丢过一条（`translate` 和 `transform:none` 写在一起时），小鸭子的位置会偏。
- `Templates`（Pick a viral format）在页面里但不显示：引擎需要它在。
- **和原来的单文件网页核对过**：1512 宽深色、浅色，以及手机宽度（390），各 18 个滚动位置，每个元素的位置、颜色、字体都相同；会变的几屏每个状态也都比过。
