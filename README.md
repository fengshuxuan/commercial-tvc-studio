# Commercial TVC Studio

**商业品牌 TVC 大片全链路制作 Agent Skill（全程 0 AE · 4K 静帧锁品牌 + Google Flow Omni 1.2 Flash 动态肉片与原生 ASMR + Remotion / FFmpeg 代码精确合片导出 50fps）。**

An open-source Agent Skill for producing 4A-grade `9:16 · 50fps` commercial brand TVCs (beverages, coffee, bakeries, artisanal food, FMCG) with zero After Effects — combining 4K studio stills, Google Flow `omni_1_2_flash` hero motion + native ASMR foley, strict fluid/solid physics rules, 3 anti-failure QA gates, and pluggable Remotion editing packs.

---

## 核心架构 · Three-Layer Hybrid Pipeline

```mermaid
flowchart LR
    A["L1 · 4K 静帧锁品牌 (~70%)<br/>纯钴蓝屏棚拍 + 90° 俯拍桌面 + i2v 首帧锁形"] --> G1{"🛡️ Gate 1<br/>0 积分盲审<br/>抠图 / 字体 / 物理"}
    G1 --> B["L2 · 动态肉片 (~30%)<br/>Google Flow omni_1_2_flash<br/>仅拍 5 段 5s + 白薅原生 ASMR"]
    B --> G2{"🛡️ Gate 2<br/>12 帧验片截断<br/>2.0s 黄金窗口 + ASMR 验纯"}
    G2 --> C["L3 · 代码精确合片 (100%)<br/>Remotion 4 + 120 BPM 动态闪避混音"]
    C --> G3{"🛡️ Gate 3<br/>机检 + 9 宫格终审"}
    G3 --> D["终版成片<br/>1080×1920 · 50fps · H.264 crf=16"]
```

| 层级 | 占比 | 工具与脚本 | 核心优势 |
| --- | --- | --- | --- |
| **L1 静帧锁品牌** | ~70% | AI 生图 + `scripts/cutout_blue.ps1` | 0 视频积分、品牌 Logo 与中文字 0 变形、纯蓝屏 `#1E40AF` 外围泛洪 + Blue Despill 零白边抠图 |
| **L2 动态肉片 + ASMR** | ~30% | Google Flow `omni_1_2_flash`（仅 5 段 5s ≈ 75 积分） | 液态/固态物理规范严格隔离；特殊造型面点/烘焙强制 `i2v` 首帧锁形；同步白薅纯净干声 ASMR |
| **L3 代码精确合片** | 100% | Remotion 4 + FFmpeg + `scripts/build_master_audio.mjs` | 120 BPM 拍点精准咬合、ASMR 自动闪避混音（ducking）、一键导出 `1080×1920 · 50fps` 高码率成片 |

---

## 实拍案例展示 · Original Showcase（「晨磨早点 · CHENMO」）

以下为使用本 Skill 从 0 到 1 原创设计并制作的 **「晨磨早点 · CHENMO（石磨浓醇豆浆 × 鲜肉包 · 脆油条）」** 22 秒 9:16 50fps 商业大片实测产出（5 段视频总计仅耗 **75 积分**，0 重抽）：

### 1. Gate 1 · 深暗底 (`#0A0C0F`) 抠图零白边质检 + 90° 竹编蒸笼满版俯拍舞台
![Gate 1 Cutout and Flat-lay QA](docs/showcase/chenmo_gate1_cutout.png)

### 2. Gate 1 · 4 套 4A 实景可变字重字体对比卡
![Gate 1 Real-Scene Typography Comparison](docs/showcase/chenmo_gate1_fonts.png)

### 3. 终版成片抽帧 9 宫格（`1080×1920 · 50fps · H.264 crf=16`）
![Final MP4 9-Grid Verification](docs/showcase/chenmo_final_grid9.png)

---

## 快速安装 · Installation

本仓库根目录即为标准 Agent Skill 结构，支持以下任意方式安装：

### 方式 1：`npx skills add`（推荐）
```bash
npx skills add fengshuxuan/commercial-tvc-studio
```

### 方式 2：手动克隆到你的 Agent Skills 目录
```bash
# Antigravity
git clone https://github.com/fengshuxuan/commercial-tvc-studio.git ~/.gemini/config/skills/commercial-tvc-studio

# Claude Code
git clone https://github.com/fengshuxuan/commercial-tvc-studio.git ~/.claude/skills/commercial-tvc-studio
```

### 前置依赖
- **Node.js 18+** & **Remotion 4** 视频工程（含可变字重中文字体：`NotoSansSC-VF.ttf`、`NotoSerifSC-VF.ttf`、`MiSans-Regular.otf`）
- **FFmpeg / ffprobe**（Windows 下可直接使用 Remotion 内置或 WinGet `Gyan.FFmpeg`）
- **Google Flow 通道**（推荐搭配 `gflow` MCP 使用 `omni_1_2_flash`；无 MCP 时亦可降级浏览器 `flow.google.com`）
- **Windows PowerShell 5.1+**（用于 `.ps1` 抠图与拼图脚本，基于 `.NET System.Drawing`，零额外依赖）

