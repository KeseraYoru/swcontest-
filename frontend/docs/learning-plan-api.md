# PPTX 学习计划接口约定（设计稿，尚未实现）

“我的计划”、大任务展开、月历和考试时间接口见 [my-plans-api.md](./my-plans-api.md)。考试时间独立于学习截止日期。

页面路由：`/plans/new`。当前校验设置、选择本地文件并演示三张样卡的难度反馈循环，不发送网络请求。上传后先完成[样卡试读与校准](./calibration-api.md)，用户确认适合后才生成完整计划。

## 概念与约束

- plan：用户自己命名的大任务。title 为 1–100 字，subject 为自由文本，1–50 字，前后空白去除。
- daily task：AI 拆分的每日小任务，属于一个 plan；包含日期、标题、阅读内容、PPT 页码、预计时长及互动。
- 一组材料：1–30 份 PPTX（每份非空、最大 20 MiB），或单独一个 ZIP（最大 100 MiB），不得混合；上传总大小不超过 100 MiB。同批 PPTX 不允许同名。前端检查仅用于体验，后端还需验证真实文件结构和可解析性。
- ZIP 解压后最多 30 份 PPTX，每份最大 20 MiB，总计最多 100 MiB；拒绝加密包、嵌套压缩包、非 PPTX 内容、重复路径、符号链接、绝对路径和路径穿越。按实际解压字节及资源限制中止超限任务，不能只信元数据；PPTX 内部压缩包也需要资源限制。空包返回 422。
- startDate/deadline 使用 YYYY-MM-DD；默认从用户本地今天开始，deadline 包含当天且不得早于 startDate。timeZone 为 IANA 时区，例如 Asia/Shanghai，后端据此校验日期。
- dailyMinutes：1–1440 的整数，每天相同。时长是估计值；若时间不足，返回 needs_adjustment，不生成虚假的可行计划。
- 正式版所有接口要求登录，只允许访问当前用户拥有的材料、计划和任务；用户身份来自会话，不信任请求体传入的 userId。

## 1. 上传材料

`POST /api/materials`，Content-Type: multipart/form-data。重复字段 `files` 为多份 PPTX 或单个 ZIP；字段 `mode` 为 pptx 或 zip。PPTX 按 files 出现的顺序编号；materialId 代表整组材料。

接受上传返回 `202`，后台校验和解压，Location: /api/materials/material_001：
```json
{"materialId":"material_001","status":"processing","pollAfterMs":2000}
```

失败：400 缺少/空文件、混合上传或同名文件；413 数量/大小超限；415 类型不支持；422 文件损坏或无法解析。异步错误通过查询返回 failed 和 error。
不要手动为浏览器 FormData 设置 Content-Type，由浏览器生成 boundary。

`GET /api/materials/{materialId}`：查询 processing / ready / failed。轮询使用 pollAfterMs，离页及终态停止，错误时退避重试。ready 示例：
```json
{"materialId":"material_001","status":"ready","orderConfirmed":false,"files":[{"fileId":"file_001","fileName":"第一章.pptx","order":1},{"fileId":"file_002","fileName":"第二章.pptx","order":2}]}
```

ZIP 默认按相对路径排序，用户需确认解包清单和学习顺序。`PATCH /api/materials/{materialId}` 接收 `{"fileOrder":["file_002","file_001"]}`，校验恰好包含全部 fileId 一次，返回 200 更新后清单及 orderConfirmed: true。直接 PPTX 保留上传顺序并自动确认。开始生成后禁止改序（409），生成操作与材料锁定应保持原子性。当前页面仅支持本地 PPTX 排序，不解压 ZIP；ZIP 清单确认待接入后端实现。

## 2. 请求生成计划

`POST /api/plans`，Content-Type: application/json。请求头 `Idempotency-Key` 为本次创建的唯一标识，网络重试复用，避免重复付费生成。

