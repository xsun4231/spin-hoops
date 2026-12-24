# 转转投篮 · DESIGN

Surface: both（兴趣卡 + 兴趣卡落地页，个人页作品形态）

## 视觉方向

- 主视觉：球场正中的篮筐和下方那颗有表情的篮球。画面铺满整张卡，没有额外底板。
- 构图：中轴构图。篮筐在上三分之一，球在底部中间，四个小动物站在球场两边；左上是五球进度点，右上是一句提示，左下是唯一的落地页按钮（右侧留给宿主的头像、点赞、分享一列）。上方不放任何遮住篮筐的东西。
- 风格：卡通贴纸。深紫描边（#4a3470）、白色胶囊、天蓝和草绿背景，和小红书版同一套图。
- 高光动效：进球时球网抖动、彩纸从篮筐散开、「空心！」这类短词弹出、小动物举手欢呼；投丢时球变委屈或头晕，短词是「差一点」。
- 记忆点：第四、五球有障碍球挡在篮筐前，箭头变成弧线，要让球绕过去再进筐。

## 任务与核心交互

- 兴趣卡：箭头自己左右摆，点一下画面就按箭头方向投出。一轮五球，难度依次是正面、偏侧、篮筐移动、障碍加弧线、障碍加移动篮筐。全程只用点击，没有长按和拖动。
- 兴趣卡落地页：完整 32 关。按住篮球画圈蓄转速，再向上甩出，靠旋转绕开障碍；有选关、重来、星级和本机存档。

## 设计取舍

- 视觉主角：篮筐和球。玩法是瞄准，箭头必须是画面里唯一在动的提示。
- 阅读顺序：箭头和篮筐 → 右上提示 → 左上进度 → 左下按钮。
- 原作的甩球手势在卡里用不了，所以把「往哪甩」换成「什么时候点」；真正的甩球留给落地页。

## OpenCard 主题

```css
--widget-bg: rgba(165, 222, 248, 1);
--widget-border: rgba(74, 52, 112, 1);
--text-primary: rgba(74, 52, 112, 1);
--text-secondary: rgba(106, 104, 144, 1);
--text-inverse: rgba(255, 255, 255, 1);
--item-bg: rgba(255, 255, 255, 1);
--item-border: rgba(74, 52, 112, 1);
--status-success: rgba(95, 212, 154, 1);
--status-warning: rgba(255, 212, 92, 1);
--status-error: rgba(255, 143, 163, 1);
```

## 素材计划

全部取自仓库 `game/art/`，用 `tools/gen-assets.cjs` 转存到平台，地址写进 `opencard/src/data/assets.ts` 和 `src/data/assets.ts`。

| ID | 用途 | 显示方式 |
| --- | --- | --- |
| ball-set | 篮球四种表情 | 画布内按球半径缩放，透明底 |
| court | 球场背景、篮板 | 背景按宽铺满，球场地面由画布绘制 |
| friends | 四个小动物，两只有欢呼姿势 | 球场两侧，透明底 |
| blocker | 紫色障碍球 | 第四、五球挡在篮筐前 |
| fx | 彩纸、星星、爱心 | 进球粒子 |

## OpenCard

Layout: 无
Components: 无

- initial：第一球，提示「箭头对准篮筐，点一下投球」，五个进度点第一个是黄色。
- playing：球飞出后箭头隐藏；进球进度点变绿，投丢变粉。
- result：五球投完，中间弹出白色面板，写称号、「5 投 x 中」和「再来一轮」。

| 区域 | 动作 | 可见反馈 |
| --- | --- | --- |
| 画面 | 点击 | 球按箭头方向飞出 |
| 再来一轮 | 点击 | 清空进度，从第一球开始 |
| 闯 32 关 | 点击 | navigateToMiniProgram 打开落地页，唯一入口 |

## MicroApp

- 单页，整屏画布，没有底部导航。关卡号和星星从平台胶囊按钮下面开始排。
- 图片没到时先用画布画的替代图形，画布初始化失败时给「点击重试」。

## 视觉交接契约

```json
{
  "surface": "both",
  "mode": "image",
  "nativeReason": null,
  "basis": "玩法是瞄准篮筐投球，篮球的表情、障碍球和看球的小动物都是反馈本身，需要图片素材。",
  "visualFocus": "画面中轴上的篮筐和底部那颗有表情的篮球，两者之间是会摆动的箭头。",
  "assets": [
    {"id": "ball-set", "role": "subject", "status": "ready", "resourceFile": "opencard/src/data/assets.ts", "observation": "橙色篮球，深色描边，带平常、开心、委屈、头晕四种表情，透明底，边缘干净。"},
    {"id": "court", "role": "scene", "status": "ready", "resourceFile": "opencard/src/data/assets.ts", "observation": "蓝天、白云、太阳和草坡的竖版背景；白色篮板带粉色方框和深紫描边。"},
    {"id": "friends", "role": "scene", "status": "ready", "resourceFile": "opencard/src/data/assets.ts", "observation": "白兔、黄熊、蓝兔、白熊的贴纸立绘，举手姿势，透明底。"},
    {"id": "blocker", "role": "subject", "status": "ready", "resourceFile": "opencard/src/data/assets.ts", "observation": "紫色圆形果子，生气表情，头顶带叶子，透明底。"},
    {"id": "fx", "role": "scene", "status": "ready", "resourceFile": "opencard/src/data/assets.ts", "observation": "彩色纸条、星星、爱心和圆点小图，透明底，用作进球粒子。"}
  ],
  "states": [
    {"surface": "OpenCard", "state": "initial", "focalContent": "篮筐和底部的篮球，中间是摆动的箭头，右上写着怎么投。", "assetIds": ["ball-set", "court", "friends"], "small": "343×300：篮筐、箭头和球都完整可见，小动物缩小站在两侧，按钮在左下不压住球。", "larger": "370×442：天空和球场各多露出一截，篮筐、球和小动物等比放大。"},
    {"surface": "OpenCard", "state": "result", "focalContent": "居中的白色结果面板，写称号和五投几中。", "assetIds": ["court", "friends"], "small": "面板宽 210px 居中，不压住左上进度点和左下按钮。", "larger": "面板大小不变，仍居中，露出篮板。"},
    {"surface": "MicroApp", "state": "result", "focalContent": "过关后的星星和下一关，画面仍是同一个球场。", "assetIds": ["ball-set", "court", "friends", "blocker", "fx"], "small": "手机竖屏整屏画布，关卡号和星星避开顶部胶囊。", "larger": "更宽的屏幕上球场居中，两侧露出背景。"}
  ]
}
```
