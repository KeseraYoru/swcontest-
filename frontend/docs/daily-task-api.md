# 当天任务概览与练习

## 页面

首页“开始今天的学习”与每行“开始学习”现在统一进入 `/tasks/{taskId}`，不再在 `/` 内嵌练习。首页样例任务在 demo-home-tasks.ts 维护稳定 ID，与概览/练习共用内容；完成后复用 task-completion.ts 的会话记录更新首页状态。

- `/tasks/{taskId}`：按小任务所属日期展示当天概览、待完成事项、课件原文/预览与卡片题目摘要。
- `/tasks/{taskId}/practice`：复用学习卡片，隐藏导航，无返回/上一张按钮；完成后回到概览。
- `/plans` 的小任务标题为真实 Next.js Link；原来的内联阅读预览移除。

当前以 taskId 定位计划中的一个“每日任务”。一天可以有多个小任务时，由后端在该概览返回同一计划同日的 todoItems；任务仍需按 ID 唯一定位，不能只用日期。不同科目的同日任务不混在一组练习。

## 获取概览

`GET /api/tasks/{taskId}/overview`

```json
{
  "taskId":"d2",
  "planId":"discrete",
  "planTitle":"离散数学期末复习",
  "date":"2026-12-17",
  "title":"集合运算与关系",
  "status":"not_started",
  "todoItems":[{"id":"read","title":"阅读当天课件","completed":false},{"id":"cards","title":"完成 3 张学习卡片","completed":false}],
  "materials":[{"fileId":"file_002","fileName":"第二章.pptx","status":"ready","pages":[{"id":"p1","page":1,"title":"集合的交集","imageUrl":"<后端授权页面图片地址>","text":"<从该页实际提取的原文>"}]}],
  "cards":[{"id":"c1","title":"集合的交集","interactionType":"single_choice","prompt":"交集由哪些元素组成？","status":"not_started"}],
  "practiceAvailable":true
}
```

materials 可包含多个源文件，前端按返回的文件、页码顺序浏览。page 是源文件实际页码，不等于阅读器中第几张。后端从 PPTX 实际提取 text，不能用 AI 摘要冒充原文；图像/扫描内容经 OCR 时在数据中标记提取方式。图片应来自幻灯片渲染，不能用 AI 重绘；返回该任务所需页，不强制加载全部课件。

原文用于概览阅读，学习卡则是独立生成的讲解和题目，两者分开。普通概览不返回正确答案或解析。完整卡片与进度沿用 `GET /api/tasks/{taskId}`，答案提交沿用 `/interactions`。先从原文阅读，再明确点击“开始练习”，不要自动打开题目。

## 阅读器

当前界面已精简：概览不显示计划日期、原文副本、当天任务清单或“重新练习”按钮；学习卡片以紧凑列表展示，保留轻量“开始练习”链接。PPT 无外框，默认占阅读区域 80% 宽度并居中，点击比例恢复 80%；文字仍保留在数据和无障碍描述中，不另开原文区域。

前端支持前后翻页、50%–200% 缩放、100% 适应宽度、浏览器全屏。缩放时水平滚动，内容不锐利裁切；原文随当前幻灯片同步。焦点在阅读器根节点时支持左右方向键，不劫持表单键盘操作。

图片地址要鉴权、允许过期刷新，并提供单页错误重试。后端可返回 conversionStatus: processing / ready / failed；未就绪时提供重试，不伪装成真实幻灯片。加载、空结果、无权限、转换错误分别处理。

## 当前实现边界

页面/练习路由和阅读器已实现；数据由 utils/demo-plans.ts 与 demo-task-details.ts 的本地样例提供，PPT 未实际解析。imageUrl 有值时渲染后端页面图，没有时显示本地文字排版预览。样例中的原文只是 fixture，不是用户上传课件的真实原文。练习完成用 sessionStorage 在当前浏览器会话同步到计划列表；后端接入后应替换成服务端状态并刷新列表、概览、日历缓存。

初始 completed 样例仍是固定数据；不应把本地 sessionStorage 用作服务端完成凭证。完成仅由服务端判题后确认。当前不提供持久化、后端鉴权、原文提取、PPT 转图或实际 API。
