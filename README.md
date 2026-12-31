# plane-model-archive

个人飞机模型藏品档案：记录每一架的比例、厂商、机型、航司、注册号、涂装、故事和包装盒照片。

- 收藏方向：1:400 客机模型为主，1:72 军机模型为辅
- 形态：响应式网站（手机浏览器可「添加到主屏幕」当 App 用），GitHub Pages 托管
- 界面：蓝天白云航空风（纯 CSS/SVG，无外部图片、无外部字体）
- 成本：0 元（GitHub Pages + Supabase 免费额度）
- 状态：**v1 已完成**，默认运行在「本地演示模式」；接入 Supabase 后即可正式使用
- 线上地址：<https://bryanhw.github.io/plane-model-archive/>

---

## 1. 已定决策

| 问题 | 决定 |
|---|---|
| 形态 | 网站，不做小程序（个人主体备案链路长、类目受限） |
| 数据可见性 | 公开可读；只有登录账号能新增 / 编辑 / 删除 |
| 照片 | 每架**一张包装盒照片**；上传前在浏览器压缩，不保存原图 |
| 厂商预设 | 按调研结果扩充，见 `assets/presets.js` 与 `docs/` |
| Excel 导入 | v1 不做 |

---

## 2. 怎么用

### 2.1 先看效果（不需要任何配置）

直接打开 `index.html`，或在仓库目录执行 `python -m http.server 8000` 后访问 `http://127.0.0.1:8000`。
此时是**本地演示模式**：带 3 条演示数据，全部操作可用，但数据只存在当前浏览器里。

### 2.2 需要你亲手做的（约 10 分钟）

GitHub 这边已经就绪：仓库已创建，GitHub Pages 已开启（`main` 分支 / 根目录），站点可直接访问。剩下的主要是 Supabase 的账号级操作：

