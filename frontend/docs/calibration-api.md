# 样卡试读与难度校准（接口契约，尚未实现 Django 后端）

卡片结构与互动以新版 [learning-cards-api.md](./learning-cards-api.md) 为准：一个 concept、2–3 个带 ID 的 points、一个 example、1–2 道 questions。下文旧 content/interaction 响应只表达三张样卡与校准版本的流程，不作为新版卡片字段实现依据。前端试读已复用新版卡片交互。

此流程取代“上传后直接生成完整计划”。学习卡是后端基于课件生成的讲解、例子、互动，不直接把 PPT 截图当卡片内容；保留文件编号与页码作为溯源。

## 流程

1. 上传多份 PPTX 或 ZIP，等材料 ready，确认材料顺序。
2. 创建 calibration 会话，后端生成恰好 3 张样卡。
3. 用户试读本轮三张卡，对整轮选择 too_hard / suitable / too_easy。
4. too_hard / too_easy：保存反馈，调整讲解深度、前置知识、例子、术语密度及题目难度，重新返回三张样卡。新轮次不是仅修改标题或难度标签。
5. suitable：接受这一轮难度配置，锁定版本，再创建完整学习计划。必须由用户明确选择，不得按轮数或默认超时自动接受。

没有预设轮数上限；生成失败或额度不足返回可重试/可处理的错误，不能冒充“适合”。用户可修改材料与设置重新开始。样卡作答与正式学习进度分开，不归档错题、不算正式任务完成。

当前 `/plans/new` 只是前端流程示例：选择文件后展示固定离散数学内容，未读取文件，没有发送反馈或调用 AI，结果不保存。示例包含基础/标准/进阶模板及轮次变化，不等同于真实自适应生成。

## 创建校准会话

`POST /api/calibrations`，认证与 Idempotency-Key 同计划接口。
```json
{"materialId":"material_001","title":"离散数学期末复习","subject":"离散数学","startDate":"2026-12-18","deadline":"2026-12-25","dailyMinutes":30,"timeZone":"Asia/Shanghai"}
```
返回 202：`{"calibrationId":"cal_001","status":"generating","revision":1,"pollAfterMs":2000}`。

后端保存用户、材料版本、排列顺序与设置快照。验证 deadline、时间预算和材料状态；如尚未 ready 或顺序未确认返回 409。

## 获取样卡

`GET /api/calibrations/{calibrationId}`：状态 generating / awaiting_feedback / accepted / failed。

```json
{
  "calibrationId":"cal_001",
  "status":"awaiting_feedback",
  "revision":1,
  "cards":[
    {"id":"sample_1","title":"什么是命题","content":[{"type":"paragraph","text":"命题是可以判断真假的陈述句。"},{"type":"example","text":"2 是偶数。"}],"sources":[{"fileId":"file_001","slides":[1,2]}],"interaction":{"id":"q1","type":"single_choice","prompt":"哪一句是命题？","options":[{"id":"a","text":"2 是偶数。"},{"id":"b","text":"请坐下。"}]}},
    {"id":"sample_2","title":"识别命题","content":[{"type":"paragraph","text":"命题可以为真，也可以为假。"}],"sources":[{"fileId":"file_001","slides":[2]}],"interaction":{"id":"q2","type":"multiple_choice","prompt":"选择所有命题。","options":[{"id":"a","text":"2 是偶数。"},{"id":"b","text":"2 是奇数。"},{"id":"c","text":"请坐下。"}]}},
    {"id":"sample_3","title":"命题的关键","content":[{"type":"paragraph","text":"关键在于真假可判定。"}],"sources":[{"fileId":"file_001","slides":[2]}],"interaction":{"id":"q3","type":"fill_blank","prompt":"命题必须可以判断____。"}}
  ]
}
```

返回前校验：恰好 3 张非空卡片、有效题型和选项、来源页码真实存在。答案不放进获取响应；前端不能执行后端返回的 HTML/脚本，使用结构化内容渲染。正在生成时提供 pollAfterMs，不展示上轮卡片冒充新结果。

## 提交难度反馈

`POST /api/calibrations/{calibrationId}/feedback`
```json
{"revision":1,"rating":"too_hard"}
```
too_hard / too_easy 返回 202：`{"calibrationId":"cal_001","status":"generating","revision":2,"pollAfterMs":2000}`。随后查询新版本三张样卡。记录历史版本与反馈，调整整组卡的难度配置；每轮实际生成失败可重试。

suitable 返回 200：`{"calibrationId":"cal_001","status":"accepted","acceptedRevision":2}`。只在 awaiting_feedback 接受当前 revision 的反馈，事务校验防止双击和并发。幂等键重试返回原结果，旧版本或生成中反馈返回 409；生成中的按钮禁用。调整失败保留原反馈与可恢复状态，不丢弃会话。

## 接入完整计划生成

接受后 `POST /api/plans` 的现有请求必须额外提交 `calibrationId`、`acceptedRevision`。后端从会话读取难度配置，校验当前用户、材料版本、顺序和设置匹配、会话确实 accepted；缺少确认返回 409，不信任前端发送的 difficulty 或 accepted: true。

材料或科目改变必须新建校准；其他影响计划的设置变更也重新校准，避免过期确认复用。反馈 accepted 与创建计划不假定原子：若创建计划失败，可以复用有效 accepted 会话与幂等键重试，不重复校准、不重复创建。计划生成继续沿用 queued / parsing / generating / ready / needs_adjustment / failed。

生成配置保存到计划，所有正式学习卡沿用该配置。提高/降低难度不代表删掉课程目标，仍需检查全部知识覆盖、时长及计划可行性。

## 异步界面

实际接入时显示上传、生成样卡、反馈提交、重新生成、错误重试、确认和完整计划生成状态。轮询失败退避重试，离页取消请求，比较 revision 防止旧响应覆盖。页面刷新后通过 calibrationId 从后端恢复，不只依赖内存。保存后的反馈、accepted 和计划均以后端状态为准。
