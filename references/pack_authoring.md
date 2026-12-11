# 爆款参考片拆解与新剪辑包扩充规范（Pack Authoring Guide）

当用户在抖音、小红书等平台刷到新的爆款商业广告风格（例如电影慢镜、大字快闪、一镜到底、产品拆解等），希望收入 `commercial-tvc-studio` 以便日后复用，**必须严格按两步法执行，绝不一步越权修改 Skill**。

---

## 第 1 步：只分析、不改 Skill（逐帧拆解评估）

收到参考视频路径（`.mp4`）后：
1. 用 `ffprobe` 读取分辨率、帧率、总时长与音轨结构。
2. 抽帧生成两张核心分析图：
   - **全片分镜总览图**（均匀抽帧标出时间戳与起止幕号）；
   - **关键转场逐帧放大图**（拆透硬切、擦除、换杯、缩放、动态模糊甩屏等克制转场细节）。
3. 向用户提交评估报告（此时**不修改**任何 Skill 文件）：
   - 全片共分几幕、每幕起止时间与节拍（BPM）；
   - 三层分工比例：哪些镜用 4K 静帧 + 代码，哪些镜需要 Google Flow `omni_1_2_flash` 拍几段、什么比例；
   - 评估是否与现有 `packs/registry.json` 里的剪辑包存在明显风格差异、适不适合沉淀为新的 `pack_02` / `pack_03`。

---

## 第 2 步：封装品牌中立新剪辑包并注册（用户拍板后执行）

1. 在 `packs/` 下新建目录：`packs/pack_02_<style_slug>/`（如 `pack_02_cinematic_slowmo` 或 `pack_03_kinetic_type`）。
2. 目录内必须包含 3 个品牌中立文件：
   - `pack.json`：定义时长、fps、BPM、每幕时间表、动态视频槽位清单（aspect、duration、textureType）；
   - `template_tvc.tsx`：完全参数化的 Remotion 组件（接收 `BrandTvcConfig`，**严禁硬编码任何具体品牌名、产品名或固定色盘**）；
   - `template_font_board.tsx`（若复用 `pack_01` 的实景字体对比卡可在 `pack.json` 中声明引用）。
3. 在 [packs/registry.json](../packs/registry.json) 的 `packs` 数组中注册新包元数据（`id`, `name`, `dir`, `durationSec`, `fps`, `aspect`, `bpm`, `veoOrOmniClips`, `bestFor`, `signatureMoves`）。
4. **扩包后强制自检**：
   - 检查 `packs/registry.json` 与新包 `pack.json` JSON 语法 100% 合法；
   - 对新包所有文件执行旧品牌关键词扫描（残留必须为 0）；
   - 确认所有公共底层规矩（物理底线、三道盲审闸门、抠图与验片脚本）均自动复用无重复造轮子。