- [ ] 在 [Supabase](https://supabase.com) 新建一个免费项目（选个离你近的区域）
- [ ] SQL Editor → 粘贴 `supabase/schema.sql` 全文 → Run
- [ ] Authentication → Users → Add user，创建你自己的管理员邮箱和密码
- [ ] Authentication → Sign In / Providers → Email，关闭「Allow new users to sign up」
- [ ] Project Settings → API，复制 Project URL 和 anon public key，填进 `assets/config.js` 并提交
- [ ] 可选：启用保活 workflow（见 2.4），并添加两个 Actions Secrets

如果暂时不想碰 Supabase，网站仍然能打开：此时是本地演示模式，只能在自己这台浏览器里试玩。

### 2.3 接入 Supabase（正式使用，5 步）

1. 在 [Supabase](https://supabase.com) 新建免费项目。
2. SQL Editor → 粘贴 `supabase/schema.sql` 全文 → Run（建表、权限、照片存储桶）。
3. Authentication → Users → Add user：填自己的邮箱和密码（这就是你的管理账号）。
   建议在 Authentication → Sign In / Providers → Email 里关掉「Allow new users to sign up」，防止别人注册。
4. Project Settings → API，复制 Project URL 和 anon public key（新版控制台也可能显示为 publishable key），填进 `assets/config.js`：
   ```js
   SUPABASE_URL: 'https://xxxx.supabase.co',
   SUPABASE_ANON_KEY: 'eyJ...',
   ```
   **URL 只填 `https://xxxx.supabase.co`，不要带 `/rest/v1/` 或末尾斜杠。**
5. 提交并推送，GitHub Pages 自动更新。打开站点，右上角出现「已连接 Supabase」即可。

anon key 放在公开仓库里是安全的：真正的权限由数据库的行级安全策略（RLS）控制，匿名用户只能读。

### 2.4 保活（可选）

Supabase 免费项目 **7 天无访问会被暂停**（在控制台点一下即可恢复）。站点有访客时本身就算活跃；想让它一直在线，可以在仓库里加一个每天访问一次数据接口的 GitHub Actions 定时任务：

- 模板在 `docs/keepalive.yml`。它没有自动放进 `.github/workflows/`，因为 GitHub 要求 token 具备 `workflow` 权限才能写入该目录，当前登录的 `gh` 没有这个权限。
- 启用方式：在 GitHub 网页上新建 `.github/workflows/keepalive.yml`，内容复制 `docs/keepalive.yml`；或者本地执行 `gh auth refresh -s workflow` 后，把模板复制到 `.github/workflows/` 再推送。
- 启用后在仓库 Settings → Secrets and variables → Actions 添加 `SUPABASE_URL`、`SUPABASE_ANON_KEY`（与 `config.js` 相同）。公开仓库的 Actions 免费。

---

## 3. 功能

- 列表：卡片网格，显示包装盒照片、比例、类别、机型、厂商、航司、注册号、特殊涂装标签
- 筛选：关键词（机型 / 航司 / 注册号 / 涂装 / 厂商 / 故事 / 编号）、类别、比例、厂商、仅特殊涂装；排序（最新入库 / 入库顺序 / 比例 / 厂商）
- 详情：全部字段 + 故事
- 新增 / 编辑 / 删除（需登录）
- 录入时比例、厂商都有预设下拉，也**可以直接手输**；预设改 `assets/presets.js` 即可
- 统计：总数、各比例数量、特殊涂装数量
- 导出 JSON 备份（不含照片文件，只含照片路径）

### 界面与免责声明

- 蓝天白云航空风：蓝白渐变头部、云朵插画、白色筛选面板、圆角卡片；全部用 CSS 和内联 SVG 实现，不引入外部图片和字体，不增加成本。
- 标题下的副标题（「记录每一架 1:400 客机与 1:72 军机的收藏」）使用深蓝加粗文字，并加浅色半透明底，避免在蓝色头部上对比度不足。
- 页脚已加入免责声明：非官方关联、商标与知识产权归属、照片和文字由收藏者提供、信息仅供参考、公开数据提示；侵权联系入口指向 GitHub Issues。

### 字段

必填只有三项：**类别、比例、厂商**。

| 字段 | 说明 |
|---|---|
| 收藏编号 | 自动生成，如 `PMA-0001` |
| 类别 | 客机 / 军机 / 其他 |
| 比例 | 预设 1:72 / 1:48 / 1:200 / 1:400 / 1:500 / 1:100 / 1:144 / 1:250 / 1:350 / 1:32 / 1:24，可自定义 |
| 厂商 | 预设见 `assets/presets.js`，可自定义 |
| 机型 | 如 `A350-900`、`F-16C` |
| 航司 / 运营方 | 客机填航司，军机填国家或部队 |
| 注册号 | 如 `B-18916` |
| 涂装 | 常规或特殊涂装名称 |
| 特殊涂装 | 布尔标记，用于筛选 |
| 特殊价值与故事 | 长文本 |
| 货号 / 备注 | 选填 |
| 包装盒照片 | 一张 |

---

## 4. 照片与成本

**关键是在浏览器里先压缩再上传。** 上传时把照片压到长边 1600px 的 WebP（质量 80），另存一张 480px 缩略图给列表用；原图不上传、不备份。

按 300 架估算：

| 方式 | 单张 | 总量 |
|---|---|---|
| 手机原图直接上传 | 3–5 MB | 0.9–1.5 GB |
| **压缩后（本项目）** | 约 150–300 KB（缩略图约 30 KB） | 约 60–90 MB |

免费额度对比：

| 方案 | 免费额度 | 备注 |
|---|---|---|
| [Supabase Free](https://supabase.com/pricing)（本项目采用） | 1 GB 存储 · 5 GB 出站流量 · 500 MB 数据库 | 7 天无访问会暂停 |
| [Cloudflare R2](https://developers.cloudflare.com/r2/pricing/) | 10 GB 存储，出站流量免费 | 需自己写上传接口 |
| [Vercel Blob](https://vercel.com/docs/vercel-blob/usage-and-pricing) | Hobby 含 1 GB | 与 Next.js 集成方便 |
| GitHub 仓库 | 建议 < 1 GB，单文件 < 100 MB | 照片要走 git，不适合手机随时录 |

压缩到 60–90 MB 之后，以上任一方案的实际花费都是 0。

---

## 5. 厂商预设

完整核查版（含来源链接）在 `docs/`：

- 客机：[docs/brands-airliners.md](docs/brands-airliners.md)
- 军机：[docs/brands-military.md](docs/brands-military.md)

调研（2026-12-31）的几个要点：

- **1:400 现在是「代工 + 换牌」生态**：Panda Model、HX、JC、NG、AeroClassics 的模具被 C Model、Patriot、V1:400、Z2、CW、Apollo、Kylin 等小品牌大量复用。所以预设里保留了很多你没听过的小牌子 —— 它们往往就是同一套模具换个盒子。
- **1:500 基本只剩 Herpa** 在产（StarJets、Sky500、Aero500、Inflight500、Netmodels 500 均已停产）。
- **Century Wings 已停产**：官方 2025 年 12 月宣布终止生产，官网 2026 年 2 月底关闭。预设里仍然保留，方便录已有的老藏品。
- **Witty Wings / Sky Guardians 已停产**（中国工厂关闭）；**GeminiJets 的 1:72 军机线（GeminiACES）已停产**，现役军机线是 1:400 GeminiMACS 和 1:200 Gemini200。
- **Hobby Master 的比例比想象多**：1:72、1:48、1:32、1:144、1:200（HL 前缀）、1:72 地面车辆（HG 前缀）。
- **国内军机品牌已成气候**：中航工业（AVIC）官方授权 1:72 / 1:48、AF1（苏州）、Craft Studio、Terebo。
- 预设**只收压铸（合金）成品**。塑料卡扣式（Hogan Wings、Wooster、Flight Miniatures、Long Prosper、Skymarks）和树脂打印（3D Design Deck）没有放进预设，需要时自己加到 `assets/presets.js`；塑料拼装厂商（Tamiya、Trumpeter、Academy、Meng 等）放在军机分组末尾，不收拼装模型就删掉那一组。

---

## 6. 同类项目调研

没有现成可直接用的方案：社区库是「商品目录」视角、字段多、会员付费；个人自建项目都绑定了作者自己的习惯。

| 项目 | 借鉴了什么 |
|---|---|
| [MADB](https://www.modelaircraftdatabase.com/about/database) | 字段定义：Scale / Brand / Series / Item Number / Operator / Registration / Name |
| [NeFlben/Aero（Hangar）](https://github.com/NeFlben/Aero) | 预设字典与藏品数据分离；图片重编码、剥掉 EXIF |
| [markt1600/planetracker](https://github.com/markt1600/planetracker) | 目录与个人藏品分开存；**反面教训**：用付费视觉模型识别照片，有持续成本 |
| [zz0320/plane-spotter-bot](https://github.com/zz0320/plane-spotter-bot) | 字段清单贴合实际：厂牌、比例、航司、机型、注册号、涂装、货号、盒况 |
| [real-hh-mm（HANGAR 022）](https://github.com/19703328985-coder/real-hh-mm) | 中文语境的字段：自动收藏编号、收藏故事、特别收藏标记 |
| [Diecast Aircraft Forum 表格](https://www.diecastaircraftforum.com/1-400-scale-model-aircraft/11744-spreadsheet-update-time-again.html) | 老玩家用 Excel 维护的字段清单 |

---

## 7. 目录结构

```
index.html                    页面骨架
assets/style.css              样式（尽量朴素）
assets/config.js              Supabase 地址与 anon key（接入时填）
assets/presets.js             比例 / 厂商预设清单（改这里就能增删）
assets/data.js                数据层：Supabase 适配 + 本地演示模式
assets/app.js                 界面逻辑：列表、筛选、详情、表单、照片压缩
vendor/supabase.js            Supabase 客户端（本地副本，不依赖 CDN）
supabase/schema.sql           建表、RLS 策略、照片存储桶
docs/brands-airliners.md      客机厂商核查版清单
docs/brands-military.md       军机厂商核查版清单
docs/keepalive.yml            保活 workflow 模板（复制到 .github/workflows/ 后启用）
```

无构建步骤、无依赖安装：改完文件直接提交即可。

---

## 8. 待确认

1. 你原话里的「**dw**」是哪个厂商？目前清单里没有对应品牌（猜测是 Dragon Wings，已按 Dragon Wings 收录）。
2. 「**LIDUN 力顿**」查不到任何压铸客机模型品牌的证据，只找到同名的阀门、家具品牌。是否指 **Limox Wings**（德国，Hogan 更名）或 **Long Prosper**？Limox Wings 已进预设。
3. 是否收藏塑料卡扣式或拼装模型？需要的话把对应厂商加进预设。
