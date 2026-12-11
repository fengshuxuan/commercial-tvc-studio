# 流体镜头拍摄规则（Fluid Shot Physics — 仅用于液态/酱态镜头）

> 本文件与 [physics_solid.md](./physics_solid.md) 严格隔离。仅当某镜头的核心主体为**液态饮品、茶汤、鲜奶、椰乳、果汁、果泥、奶盖或焦糖酱**时加载使用。

## 1. 流体质地两档分级表

| 质地档位 | 适用原料 | 正确拍法（写入英文 Prompt） | 严禁拍成 |
| --- | --- | --- | --- |
| **稀液态** | 鲜奶、生椰乳、原叶茶汤、冷萃咖啡、果汁 | `surges smoothly upward from a continuous bottom base under real gravity`, `sculptural crystal-clear crown splash`, `glistening droplets`, 水下透光实拍 | 凝固泥块、塑料贴纸水滴 |
| **浓酱态** | 鲜芒果泥、芝士奶盖、海盐焦糖、厚巧克力酱 | `thick velvety slow pour`, `glossy ribbons swirling luxuriously`, `clinging wall-coat flow` | 稀薄透明水雾喷溅 |

## 2. 四条不可突破的流体红线

1. **白色流体高反差底铁律（防白配白糊片）**
   - 鲜奶、生椰乳、厚乳、白奶油等白色液体 **严禁配纯白背景**。
   - 强制使用温润高反差哑光底：如暖砂岩焦糖 `#B88B56`、深摩卡 `#5A3E2B` 或温润浅金，配合 `45-degree side rim light` 勾出丝滑液面高光。
2. **水下透光实拍消灭塑料感**
   - 拍摄原叶茶（红茶、绿妍、乌龙）、果粒悬浮、西米、脆波波时，强制写清**真实植物形态**（如 `flat serrated tea leaves`，严禁让模型自由发挥生成椭圆球或辣椒状怪叶）并采用 **`1000fps real underwater backlit macro slow-motion` + `natural sunlight caustics`**，用真实光学折射彻底消除塑料感。
3. **5 块通用英文 Prompt 公式（Google Flow Omni 1.2 Flash）**
   ```text
   [1000fps 微距慢动作 + 比例 + 高反差哑光底 + 顶部留白 26% 放字]
   + [主体与真实质地]
   + [5秒内只做 1 个单一连续动作，遵循真实重力]
   + [硬性禁词：ZERO hands, ZERO cups, ZERO bottles, ZERO plastic look, no text, no watermarks]
   + [纯净 ASMR 控音后缀]
   ```
4. **纯净 ASMR 控音后缀（必加）**
   ```text
   Pure close-up dry ASMR foley ONLY: <具体液体拟声，如 crisp juicy liquid plunge splash / rich silky milk wave surge / gentle underwater micro-bubbles>, strictly NO background music, NO piano, NO voices.
   ```

## 3. 拍摄参数与省分策略

- **模型**：`omni_1_2_flash`（Google Flow 现役主力，支持原生高保真 ASMR）。
- **时长**：`duration: 5`（省分且足够做 12 帧高密度验片挑出最稳 2.0s 黄金窗口）。
- **并发条数**：纯液体/水下透光/奶浪属于低穿帮稳镜头，默认 `count: 1`（最省积分）。
- **比例**：全屏原料轰炸镜（S3–S5）用 `9:16`（强制顶部 26% 干净留白）；换杯舞台上半屏流体（S6A/S6B）用 `16:9`（流体铺满全画幅，视觉饱满）。
