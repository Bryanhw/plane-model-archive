# plane-model-archive

个人飞机模型藏品档案库：记录每一架收藏的比例、厂商、航司、注册号、涂装、故事和照片。

- 收藏方向：1:400 客机模型为主，1:72 军机模型为辅
- 目标：界面简洁清晰，录入快，成本尽量为零
- 当前阶段：**仅调研与方案，尚未开始写代码**

---

## 1. 调研：同类项目现状

调研时间 2026-12-31。以下结论来自各项目公开页面 / README 原文，**没有逐个部署运行验证**，成熟度按公开信息判断。

### 1.1 社区型数据库（重型，不适合直接照搬）

| 项目 | 形态 | 特点 | 借鉴 / 局限 |
|---|---|---|---|
| [MADB (Model Aircraft Database)](https://www.modelaircraftdatabase.com/about/database) | 网站 + iOS/Android App | 社区共建的压铸飞机模型目录；按航司、机型、品牌、涂装搜索；可拍照匹配目录；可管理收藏、心愿单、待售 | **字段定义最值得参考**：Scale / Brand / Series / Item Number / Operator / Registration / Name。区分 Brand（营销品牌）、Series（子系列）、Commission（航司或零售商委托款）。App 仅限付费高级会员使用 |
| [hobbyDB](https://www.hobbydb.com/help/about-hobbydb/an-introduction) | 网站 | 通用收藏品数据库 + 市场，覆盖模型车、吉他、家具等 | 字段按"商品条目"设计，飞机专用信息（注册号、涂装）不突出；太重 |

### 1.2 个人自建项目（最接近本项目需求）

| 项目 | 技术栈 | 值得借鉴的做法 | 需要避开的坑 |
|---|---|---|---|
| [NeFlben/Aero（Hangar）](https://github.com/NeFlben/Aero) | Next.js + TypeScript + Drizzle + PostgreSQL（本地 PGlite），照片存 Vercel Blob | 1. **预设参考数据 + 用户自有条目分离**：航司、机型、厂商是公共字典；用户条目保存快照，改字段不影响公共数据<br>2. 收藏与心愿单共用一张表，用状态区分<br>3. 上传图片用 sharp **重编码、剥掉 EXIF/GPS**<br>4. 拍包装盒照片在浏览器本地做 OCR + 条码识别，**不需要任何付费 API**<br>5. PWA，可装到手机桌面、可离线<br>6. 目录数据故意留空，货号/注册号不允许猜测 | 功能偏全（多用户、审核、汇率、条码），对本项目偏重 |
| [markt1600/planetracker（Ethan's Hangar）](https://github.com/markt1600/planetracker) | Next.js + Vercel + Vercel Blob | 1. **目录（约 9300 款，来自零售商数据）与个人藏品分开存储**<br>2. 藏品照片独立存放并关联到型号<br>3. 有统计和"每架一个展位"的 3D 视图 | 用 Claude 视觉模型识别照片，需 API Key，**有持续成本**；无口令保护时任何人可改数据 |
| [zz0320/plane-spotter-bot](https://github.com/zz0320/plane-spotter-bot) | Telegram Bot + SQLite + 视觉模型 | 字段清单贴合实际：厂牌、比例、航司、机型、注册号、涂装、货号、盒况；自动去重 | 依赖 Telegram 与视觉模型，录入链路对国内网络不友好 |
| [19703328985-coder/real-hh-mm（HANGAR 022）](https://github.com/19703328985-coder/real-hh-mm) | 中文个人项目 | 中文语境下的字段最接近需求：自动收藏编号、购买日期/地点/价格、飞机/涂装介绍、**收藏故事**、特别收藏标记；多图自动压缩；按制造商和型号自动整理成图鉴 | 与 3D 地球等其它功能耦合，不是独立项目 |

### 1.3 论坛里的"土办法"（说明真实需求）

- [Diecast Aircraft Forum：1:400 收藏表格](https://www.diecastaircraftforum.com/1-400-scale-model-aircraft/11744-spreadsheet-update-time-again.html)：老玩家用 Excel 维护，字段为 厂商 / 航司 / 机体制造商 / 机型 / 注册号 / 备注（特殊涂装等）/ 发布日期 / 产量 / 货号，加上 购入来源 / 购入价格 / 购入日期。
- [Model Airliner Forum：如何编目你的收藏](https://modelairlinerforum.com/threads/how-do-you-catalog-your-models-do-you-start-to-forget-some-models-you-have-with-the-growing-of-your-fleet.3926/)：多数人用 Excel + MADB 组合；也有人按航司、机型、厂商分三本手写册。

### 1.4 调研结论

1. **没有现成可直接用的方案**。社区库（MADB、hobbyDB）是"商品目录"视角，字段多、会员付费、无法完全自定义；个人自建项目都是别人为自己的收藏写的，字段和部署方式绑定了作者的习惯。
2. **真正需要的是"私人档案 + 少量预设"**：预设只用来加速录入（比例、厂商），其余字段自由填写；不需要社区、不需要市场、不需要价格追踪。
3. **值得直接抄的三个设计**：
   - 预设字典与藏品数据分离（来自 Hangar）
   - 图片上传后重编码压缩、去掉 EXIF（来自 Hangar）
   - 目录 / 藏品分离，不引入外部商品数据（来自 Ethan's Hangar）
4. **需要主动避开的两件事**：调用付费视觉/OCR API 做识别；把照片原图直接堆进存储（成本和流量都会失控，见第 4 节）。

---

## 2. 需求整理

| # | 需求 | 落地方案 |
|---|---|---|
| 1 | 界面简洁清晰，不用太好看 | 单页列表 + 详情页 + 新增表单；手机优先；不做动画和装饰 |
| 2 | 录入时选比例、厂商，保留自定义输入 | 比例、厂商都是"预设下拉 + 可手动输入"；预设存成一份可随时编辑的清单文件 |
| 3 | 航司、注册号、彩绘/特殊涂装、特殊价值与故事 | 见第 3 节字段表；故事用长文本 |
| 4 | 参考同类项目 | 见第 1 节 |
| 5 | 每架 1–3 张照片，成本要低 | 见第 4 节：前端压缩 + 免费额度存储，测算成本为 0 |

---

## 3. 字段设计（草案）

**必填只有三项**：比例、类别、厂商。其余选填，保证录入不卡壳。

| 字段 | 说明 | 备注 |
|---|---|---|
| 收藏编号 | 自动生成，如 `PMA-0001` | 方便线下对应 |
| 比例 | 预设 `1:72 / 1:48 / 1:200 / 1:400 / 1:500`，另预置 `1:100 / 1:144 / 1:350`；可自定义 | 必填 |
| 类别 | 客机 / 军机 / 其他 | 必填；决定厂商预设分组 |
| 厂商 | 预设清单见 3.1；不在清单里直接手输 | 必填 |
| 机型 | 如 `A350-900`、`B737-800`、`F-16C` | 选填，强烈建议填 |
| 航司 / 运营方 | 客机填航司；军机填国家或部队 | 选填 |
| 注册号 | 如 `B-18916`、`N855VA` | 选填 |
| 涂装 | 常规涂装 / 特殊涂装名称（如 `Star Alliance`、`Retro Livery`） | 选填 |
| 是否特殊涂装 | 布尔标记，便于筛选 | 选填 |
| 特殊价值与故事 | 长文本：为什么收这架、背后的航班/事件/人物、绝版情况 | 选填 |
| 照片 | 1–3 张 | 见第 4 节 |
| 货号 | 厂商货号，如 `G2AFR1234` | 选填 |
| 购入信息 | 日期 / 来源 / 价格 | 选填，论坛表格里都有，建议保留 |
| 备注 | 盒况、支架、瑕疵等 | 选填 |

**功能面**：列表（网格 / 表格切换）· 筛选（比例 / 厂商 / 类别 / 航司 / 特殊涂装 / 关键词）· 详情页 · 新增与编辑 · 简单统计（各比例、各厂商数量）· 导出备份（CSV/JSON）。

### 3.1 厂商预设清单（待确认，可增删）

客机（1:400 / 1:200 / 1:500 为主）：

> GeminiJets（Gemini200）· Phoenix Models · NG Models · JC Wings · Aviation400 · Herpa · Magic Model · Panda Model · Hogan Wings · AeroClassics · InFlight200 · Western Models · Flight Miniatures · Dragon Wings（已停产）· Big Bird · Wooster · Sky400 · Netmodels · LIDUN · ZY Toys

军机（1:72 / 1:48 / 1:200）：

> Hobby Master · Calibre Wings · Century Wings · JC Wings · GeminiJets · InFlight · Herpa · Corgi Aviation Archive · Oxford Diecast

说明：JC Wings、GeminiJets、Herpa、InFlight 同时做客机和军机，所以预设按"类别"分组展示，而不是硬性绑定比例。清单存成一个 JSON 文件，随时改；不在清单里的厂商走自定义输入，不会被拦住。

---

## 4. 照片方案与成本（重点）

### 4.1 先算容量

按 300 架、平均 2 张、共 600 张估算：

| 方式 | 单张 | 总量 | 结论 |
|---|---|---|---|
| 手机原图直接上传 | 3–5 MB | 1.8–3 GB | 超出多数免费额度，流量也贵 |
| **前端压缩后上传**（长边 1600px、WebP、质量约 80） | 150–300 KB | 90–180 MB | 所有方案都够用 |

所以成本控制的关键不是选哪家存储，而是**在浏览器里先压缩再上传**（可用 `browser-image-compression` 这类成熟库，微信小程序侧对应 `wx.compressImage`）。顺带去掉 EXIF 里的位置信息。

### 4.2 存储选型对比

| 方案 | 免费额度 | 成本 | 优点 | 缺点 |
|---|---|---|---|---|
| GitHub 仓库 + GitHub Pages | 仓库建议 < 1 GB，单文件 < 100 MB | 0 | 最简单，无后端，天然备份 | 新增照片要走 git 或网页上传，手机上随时录入不方便 |
| [Supabase Free](https://supabase.com/pricing) | 1 GB 文件存储 · 5 GB 出站流量 · 500 MB 数据库 | 0 | 数据库 + 存储 + 登录一体，手机随时录入 | **免费项目 7 天无活动会被暂停**，需要定时唤醒或接受休眠 |
| [Cloudflare R2 Free](https://developers.cloudflare.com/r2/pricing/) | 10 GB 存储，**出站流量免费** | 0 | 额度最大，流量不花钱 | 国内访问速度一般，需要自己写上传接口 |
| [Vercel Blob Hobby](https://vercel.com/docs/vercel-blob/usage-and-pricing) | 含 1 GB | 0 | 与 Next.js 集成最省事 | 超出后按量计费 |
| 阿里云 OSS / 自有服务器 | 按量 | 极低（百 MB 级几乎可忽略） | 国内访问最快，可绑已备案域名 | 需要备案和运维 |

压缩到 90–180 MB 之后，**以上任一方案的实际花费都是 0**。

### 4.3 照片功能要点

1. 每架最多 3 张，超出即拒绝；删除藏品时同步删除照片。
2. 上传前在浏览器压缩：长边 1600px、WebP、质量 80 左右；保留一份原图与否待定。
3. 服务端再校验一次：必须是图片、限制大小、重编码（去掉 EXIF）。
4. 列表页只用缩略图（可再压到 400px 一档），省流量。
5. 存储桶默认私有，通过应用读取；避免公开桶被爬。

---

## 5. 技术路线建议（待确认）

**建议先做响应式网站（手机浏览器可"添加到主屏幕"），暂不做小程序。** 理由：

- 个人主体小程序需要单独备案、类目受限、后端域名必须已 ICP 备案（[微信小程序备案说明](https://developers.weixin.qq.com/minigame/product/record/record_faq.html)），链路长；
- 网站打开即用，零审核，零成本，改起来快；手机端体验用 PWA 补齐即可。

三个候选方案：

| 方案 | 组成 | 适合 | 成本 |
|---|---|---|---|
| A. 零后端 | 静态页面（GitHub Pages）+ 数据存仓库 JSON + 照片存仓库 | 藏品量不大、只在自己电脑上录入 | 0 |
| B. 轻后端（推荐） | 静态前端 + Supabase（数据库 + Storage） | 想在手机上随时录入、随时查 | 0，需处理 7 天休眠 |
| C. 自托管 | 前端 + 自有服务器/OSS + 已备案域名 | 已有服务器和域名、后面想加小程序 | 极低 |

---

## 6. 待确认的问题

1. 形态：先做网站，还是一定要小程序？（建议先网站）
2. 可见性：仓库是 public 的，藏品数据要不要公开？是否需要登录才能看？
3. 是否需要账号体系（自己一个人用，还是想给别人看）？
4. 照片是否保留原图备份，还是只存压缩版？
5. 厂商预设清单（第 3.1 节）有没有要增删的？
6. 是否需要导入 / 导出 Excel（从现有表格迁移）？

---

## 7. 参考资料

- [MADB Database Guide（字段定义）](https://www.modelaircraftdatabase.com/about/database)
- [MADB App 介绍（Google Play）](https://play.google.com/store/apps/details?id=app.keros.madb)
- [hobbyDB 介绍](https://www.hobbydb.com/help/about-hobbydb/an-introduction)
- [NeFlben/Aero（Hangar）](https://github.com/NeFlben/Aero)
- [markt1600/planetracker（Ethan's Hangar）](https://github.com/markt1600/planetracker)
- [zz0320/plane-spotter-bot](https://github.com/zz0320/plane-spotter-bot)
- [19703328985-coder/real-hh-mm（HANGAR 022）](https://github.com/19703328985-coder/real-hh-mm)
- [Diecast Aircraft Forum：1:400 收藏表格字段](https://www.diecastaircraftforum.com/1-400-scale-model-aircraft/11744-spreadsheet-update-time-again.html)
- [Model Airliner Forum：如何编目你的收藏](https://modelairlinerforum.com/threads/how-do-you-catalog-your-models-do-you-start-to-forget-some-models-you-have-with-the-growing-of-your-fleet.3926/)
- [Supabase 定价](https://supabase.com/pricing) · [Cloudflare R2 定价](https://developers.cloudflare.com/r2/pricing/) · [Vercel Blob 定价](https://vercel.com/docs/vercel-blob/usage-and-pricing)
- [browser-image-compression（浏览器端压缩）](https://www.npmjs.com/package/browser-image-compression)
