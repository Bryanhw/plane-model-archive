# plane-model-archive

个人飞机模型藏品档案：记录每一架的比例、厂商、机型、航司、注册号、涂装、故事和包装盒照片。

- 收藏方向：1:400 客机模型为主，1:72 军机模型为辅
- 形态：响应式网站（手机浏览器可「添加到主屏幕」当 App 用），GitHub Pages 托管
- 界面：蓝天白云航空风（纯 CSS/SVG，无外部图片、无外部字体）
- 成本：0 元（GitHub Pages + Supabase 免费额度 + 公开仓库 Actions 保活）
- 状态：**v1 已上线，已接入 Supabase，可直接登录使用**
- 线上地址：<https://bryanhw.github.io/plane-model-archive/>
- 代码仓库：<https://github.com/Bryanhw/plane-model-archive>

---

## 1. 已定决策

| 问题 | 决定 |
|---|---|
| 形态 | 网站，不做小程序（个人主体备案链路长、类目受限） |
| 数据可见性 | 公开可读；只有登录账号能新增 / 编辑 / 删除 |
| 照片 | 每架**一张包装盒照片**；上传前在浏览器压缩，不保存原图 |
| Supabase | 复用旧项目 `mywebsiteproject`（免费项目名额有限），表名 `models`，存储桶 `box-photos` |
| 厂商预设 | 按调研结果扩充，见 `assets/presets.js` 与 `docs/` |
| Excel 导入 | v1 不做 |

---

## 2. 当前进度（2026-12-31）

| 项目 | 状态 |
|---|---|
| GitHub Pages | 已开启（`main` 分支 / 根目录），站点可正常访问 |
| Supabase 连接 | 已连接 `mywebsiteproject`，`assets/config.js` 已填并推送 |
| 数据库 | `models` 表已创建，RLS 策略已启用；匿名可读，登录后可写 |
| 照片存储 | `box-photos` 存储桶已创建，目前为空 |
| 登录设置 | Email 登录已开启，公开注册已关闭，邮箱自动确认已开启 |
| 保活 | `.github/workflows/keepalive.yml` 已启用；`SUPABASE_URL`、`SUPABASE_ANON_KEY` 两个 Secrets 已配置 |
| 保活验证 | 已手动运行一次，状态 `success`，日志输出 `ok` |
| 第一条藏品 | 待登录后录入并验证照片上传 |

**现在只需要你手动确认一次：**

1. 打开 <https://bryanhw.github.io/plane-model-archive/>。
2. 点右上角「登录」，使用你在 Supabase 创建的管理员邮箱和密码。
3. 登录后点「＋ 新增藏品」，新增一架带包装盒照片的藏品并保存。
4. 刷新页面确认数据还在；再开一个无痕窗口，不登录也能公开看到这条记录。

如果登录失败，到 Supabase 的 **Authentication → Users** 检查账号是否存在；不存在就点 **Add user**，勾选 **Auto Confirm User**。

---

## 3. 怎么用

### 3.1 浏览

直接打开线上地址即可，不需要登录。列表、筛选、详情、统计都可以使用。

### 3.2 登录与录入

- 点右上角「登录」，输入管理员邮箱和密码。
- 登录后右上角出现「＋ 新增藏品」。
- 新增或编辑时，比例、厂商都有预设下拉，也可以直接手输。
- 每架只能上传一张包装盒照片；重新选择会替换旧照片。
- 只有登录账号能新增、编辑、删除；匿名访问只能读。

### 3.3 本地演示模式

如果 `assets/config.js` 里的 `SUPABASE_URL` 和 `SUPABASE_ANON_KEY` 都留空，站点会自动退回「本地演示模式」：带 3 条演示数据，数据只保存在当前浏览器。当前仓库里的配置已经填好，正常打开会直接连接 Supabase。

本地预览可执行：

```bash
python -m http.server 8000
```

然后访问 `http://127.0.0.1:8000`。

---

## 4. 功能

- 列表：卡片网格，显示包装盒照片、比例、类别、机型、厂商、航司、注册号、特殊涂装标签
- 筛选：关键词（机型 / 航司 / 注册号 / 涂装 / 厂商 / 故事 / 编号）、类别、比例、厂商、仅特殊涂装
- 排序：最新入库 / 入库顺序 / 比例 / 厂商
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

## 5. 照片与成本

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

## 6. Supabase 部署与重建

### 6.1 当前项目

- 项目名：`mywebsiteproject`
- 表：`public.models`
- 存储桶：`box-photos`（公开读，登录后可写）
- 配置位置：`assets/config.js`
- `SUPABASE_URL` 只填 `https://xxxx.supabase.co`，**不要带 `/rest/v1/` 或末尾斜杠**
- `SUPABASE_ANON_KEY` 填 anon public key 或新版 publishable key 都可以；不要用 `service_role` key
- 开发/重建时，在 Supabase SQL Editor 执行 `supabase/schema.sql` 全文即可建表、RLS 策略和存储桶

### 6.2 如果需要换项目（重建步骤）