```json
{
  "title":"期末前学完离散数学第三章",
  "subject":"离散数学",
  "materialId":"material_001",
  "calibrationId":"cal_001",
  "acceptedRevision":2,
  "startDate":"2026-12-16",
  "deadline":"2026-12-22",
  "dailyMinutes":30,
  "timeZone":"Asia/Shanghai"
}
```

接受后台异步生成，返回 `202`，Location: /api/plans/plan_001：
```json
{"planId":"plan_001","status":"queued","pollAfterMs":2000}
```

后端先校验权限、日期、字段及材料，再启动文件解析与 AI 生成；材料必须 ready 且 orderConfirmed，校准会话必须由用户确认适合，acceptedRevision 与材料和设置快照匹配。400 参数不合法；404 材料不存在或无权访问；409 材料未就绪、顺序未确认、难度未确认、版本过期或幂等键对应不同请求。

## 3. 查询计划和生成状态

`GET /api/plans/{planId}`，成功 `200`。前端生成期间轮询，按 pollAfterMs 间隔，离开页面停止；到终态停止。请求失败要退避重试并展示错误，不能无限显示“正在生成”。

非终态 status：queued、parsing、generating；终态：ready、needs_adjustment、failed。

```json
{"planId":"plan_001","status":"generating","pollAfterMs":2000}
```

生成完成示例（仅展示一项，实际返回完整每日计划）：
```json
{
  "planId":"plan_001",
  "status":"ready",
  "title":"期末前学完离散数学第三章",
  "subject":"离散数学",
  "startDate":"2026-12-16",
  "deadline":"2026-12-22",
  "dailyMinutes":30,
  "timeZone":"Asia/Shanghai",
  "dailyTasks":[{
    "id":"task_001",
    "date":"2026-12-16",
    "title":"理解命题与逻辑连接词",
    "estimatedMinutes":30,
    "status":"not_started",
    "reading":{"summary":"本次学习命题的定义和基本逻辑连接词。","content":"从课件整理出的阅读内容……","sources":[{"fileId":"file_001","fileName":"第一章.pptx","slides":[1,2,3,4,5]}]},
    "interactionCount":3
  }]
}
```

页码从 1 开始；阅读内容通过 sources 关联文件编号、文件名和实际页码，跨文件时添加多条来源，不能编造来源。每日预计总时长不超过 dailyMinutes；日期在计划范围内。生成结果保存后稳定读取，不因刷新重新生成。互动题目与答题使用学习页接口，正确答案不放进计划响应。

时间不足：
```json
{"planId":"plan_001","status":"needs_adjustment","reason":"预计学习时间超出当前预算","suggestions":["延后截止日期","增加每日学习时间"]}
```

生成失败：
```json
{"planId":"plan_001","status":"failed","error":{"code":"PARSING_FAILED","message":"课件无法解析，请检查文件后重新提交"}}
```

## 首页与学习页衔接

- `GET /api/tasks?date=2026-12-16`：后端按当前用户各计划的时区解释任务日期，返回当天任务并附 planId、计划名称、科目和时区；空结果返回 tasks: []。之后若支持跨时区并列计划，可改成由服务器按每个计划判断当前日期的 `/api/tasks/today`。
- `GET /api/tasks/{taskId}`：返回阅读材料、互动题目和已保存进度。
- `POST /api/tasks/{taskId}/interactions`：提交 interactionId 与答案，后端判题并自动更新完成状态。
- 正式前端在 ready 后导航至计划详情或首页；刷新后仍可按 planId 查询，不依赖页面内存。

## 通用错误响应

```json
{"error":{"code":"INVALID_DEADLINE","message":"截止日期不能早于开始日期","field":"deadline"}}
```

401 未登录；404 资源不存在或无权访问；429 请求过多（Retry-After）；500 服务异常。客户端显示可理解的错误，不暴露模型密钥、内部日志。后端鉴权、防跨站请求伪造、存储、解析、AI 和数据库均尚未实现。
