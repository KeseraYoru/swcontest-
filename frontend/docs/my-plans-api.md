# 我的计划页面接口设计

小任务标题现在跳转独立的[当天任务概览与练习](./daily-task-api.md)，不再使用列表内阅读预览。概览展示课件原文及可翻页/缩放的课件预览，再进入学习卡片练习。

路由 `/plans`。当前为明确标注的本地演示数据，尚未发送 API 请求。上传页、首页和我的计划之间尚未共享计划数据。以下为后端对接约定。

## 大任务列表

`GET /api/plans?cursor=...&limit=20`：当前登录用户的计划，按 createdAt 降序；limit 为 1–100，cursor 为不透明游标。

```json
{
  "plans": [{
    "id": "plan_001",
    "title": "离散数学期末复习",
    "subject": "离散数学",
    "status": "ready",
    "startDate": "2026-12-16",
    "deadline": "2026-12-22",
    "dailyMinutes": 30,
    "timeZone": "Asia/Shanghai",
    "taskCount": 3,
    "completedTaskCount": 1,
    "exam": {"id":"exam_001","title":"离散数学考试","startsAt":"2026-12-23T09:00:00+08:00","endsAt":"2026-12-23T11:00:00+08:00","timeZone":"Asia/Shanghai"}
  }],
  "nextCursor": null
}
```

空列表返回 plans: []。进度由后端按已保存的互动完成结果计算；列表不返回完整阅读内容。status 沿用 learning-plan-api.md。生成中/失败计划也应在列表中展示状态，不伪造小任务。

## 展开大任务获取每日小任务

`GET /api/plans/{planId}/tasks?cursor=...&limit=30`：首次展开时请求，按 date、order、id 升序分页；按计划 ID 分别缓存。

```json
{
  "planId":"plan_001",
  "tasks":[{
    "id":"task_001",
    "date":"2026-12-16",
    "order":1,
    "title":"命题与逻辑连接词",
    "estimatedMinutes":30,
    "status":"completed",
    "sources":[{"fileId":"file_001","fileName":"第一章.pptx","slides":[1,2,3,4,5,6,7,8]}]
  }],
  "nextCursor":null
}
```

status 为 not_started / in_progress / completed。材料页码从 1 开始；大任务不一定只有每天一项。无任务时返回空数组。分页必须能通过“加载更多”获取剩余任务。

点击小任务：`GET /api/tasks/{taskId}`，返回 title、date、planId、reading、sources、interactions 和进度；与已有学习页约定共用。阅读本身不改变完成状态；提交互动后由后端判断完成，再刷新大任务计数、任务列表和日历。当前页面展示阅读预览，不提供虚假的完成按钮。

## 月历事件

`GET /api/calendar/events?from=2026-12-01&to=2027-01-01&timeZone=Asia%2FShanghai`

from 包含，to 不包含，为显示时区内的本地日期，允许最多 93 天；服务端转成真实时间范围处理。切换月份时查询当前可见日期范围，取消过时请求，避免旧响应覆盖新月份。

```json
{
  "timeZone":"Asia/Shanghai",
  "events":[
    {"id":"review-task_001","type":"review","date":"2026-12-16","title":"命题与逻辑连接词","planId":"plan_001","taskId":"task_001","estimatedMinutes":30,"status":"completed"},
    {"id":"exam_001","type":"exam","date":"2026-12-23","title":"离散数学考试","planId":"plan_001","startsAt":"2026-12-23T09:00:00+08:00","endsAt":"2026-12-23T11:00:00+08:00","timeZone":"Asia/Shanghai"}
  ]
}
```

复习是无固定开始时刻的日期任务，保留计划所在时区的任务日期，不自动换日；考试是有时刻的事件，按查询时区换算显示日期。客户端在跨时区时显示原始计划时区说明。考试按与范围重叠查询，跨日考试在覆盖的每一天标记，但使用同一事件 ID。单日允许多项考试和复习，不能互相覆盖。已完成复习仍保留标记和状态。无安排返回 events: []。

当前日历使用 ◆ 标考试、· 标复习；日期下方列出全部事件。点击事件展开对应大任务；复习可打开小任务阅读。演示当前固定展示 2026 年 12 月数据。

## 考试时间的来源

学习截止日期和考试日期是两个独立字段，不能从 deadline 推断 exam。考试应由用户明确提供，不由 AI 猜测。

`PUT /api/plans/{planId}/exam`：每个计划当前最多一个考试，创建或完整替换，创建返回 201、更新返回 200。

```json
{"title":"离散数学考试","startsAt":"2026-12-23T09:00:00+08:00","endsAt":"2026-12-23T11:00:00+08:00","timeZone":"Asia/Shanghai"}
```

校验有效时区、明确 UTC 偏移以及 endsAt > startsAt；允许 exam: null 表示尚未设置。`DELETE /api/plans/{planId}/exam` 删除返回 204。考试变更仅更新日历，不自动改写已保存学习计划；如需重新排程另行触发。考试编辑 UI 尚未实现，本次仅展示示例考试。

## 加载、失败与权限

- 列表、展开任务、阅读及日历分别有 loading/error/empty 状态，失败可重试；后端接入时补齐这些异步界面状态，不用演示数据掩盖请求失败。
- 所有接口使用当前会话鉴权，限制到当前用户资源，不信任前端传入 userId；未登录 401，资源不存在或无权限统一 404。
- 400 非法查询/日期/时间，409 计划状态不允许操作，429 频率限制，500 服务失败。
- 错误格式沿用 `{"error":{"code":"...","message":"...","field":"..."}}`。
- 本次只完成前端示例与接口契约，未实现数据库、鉴权、考试存储或任何服务端接口。
