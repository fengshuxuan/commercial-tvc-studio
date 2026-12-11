---
name: commercial-tvc-studio
description: >-
  商业品牌 TVC 大片全链路制作总控工作流（4K 静帧锁品牌 + Google Flow Omni 1.2 Flash 拍核心动态肉片并提纯原生 ASMR + Remotion/FFmpeg 代码精确合片导 50fps，全程 0 AE）。
  当用户要给任意消费品牌/饮品/甜品/烘焙/咖啡制作 9:16 竖屏商业广告大片、复刻抖音/小红书爆款商业片、拆解参考商业视频，或要给 TVC Skill 扩充新的风格剪辑包（pack_02/pack_03）时使用。
---

# Commercial TVC Studio（商业大片全链路总控 SOP）

核心架构：**三层混合管线 × 固定物理底线 × 三道防翻车独立盲审闸门 × 可插拔风格剪辑包（`packs/`）**。
对外只保留本文件为唯一总控入口；按镜头品类按需读取流体或固态规范，绝不混用。

## 0. 模式路由（先判断用户要做什么）

1. **制作新品牌商业 TVC（默认主路径）**：
   - 查看 [packs/registry.json](./packs/registry.json) 选择匹配的剪辑包（默认 `pack_01_eight_act_fastcut`：22 秒 · 8 幕快剪 · 9:16 · 50fps · 120 BPM）。
   - 执行下方 **第 1–5 步标准流水线**。
2. **拆解新爆款参考片 / 扩充新风格剪辑包（`pack_02`, `pack_03`...）**：
   - 严格按 [references/pack_authoring.md](./references/pack_authoring.md) 的两步法执行：**第 1 步只拆解评估、严禁修改 Skill；用户拍板后第 2 步再构建品牌中立新包并注册到 `packs/registry.json`**。

---

## 1. 三层混合管线分工

| 层级 | 占比 | 负责工具 | 目标与红线 |
| --- | --- | --- | --- |
| **L1 静帧锁品牌** | ~70% | 内置 `image-generator` + [scripts/cutout_blue.ps1](./scripts/cutout_blue.ps1) | 4K 商业棚拍双产品（纯蓝屏 `#1E40AF` 抠透明底零白边）+ 90° 垂直满版俯拍桌面，0 Flow 积分、Logo 与中文字 0 变形 |
| **L2 核心动态肉片** | ~30% | `gflow` MCP（默认 **`omni_1_2_flash`**，`duration: 5`）；无 MCP 时降级内置浏览器 `flow.google.com` | 只拍 5 段 5 秒高速流体/动作/流体背景（3 段 9:16 + 2 段 16:9），同步白薅纯净原生 ASMR 音效（约 75 积分/条） |
| **L3 代码精确合片** | 100% 合成 | Remotion 4 + FFmpeg + [scripts/build_master_audio.mjs](./scripts/build_master_audio.mjs) | 100% 复刻克制转场、120 BPM 拍点咬合、原生 ASMR 闪避混音，输出 `1080×1920 · 50fps` H.264 高码率成片 |

---

## 2. 固定物理底线（跨品牌永久生效，配色/字体/版式一牌一策）

- **真实配料与形态核实**：开工前必须联网核实目标品牌两款 SKU 的官网真实配料、真实植物/食物长相与当季海报色盘。**严禁照搬上一条片色盘，严禁硬套企业 App Logo 色。**
- **流体与固态严格隔离**：按镜头素材属性分别加载规范，严禁把饮品液流模板套到固体甜品/烘焙/咖啡豆上：
  - 涉及稀液态 / 浓酱态 / 水下透光 / 奶浪镜头 → 必读 [references/physics_fluid.md](./references/physics_fluid.md)
  - 涉及固体甜品 / 实心厚酪 / 打发奶油 / 烘焙成品 / 咖啡豆坚果 / 切果蘸酱 → 必读 [references/physics_solid.md](./references/physics_solid.md)
- **90° 垂直满版俯拍铁律**：换杯舞台下半屏必须严格 **90° 正俯拍**，单颗核心原料大到占画宽 **18%–22%**、满版铺开，产品稳压在原料上，严禁出现平视光板木桌。
- **实景可变字重选字**：严禁只看纯白底样张选细体；必须通过 `@font-face` 加载真可变字重字体（如 `NotoSerifSC-VF` / `NotoSansSC-VF` / `MiSans`），用实景字体对比卡把 4 套候选字叠在真实画面上选定。
- **原生 ASMR 控音后缀**：每条视频 Prompt 末尾必须追加 `Pure close-up dry ASMR foley ONLY: <具体拟声>, strictly NO background music, NO piano, NO voices.`

---

