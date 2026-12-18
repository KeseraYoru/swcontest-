# 知识点卡片：前端交互与后端契约

本版取代旧的 slide/lines/interaction 结构。前端功能已实现；题目生成、语义判题和实际 Django API 尚未实现。旧本地样例通过 demo-concept-cards.ts 转成新结构，仅用于演示，不能作为真实接口输入。

## 前端已支持

- 一张卡一个 concept；points 为 2–3 个带稳定 ID 的要点；example 为一个短例子。
- 每卡默认 1 题，最多 2 题。支持 fill_blank、short_answer、true_false，不再按卡片序号决定题型。
- 先阅读要点与例子，点击“开始作答”后隐藏知识区、展开题目。初始 HTML 不渲染题目或解析，即使任务以前已完成也不自动展示答案。
- 一次只展示一道题。提交后显示解析和知识点，答错高亮 relatedPointIds 指向的行并聚焦第一行，不滚回整页开头。重新作答时再次收起解析与知识区。
- 提交期间禁用输入和按钮，防止重复提交；网络/判题失败保留答案并允许重试。离开页面时取消请求，不接收过期响应。
- 全部题答对后才进入完成；真实接口模式还要求服务端 taskStatus: completed 才触发任务完成回调。本地模拟单独允许本地计算完成。
- 主学习页及上传样卡试读共用 KnowledgePractice；正式学习中保持无导航、无返回/上一页按钮。

## 获取卡片：不含答案

`GET /api/tasks/{taskId}` 中 cards 使用如下结构：

```json
{
  "taskId":"task_001",
  "revision":1,
  "title":"命题与真假",
  "cards":[{
    "id":"card_001",
    "concept":"命题的定义",
    "points":[
      {"id":"point_001","text":"命题是可以判断真假的陈述句。"},
      {"id":"point_002","text":"假命题也是命题，关键是能否判断真假。"}
    ],
    "example":"“2 是奇数”是假命题，但仍然是命题。",
    "questions":[{
      "id":"question_001",
      "type":"true_false",
      "prompt":"判断：假命题不是命题。"
    }],
    "sources":[{"fileId":"file_001","slides":[1,2]}]
  }]
}
```

生成服务负责把内容拆成一个概念，不能让前端靠截断或缩小到难以阅读来塞进一屏。建议预算：概念标题 24 字内、每要点 45 字内、例子 80 字内、题干 65 字内、解析 90 字内；中文/公式/英文实际排版不同，后端应在生成和校验时约束。页面采用“阅读/作答/反馈”分屏阶段，不同时堆叠所有内容，无内部滚动区域。目标常规桌面和手机视口一屏完成一阶段；大字号、极小窗口时允许自然页面滚动，不能裁掉内容或禁用辅助功能。

questions 可包含 1–2 道题，推荐默认 1 道。题型选择及生成策略属于后端：优先填空、简答、判断。本版不接收或展示选择题；需要保留旧选择题时由后端迁移/重生成，不把选择题强行当成判断题。当前 demo 适配器中的转换仅作用于已有固定样例。

points/questions 的 ID 在卡片版本内唯一；修改内容需更新 revision。渲染真实数据时以 taskId + revision 为组件 key，避免切换版本沿用旧答题状态。单次读取卡片不得包含 correctAnswer、acceptedAnswers、explanation 等可偷看的答案字段；仅在提交后返回解析。

## 提交题目

`POST /api/tasks/{taskId}/interactions`

填空或简答：
```json
{"cardId":"card_001","interactionId":"question_001","answer":{"text":"可以判断真假"}}
```

判断题：
```json
{"cardId":"card_001","interactionId":"question_001","answer":{"value":false}}
```

后端返回：
```json
{
  "questionId":"question_001",
  "correct":false,
  "explanation":"假命题也能判断真假，因此仍是命题。注意第二条知识点。",
  "relatedPointIds":["point_002"],
  "taskStatus":"in_progress"
}
```

答错必须返回至少一个属于当前卡片的 relatedPointId。前端只按稳定 ID 定位，不能按字符串猜测“哪一行”；缺少有效定位时显示提交错误，允许重试，不高亮错误内容。correct、questionId、explanation、relatedPointIds 的基本结构会在前端检查。

简答题语义判断、填空可接受表达、大小写/符号规则、正确答案和知识点关联都由后端负责。不得用前端字符串相等判断真实简答。演示适配器只有有限字符串匹配，用于 UI 验证。

后端保存每次作答，校验题目、卡片、任务版本和用户归属；重复提交不得重复增加进度。任务的全部必要题目通过后返回 taskStatus: completed。前端刷新概览/计划/日历，以后端状态为准。400 数据错误、401 未登录、404 无权限或不存在、409 版本过期、429 限流、5xx 生成/判题失败均不得当作成功。

## 对接入口

- `utils/learning-card-types.ts`：KnowledgeCard、CardQuestion、CardFeedback、SubmitCardAnswer 类型及结构校验。
- `KnowledgePractice`：直接接收后端卡片及异步 submitAnswer 函数。
- `createLearningAnswerSubmitter(taskId, apiBase)`：已提供请求适配函数；尚未用于当前本地演示。部署时配置 API 地址、跨域凭据及 Django 会话 CSRF（或团队选定的认证方案），再实际接通。
- `LearningCards`：兼容现有页面的包装；传入真实 cards 却缺少判题函数时明确报错，不偷偷使用本地判题。
- `tests/learning-cards.test.cjs`：运行 `node --test tests/learning-cards.test.cjs`。

## 责任边界

前端已实现展示阶段、延后展开、提交状态、重试、高亮定位、1–2 题流转及回调。后端待实现一概念生成、内容预算、题型分配、语义判题、解析、关联要点、版本/权限校验及持久化。课件原文仍在当天概览阅读器中展示，知识卡不直接展示 PPT 截图。