1. 在 [Supabase](https://supabase.com) 新建免费项目（如果免费项目名额已满，先暂停或删除不用的项目）。
2. SQL Editor → 粘贴 `supabase/schema.sql` 全文 → Run。
3. Authentication → Users → Add user，创建管理员邮箱和密码，勾选 Auto Confirm User。
4. Authentication → Sign In / Providers → Email，关闭「Allow new users to sign up」。
5. Project Settings → API，复制 Project URL 和 anon public key（或 publishable key），填入 `assets/config.js`。
6. 提交并推送；GitHub Pages 自动更新。打开站点，右上角出现「已连接 Supabase」即可。

anon key / publishable key 放在公开仓库里是安全的：真正的权限由数据库的行级安全策略（RLS）控制，匿名用户只能读。

---

## 7. 保活（已启用）

Supabase 免费项目 **7 天无访问会被暂停**。本项目已用 GitHub Actions 每天访问一次数据接口，避免休眠。

### 现状

- 工作流文件：`.github/workflows/keepalive.yml`，状态 active
- 仓库 Secrets：`SUPABASE_URL`、`SUPABASE_ANON_KEY`，均已配置
- 手动运行：已成功一次，日志输出 `ok`
- 定时时间：`cron: '17 4 * * *'`（UTC 04:17，北京时间每天 12:17）

### 查看与手动运行

1. 打开 <https://github.com/Bryanhw/plane-model-archive/actions/workflows/keepalive.yml>。
2. 左侧 Workflows 列表里有两个条目：
   - **keepalive**：本项目的保活工作流，点它；
   - **pages-build-deployment**：GitHub Pages 自动部署，无需手动运行。
3. 点右上角 **Run workflow** → 分支选 `main` → 再点绿色 **Run workflow**。
4. 刷新页面，点开新的运行记录 → job `ping` → 步骤 `Ping Supabase REST`，看到 `ok` 即成功。
5. 失败的常见原因：
   - 日志出现 `SUPABASE_URL 未配置，跳过。` → Secret 名称不对或没加；
   - `curl: (22) ... 401` → anon key 不一致；
   - `curl: (22) ... 404` → URL 带了 `/rest/v1/` 或 `models` 表不存在。

### 注意事项

- 定时任务在 UTC 时间运行，可能延迟几分钟，属正常现象。
- GitHub 可能在仓库 **60 天没有任何提交活动**后自动禁用定时工作流；偶尔提交一次，或到 Actions 页面手动点 Run workflow 即可恢复。
- 如果 Supabase 项目已经被暂停，先在 Supabase 控制台点 **Restore project / Resume project**，再手动运行一次 keepalive。

---

## 8. 厂商预设

完整核查版（含来源链接）在 `docs/`：

- 客机：[docs/brands-airliners.md](docs/brands-airliners.md)
- 军机：[docs/brands-military.md](docs/brands-military.md)

调研（2026-12-31）的几个要点：

- **1:400 现在是「代工 + 换牌」生态**：Panda Model、HX、JC、NG、AeroClassics 的模具被 C Model、Patriot、V1:400、Z2、CW、Apollo、Kylin 等小品牌大量复用。所以预设里保留了很多没听过的小牌子 —— 它们往往就是同一套模具换个盒子。
- **1:500 基本只剩 Herpa** 在产（StarJets、Sky500、Aero500、Inflight500、Netmodels 500 均已停产）。
- **Century Wings 已停产**：官方 2025 年 12 月宣布终止生产，官网 2026 年 2 月底关闭。预设里仍然保留，方便录已有的老藏品。
- **Witty Wings / Sky Guardians 已停产**（中国工厂关闭）；**GeminiJets 的 1:72 军机线（GeminiACES）已停产**，现役军机线是 1:400 GeminiMACS 和 1:200 Gemini200。
- **Hobby Master 的比例比想象多**：1:72、1:48、1:32、1:144、1:200（HL 前缀）、1:72 地面车辆（HG 前缀）。
- **国内军机品牌已成气候**：中航工业（AVIC）官方授权 1:72 / 1:48、AF1（苏州）、Craft Studio、Terebo。
- 预设**只收压铸（合金）成品**。塑料卡扣式（Hogan Wings、Wooster、Flight Miniatures、Long Prosper、Skymarks）和树脂打印（3D Design Deck）没有放进预设，需要时自己加到 `assets/presets.js`；塑料拼装厂商（Tamiya、Trumpeter、Academy、Meng 等）放在军机分组末尾，不收拼装模型就删掉那一组。

---

## 9. 同类项目调研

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

## 10. 目录结构

```text
index.html                       页面骨架
assets/style.css                 蓝天白云航空风样式
assets/config.js                 Supabase 地址与 key（已填）
assets/presets.js                比例 / 厂商预设清单（改这里就能增删）
assets/data.js                   数据层：Supabase 适配 + 本地演示模式
assets/app.js                    界面逻辑：列表、筛选、详情、表单、照片压缩
vendor/supabase.js               Supabase 客户端（本地副本，不依赖 CDN）
supabase/schema.sql              建表、RLS 策略、照片存储桶
docs/brands-airliners.md         客机厂商核查版清单
docs/brands-military.md          军机厂商核查版清单
docs/keepalive.yml               保活 workflow 模板
.github/workflows/keepalive.yml  实际启用的保活工作流
README.md                        本文件
```

无构建步骤、无依赖安装：改完文件直接提交即可。

---

## 11. 待确认

1. 你原话里的「**dw**」是哪个厂商？目前清单里没有对应品牌（猜测是 Dragon Wings，已按 Dragon Wings 收录）。
2. 「**LIDUN 力顿**」查不到任何压铸客机模型品牌的证据，只找到同名的阀门、家具品牌。是否指 **Limox Wings**（德国，Hogan 更名）或 **Long Prosper**？Limox Wings 已进预设。
3. 是否收藏塑料卡扣式或拼装模型？需要的话把对应厂商加进预设。