## 3. 五步标准生产流程 × 三道防翻车闸门

完整盲审清单与返修上限见 [references/qa_gates.md](./references/qa_gates.md)（**每道闸门最多返修 1 轮，绝不死循环**）。

### Step 1：品牌调研与分镜配置（0 积分）
1. 核实品牌双 SKU 配料、形态与官网色盘，在当前视频工程目录建立独立项目文件夹（如 `episodes/<date>-<brand>-tvc/`）。
2. 按所选剪辑包的 `pack.json` 生成本项目 `storyboard.json`（含品牌色盘、双 SKU 信息、各幕文案、5 段 Omni 英文 Prompt）。
3. 核查 `gflow` 通道与余额（`gflow_get_credits(all_profiles=true)`）及 Remotion/FFmpeg 环境。

### Step 2：4K 静帧抠图 + 实景字体卡 → 🛡️ Gate 1（开拍前 0 积分盲审）
1. 用 `image-generator` 并行生成：SKU 1 正面蓝屏棚拍、SKU 2 正面蓝屏棚拍、90° 满版俯拍桌面、S7 拼合原料蓝屏微距（特殊造型烘焙品额外生成高清首帧图供 `i2v`）。
2. 对全部蓝屏静帧执行 [scripts/cutout_blue.ps1](./scripts/cutout_blue.ps1)（外围泛洪 + Blue Despill + 自动紧裁）。
3. 渲染两张 0 成本质检图：
   - **深暗底 (`#0A0C0F`) 透明抠图零白边检查 + S6 换杯舞台模拟图**；
   - **4 套实景字体对比卡**（基于 `packs/pack_01_eight_act_fastcut/template_font_board.tsx` 叠在真实产品与色块上）。
4. **执行 Gate 1 独立盲审**（详见 [references/qa_gates.md](./references/qa_gates.md)）后呈现给用户拍板字体与 Prompt；**未拍板前严禁烧 Flow 积分**。

### Step 3：Google Flow `omni_1_2_flash` 串行拍摄 5 段肉片
1. **必须串行调用 `gflow_generate_video`**（避免并发争抢本地 Chrome profile 锁），先拍 Clip 1 拿到 `flow_project_id`，后 4 段复用同一 `project` ID。
2. 参数基线：`model: "omni_1_2_flash"`, `duration: 5`；稳镜头 `count: 1`，高风险交互/切果镜头 `count: 3` 并行盲选；特殊造型烘焙/成品强制 `mode: "i2v"` 传首帧静帧。
3. 比例分配（以 `pack_01` 为例）：Clip 1–3 为 `9:16`，Clip 4–5（S6 上半屏）为 `16:9`。

### Step 4：12 帧高密度验片截断 + 音轨提纯混音 → 🛡️ Gate 2
1. 对每段下载的视频运行 [scripts/make_12frame_strip.ps1](./scripts/make_12frame_strip.ps1) 生成带时间戳的 6×2 拼图。
2. **执行 Gate 2 验片**：逐帧对照前景真品查穿帮、挑出最稳零变形的 **2.0s 黄金窗口**，用 FFmpeg 精准截断视频（`-an`）与音频（`.wav`）——**后半段穿帮直接截掉，0 积分救片**。
3. 用 `read_file` **亲耳试听**分离出的原生 ASMR `.wav`，筛掉任何混入钢琴/杂音/人声的轨；再通过 [scripts/build_master_audio.mjs](./scripts/build_master_audio.mjs)（或用户提供的 `.mp3`）生成精确卡拍、带 ASMR 动态闪避（ducking）的总音轨并试听验收。

### Step 5：Remotion 50fps 合片 → 🛡️ Gate 3（9 宫格终审）→ 导出交付
1. 复制所选剪辑包模板（如 `packs/pack_01_eight_act_fastcut/template_tvc.tsx`）到项目目录，注入本项目 `BrandTvcConfig`（含选定的字体、色盘、双产品同高参数与素材路径），注册到 `src/Root.tsx`。
2. 运行 `npm run typecheck` → 打包一次 `npx remotion bundle` → 渲染 9 个关键真实帧并运行 [scripts/make_grid9.ps1](./scripts/make_grid9.ps1) 产出全片 9 宫格预览图。
3. **执行 Gate 3 盲审**（查遮字、对比度、双杯等高对齐、拼合中线、旧品牌残留 = 0），精修最多 1 轮并请用户确认终审 9 宫格。
4. 终审通过后渲染导出 `1080×1920 · 50fps · H.264 (crf=16) · AAC 192k` 终版 `.mp4`，用 `ffprobe` 校验码流参数并抽 9 帧终验，清理临时 bundle，汇报本次积分消耗与交付路径。
