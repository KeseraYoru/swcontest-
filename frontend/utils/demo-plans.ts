// Shared prototype fixtures; replace with backend responses.
export const demoPlans = [
  { id: "discrete", title: "离散数学期末复习", subject: "离散数学", deadline: "2026-12-22", exam: "2026-12-23", time: "09:00–11:00", minutes: 30, tasks: [
    { id: "d1", date: "2026-12-16", title: "命题与逻辑连接词", source: "第一章.pptx · 第 1–8 页", done: true, reading: "命题是可以判断真假的陈述句。先理解否定、合取和析取，再练习用真值表判断复合命题。" },
    { id: "d2", date: "2026-12-17", title: "集合运算与关系", source: "第二章.pptx · 第 1–12 页", done: false, reading: "集合的并、交和补描述元素之间的归属关系。阅读后，用两个小集合分别计算并集和交集。" },
    { id: "d3", date: "2026-12-22", title: "综合复习与错题回顾", source: "第三章.pptx · 第 6–16 页", done: false, reading: "回顾前面章节，整理不熟悉的定义，再完成综合互动，检验知识之间的联系。" },
  ] },
  { id: "english", title: "英语阅读考前训练", subject: "英语", deadline: "2026-12-25", exam: "2026-12-26", time: "14:00–16:00", minutes: 20, tasks: [
    { id: "e1", date: "2026-12-16", title: "定位主题句与段落主旨", source: "阅读技巧.pptx · 第 1–10 页", done: false, reading: "先浏览标题和段落首尾句，再根据关键词归纳中心意思。注意转折词之后的重点信息。" },
    { id: "e2", date: "2026-12-18", title: "推断词义与上下文线索", source: "阅读技巧.pptx · 第 11–20 页", done: false, reading: "遇到生词时，结合定义、例子、同义表达和转折关系推断词义，再回到原句验证。" },
    { id: "e3", date: "2026-12-25", title: "限时阅读与复盘", source: "模拟练习.pptx · 第 1–8 页", done: false, reading: "先完成一轮限时阅读，再检查定位依据。复盘时区分词汇问题和推理问题。" },
  ] },
];
