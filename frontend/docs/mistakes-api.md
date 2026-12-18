# 错题本接口设计（尚未实现）

页面 `/mistakes` 使用本地预设题目，不读取实际学习作答记录；刷新后掌握状态重置。

- `GET /api/mistakes?subject=离散数学&status=unmastered&q=命题&cursor=...&limit=20`：获取错题摘要及科目筛选项；subject 可省略，status 为 all / unmastered / mastered。响应 `{items:[{id,questionId,subject,type,prompt,source,mastered,wrongCount,lastWrongAt}],subjects:[...],nextCursor,counts:{unmastered,mastered}}`。空结果 items: []，counts 是当前用户全局统计，subjects 为其全部错题科目；分页顺序 lastWrongAt、id 降序。
- `GET /api/mistakes/{id}`：获取原题、选项、用户上次错误答案、计划/任务 ID、来源文件及页码、已有复习状态。题型 single_choice / multiple_choice / fill_blank。题目内容按原始版本保存，避免后续 AI 重新生成导致题目和答案错配。
- `POST /api/mistakes/{id}/attempts`：提交 `{answer:{optionIds:[...]}}` 或 `{answer:{text:"..."}}`，后端判题并保存，返回 `{correct,feedback,explanation,correctAnswer,mastered}`。答对设 mastered: true；再次答错设 false，刷新摘要与统计；不更改原学习任务完成记录。Idempotency-Key 保证网络重试不重复记次数。
- `GET /api/mistakes/{id}/explanation`：用户主动查看正确答案与解析。只读、不标记掌握。

错题应由学习互动提交接口在判错时由后端自动归档，同一用户、同一版本 interactionId 去重并增加错误次数，不由前端上传“正确答案”。查看解析不算完成，题目不因答对而自动删除。

全部接口校验当前登录用户资源归属；401 未登录、404 不存在或无权限、400 非法参数、429 限流。客户端分别处理加载、错误重试及空状态，真实请求失败不得回退到假数据。本次前端演示允许查看解析和本地复习，不包含实际 API、持久化或学习页自动归档。
