import type { LegacyLearningDeck } from "@/utils/learning-card-types";

export const legacyDemoDecks: LegacyLearningDeck[] = [
  { title: "认识网页的结构", slides: [
    { title: "HTML：描述内容与结构", lines: ["h1 — 一级标题", "p — 段落", "button — 按钮"], question: "哪个标签表示一级标题？", options: ["<p>", "<h1>", "<button>"], answers: [1], explanation: "h1 表示一级标题，帮助表达页面的内容层级。" },
    { title: "结构与外观，各有分工", lines: ["HTML 描述页面中有什么", "CSS 控制内容长什么样", "标签有含义，不只是视觉效果"], question: "哪些说法是正确的？", options: ["HTML 可以描述段落和标题", "CSS 可以控制文字颜色", "h1 只能用一种固定字号"], answers: [0, 1], explanation: "HTML 描述结构，CSS 控制外观；标题的字号可以通过 CSS 调整。" },
    { title: "React 中的页面结构", lines: ["JSX 让代码中可以表达页面结构", "className 指定 CSS 类名", "例如：<h1 className=\"title\">Hello</h1>"], question: "React 中用哪个属性指定 CSS 类名？", options: [], answers: [], explanation: "JSX 中用 className 指定 CSS 类名，普通 HTML 中则使用 class。", fill: "className" },
  ] },
  { title: "理解 CSS 如何控制外观", slides: [
    { title: "CSS：让内容拥有外观", lines: ["颜色、间距、圆角和排版", "样式可以通过类名复用", "结构与样式共同组成界面"], question: "想调整文字颜色，应该修改什么？", options: ["CSS 样式", "文件编号", "任务日期"], answers: [0], explanation: "文字颜色属于外观，由 CSS 控制。" },
    { title: "按钮可以调整哪些外观？", lines: ["高度和内边距", "边框和圆角", "背景色和文字颜色"], question: "下面哪些属于 CSS 控制的外观？", options: ["按钮圆角", "文字颜色", "数据库中的任务编号"], answers: [0, 1], explanation: "圆角和颜色是样式；数据库中的编号属于数据。" },
    { title: "项目中的样式入口", lines: ["styles/globals.css 是全局样式入口", "theme.css 定义主题变量", "typography.css 定义文字排版"], question: "本项目全局样式入口的文件名是 ____（包含扩展名）。", options: [], answers: [], explanation: "globals.css 引入 Tailwind、主题和排版规则。", fill: "globals.css" },
  ] },
  { title: "理解 React 组件", slides: [
    { title: "组件：组织界面的单元", lines: ["一个按钮可以是组件", "一张学习卡片也可以是组件", "组件可以组合成完整页面"], question: "React 组件主要用来做什么？", options: ["组织可复用的界面", "只能保存文件", "只能显示图片"], answers: [0], explanation: "组件把界面及其相关行为组织成可组合、可复用的单元。" },
    { title: "组件可以包含什么？", lines: ["JSX 页面结构", "样式和属性", "状态与交互逻辑"], question: "组件可以包含哪些内容？", options: ["页面结构", "交互逻辑", "必须包含一个数据库"], answers: [0, 1], explanation: "组件可以包含结构和交互，并不要求连接数据库。" },
    { title: "用状态响应交互", lines: ["useState 保存组件状态", "用户选择答案时更新状态", "React 据此更新界面"], question: "保存组件状态的 Hook 是 ____。", options: [], answers: [], explanation: "useState 用于保存状态，状态更新后 React 会重新渲染相关界面。", fill: "useState" },
  ] },
];