---

## 快速使用 · Quick Start Prompts

安装完成后，在你的 Agent 对话中直接发一句话即可触发全链路制作与三道闸门：

```text
用 commercial-tvc-studio Skill，为原创国潮早餐品牌「晨磨早点 · CHENMO」做一条 9:16 商业大片：
- 双主角：SKU 1「石磨浓醇豆浆」（极简透明杯+暖米平盖）× SKU 2「鲜肉包 × 脆油条」（宣纸米白立式盒，露出 2 根双股大油条 + 2 只十八褶肉包），统一印朱砂红圆印「晨磨」+ CHENMO（包装零蓝色方便蓝屏抠图）。
- 视觉与色盘：东方晨食美学（油条麦金 + 东方朱砂红 + 宣纸米白 + 青竹葱绿），90° 俯拍底面用原木竹编蒸笼铺满大肉包、蜂窝油条切段、黄豆与葱花。
- 5 段肉片分工：S3 干态东北黄豆翻滚、S4 暖陶土高反差浓豆乳浪、S5 现蒸十八褶鲜肉包（强制 i2v 首帧锁形）、S6A 浓豆浆倾倒浪涌、S6B 现炸双股黄金大油条（强制 i2v 首帧锁形）。
- 音频情绪用 warm，严格走完 Gate 1 / 2 / 3 闸门，每道闸门等我拍板后再推进。
```

---

## 目录结构 · Repository Layout

```text
commercial-tvc-studio/
├── SKILL.md                                 # 总控工作流入口（模式路由 + 5步流水线）
├── packs/
│   ├── registry.json                        # 可插拔剪辑包注册表
│   └── pack_01_eight_act_fastcut/           # 默认剪辑包：22s · 8幕快剪 · 50fps · 120 BPM
│       ├── pack.json
│       ├── template_tvc.tsx                 # 品牌中立参数化 Remotion 模板
│       └── template_font_board.tsx          # 4 套实景可变字重字体对比卡模板
├── references/
│   ├── physics_fluid.md                     # 流体镜头物理与控音规范（高反差奶浪 / 水下透光 / 浓酱）
│   ├── physics_solid.md                     # 固态/烘焙/干果规范（骨干铁律 / 0裸手 / i2v 首帧锁形）
│   ├── qa_gates.md                          # 三道防翻车独立盲审闸门（Gate 1 / 2 / 3）
│   └── pack_authoring.md                    # 拆解爆款参考片并扩充 pack_02 / pack_03 两步规范
├── scripts/
│   ├── cutout_blue.ps1                      # 纯蓝屏外围泛洪 + Blue Despill + 可选内部蓝缝清理
│   ├── make_12frame_strip.ps1               # 5 秒原片抽 12 帧带时间戳 6×2 验片条
│   ├── make_grid9.ps1                       # 全片 9 幕代表帧 3×3 终审拼图
│   └── build_master_audio.mjs               # 22s 120 BPM 商业律动引擎（bright/warm/crisp + ASMR 闪避）
├── examples/
│   └── chenmo-breakfast/
│       └── storyboard.example.json          # 完整 8 幕分镜与 5 条 Omni 英文 Prompt 参考示例
└── docs/
    └── showcase/                            # 原创「晨磨早点」实测看板与成片抽帧图
```

---

## 核心防翻车设计 · Key Design Principles

1. **流体与固态物理严格隔离**：
   - 白色液体/奶油严禁白配白，强制高反差暖底；
   - 烘焙咖啡豆、坚果、黄豆强制 `100% bone-dry` 严禁沾水冒泡；
   - 特定造型面点/烘焙（十八褶包子、双股油条、可颂、芝士蛋糕等）严禁纯 `t2v` 盲抽，强制先出 4K 首帧图再走 `i2v` 锁形。
2. **零积分截断救片**：每段 5 秒原片经 `make_12frame_strip.ps1` 逐格抽检，只截最稳、无黑边、无形变的连续 **2.0s 黄金窗口**，把空等前戏和后半段回落变形直接切掉。
3. **三道独立盲审闸门（每道最多返修 1 轮，绝不死循环）**：Gate 1 锁静帧/字体（0 积分）→ Gate 2 锁动态与纯干声 ASMR → Gate 3 锁 9 宫格终审与 `ffprobe` 交付校验。
4. **可扩展风格包体系**：按 `references/pack_authoring.md` 的两步法，可将抖音/小红书任意新爆款剪辑节奏封装为品牌中立的 `pack_02`、`pack_03` 注册到 `packs/registry.json`。

---

## License

[MIT](./LICENSE) © 2026 fengshuxuan
