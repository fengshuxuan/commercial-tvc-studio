# 固态/甜品/烘焙/干果拍摄规则（Solid & Bakery Physics — 与流体严格隔离）

> 本文件与 [physics_fluid.md](./physics_fluid.md) 严格隔离。凡涉及**固体甜品、实心厚酪酸奶、打发奶油、蛋糕/可颂等烘焙成品、整颗烘焙咖啡豆/坚果、切果或竹签蘸酱**时，必须严格遵守本规范，**严禁套用饮品液流模板**！

## 1. 固态质地分级与干态铁律

| 质地档位 | 适用原料 | 正确拍法（写入英文 Prompt） | 严禁拍成 |
| --- | --- | --- | --- |
| **实心厚酪** | 干巴酪酸奶、重芝士、厚冰激凌、巴斯克内心 | `dense matte solid block`, `silver spoon scooping a clean smooth crater`, 实心哑光雕塑感 | 稀牛奶浪、挤奶油螺圈纹（piping swirls） |
| **打发奶油** | 雪顶奶油、轻盈慕斯、生巧奶油 | `airy cloud-like soft peaks`, `delicate whipped texture holding shape` | 稀液滴落、塌陷水花 |
| **干态烘焙豆/坚果** | 烘焙咖啡豆、榛子、开心果、核桃、可可豆 | `100% bone-dry tumbling/cascading in air`, `matte toasted texture`, 干爽撞击清脆声 | **严禁泡进透明水柱冒泡或沾水湿漉漉！** |
| **酥脆外壳/糖壳** | 苹果糖、可颂千层、蛋挞酥皮、脆巧 | `single clean slice shattering thin mirror-glossy shell`, 干爽木板/石台，酥脆碎屑自然飞散 | 糖壳起疙瘩（bumpy glaze）、湿润泥状 |

## 2. 四条不可突破的固态与卫生红线

1. **手部卫生红线（0 裸手铁律）**
   - 商业食品广告默认 **0 手部入画**：勺子、叉子、餐刀、竹签手柄均伸出画外由画外驱动（`ZERO hands, ZERO fingers, ZERO skin`）。
   - 实在需要手部固定签子切整果（如切苹果糖）时，**强制写死**：
     `A hand wearing a clean food-grade disposable glove grips ONLY the very top end of the wooden stick with a 6cm air gap — ZERO contact with the food. ZERO bare skin, ZERO nails.`
2. **特殊造型成品严禁赌纯文生（强制首帧 `i2v`）**
   - 凡外形高度特定的烘焙/甜品成品（如半熟芝士扁椭圆海绵底、羊角可颂、特定切角蛋糕、糖葫芦/苹果糖造型），**严禁纯 `t2v` 盲抽**（模型极易把掌心小芝士画成 8 寸美式厚饼干底大圆蛋糕）。
   - 正确做法：先用 `image-generator` 出 1 张 100% 精准的高清首帧静帧图 → 核对造型无误 → 用 `gflow_generate_video(mode="i2v", initial_frame=...)` 锁死外形起拍！
3. **白色固态食物高反差底铁律**
   - 厚酸奶、干巴酪、淡奶油、芝士蛋糕同样 **严禁配纯白背景**，强制配深红丝绒、暖砂岩、浅枫木板或深摩卡反差底，确保边缘轮廓利落。
4. **高风险交互动作镜默认 `x3` 并行盲选**
   - 切果、断壳、拉丝、竹签蘸酱、银勺挖厚酪等高穿帮风险镜头，直接设 `count: 3` 一次出三版盲选，当场淘汰糖壳起疙瘩、冒黑籽、变形穿帮废片，比单条返工快 3 倍。

## 3. 固态纯净 ASMR 控音后缀（必加）

```text
Pure close-up dry ASMR foley ONLY: <具体固态拟声，如 loud glassy sugar crack and crisp fresh fruit slice / flaky croissant crunch / dry roasted coffee beans cascading clatter>, strictly NO background music, NO piano, NO voices.
```
