import { demoPlans } from "@/utils/demo-plans";
import { demoHomePlan, demoHomeTasks } from "@/utils/demo-home-tasks";
import { legacyDemoDecks } from "@/utils/demo-legacy-learning";
import type { LearningDeck } from "@/components/application/learning/learning-cards";

const decks: Record<string, LearningDeck["slides"]> = {
  d1: [
    { title: "命题的真假", lines: ["命题是能够判断真假的陈述句。", "“2 是偶数”是真命题；“2 是奇数”是假命题。", "疑问句与祈使句不是命题。"], question: "哪一个句子是命题？", options: ["请打开书。", "2 是偶数。", "你好吗？"], answers: [1], explanation: "“2 是偶数”有确定的真假，因此是命题。" },
    { title: "合取与析取", lines: ["p ∧ q 只有在 p、q 都真时为真。", "p ∨ q 只要至少一个为真就为真。"], question: "选择正确说法。", options: ["p ∧ q 为真时两者都真", "p ∨ q 为真时至少一个真", "p ∨ q 为真时两者都真"], answers: [0, 1], explanation: "合取要求同时成立；析取只要求至少一个成立。" },
    { title: "否定", lines: ["¬p 与 p 的真值相反。", "原命题为真时，否定为假。"], question: "p 为真时，¬p 为____。", options: [], answers: [], fill: "假", explanation: "否定把真变为假，把假变为真。" },
  ],
  d2: [
    { title: "集合的交集", lines: ["A ∩ B 由同时属于 A 和 B 的元素组成。", "A={1,2}，B={2,3}，则 A ∩ B={2}。"], question: "A={1,2}，B={2,3}，交集是什么？", options: ["{1,2,3}", "{2}", "{1,3}"], answers: [1], explanation: "只有 2 同时属于两个集合。" },
    { title: "并集与交集", lines: ["并集包含至少属于一个集合的元素。", "交集包含同时属于两个集合的元素。"], question: "哪些等式总成立？", options: ["A ∩ A = A", "A ∪ A = A", "A ∩ B = A ∪ B"], answers: [0, 1], explanation: "集合与自身求交或求并都不改变它；交与并一般不同。" },
    { title: "关系的自反性", lines: ["A 上的关系 R 自反，指每个 a∈A 都满足 (a,a)∈R。", "例如整数上的相等关系具有自反性。"], question: "每个元素都与自身有关系，称为____性。", options: [], answers: [], fill: "自反", explanation: "自反性描述每个元素与自身的关系。" },
  ],
  d3: [
    { title: "蕴含的等价变形", lines: ["p → q 等价于 ¬p ∨ q。", "只有 p 真、q 假时，蕴含为假。"], question: "哪个表达式等价于 p → q？", options: ["¬p ∨ q", "p ∧ q", "p ∨ ¬q"], answers: [0], explanation: "通过真值表可以验证 p → q 与 ¬p ∨ q 等价。" },
    { title: "检查基础概念", lines: ["复习时要区分命题真假和是否为命题。", "集合运算要关注元素归属。"], question: "哪些说法正确？", options: ["假命题也是命题", "A ∩ A = A", "所有疑问句都是命题"], answers: [0, 1], explanation: "命题可以为假；疑问句不具有确定真值。" },
    { title: "逆否命题", lines: ["p → q 的逆否命题为 ¬q → ¬p。", "原命题与逆否命题等价。"], question: "¬q → ¬p 是 p → q 的____命题。", options: [], answers: [], fill: "逆否", explanation: "同时交换前后件并否定，得到逆否命题。" },
  ],
  e1: [
    { title: "寻找主旨", lines: ["先看标题，再关注段落首尾句。", "主题句概括段落中心，例子通常用于支撑它。"], question: "寻找段落主旨时，优先关注什么？", options: ["每个标点", "首尾句与重复关键词", "所有数字"], answers: [1], explanation: "首尾句与反复出现的关键词常提供主旨线索。" },
    { title: "识别重点信息", lines: ["转折词可能引出作者真正强调的内容。", "归纳时区分观点与支持它的例子。"], question: "哪些阅读策略有帮助？", options: ["关注 however 后的内容", "区分例子与观点", "只读第一个单词"], answers: [0, 1], explanation: "转折和观点结构都能帮助归纳主旨。" },
    { title: "转折信号", lines: ["However 表示“然而”，常引出转折。"], question: "表示“然而”的单词是____。", options: [], answers: [], fill: "however", explanation: "However 是常见的转折连接词。" },
  ],
  e2: [
    { title: "用上下文猜词", lines: ["定义、例子和同义表达可以解释生词。", "猜出词义后要代回原句验证。"], question: "遇到生词，首先可以怎么做？", options: ["结合上下文线索", "随意猜测", "忽略整段"], answers: [0], explanation: "上下文提供词义范围和逻辑线索。" },
    { title: "词义线索", lines: ["For example 常引出例子。", "转折关系可能指向相反含义。"], question: "哪些可以帮助猜词？", options: ["后面的例子", "附近的定义", "单词在页面上的颜色"], answers: [0, 1], explanation: "例子与定义提供语义证据，文字颜色通常不能。" },
    { title: "验证猜测", lines: ["把猜测的词义代回原句，检查意思是否通顺。"], question: "For ____ 表示“例如”。", options: [], answers: [], fill: "example", explanation: "For example 用于引出例子。" },
  ],
  e3: [
    { title: "限时阅读", lines: ["先明确题目，再定位文章中的证据。", "避免在一道题上耗尽所有时间。"], question: "做阅读题最可靠的依据是什么？", options: ["选项长度", "文章中的证据", "个人喜好"], answers: [1], explanation: "答案应有文本证据支持。" },
    { title: "复盘错题", lines: ["区分词汇问题、定位问题和推理问题。", "记录出错原因，而不只是记住选项。"], question: "哪些复盘方法有效？", options: ["标出支持答案的原句", "分析错误原因", "只背选项字母"], answers: [0, 1], explanation: "证据与错误原因帮助建立可迁移的解题方法。" },
    { title: "定位关键词", lines: ["扫描文章寻找具体信息，这种读法称为 scanning。"], question: "寻找具体信息的扫描读法是____。", options: [], answers: [], fill: "scanning", explanation: "Scanning 用于快速寻找具体信息。" },
  ],
};

export function getDemoTaskDetails(taskId: string) {
  const plan = [...demoPlans, demoHomePlan].find((item) => item.tasks.some((task) => task.id === taskId));
  const task = plan?.tasks.find((item) => item.id === taskId);
  const homeIndex = demoHomeTasks.findIndex((item) => item.id === taskId);
  const slides = homeIndex >= 0 ? legacyDemoDecks[homeIndex].slides : decks[taskId];
  if (!plan || !task || !slides) return null;
  const deck: LearningDeck = { title: task.title, slides };
  const fileName = task.source.split(" · ")[0];
  return { task, planTitle: plan.title, subject: plan.subject, minutes: plan.minutes, deck,
    // Prototype excerpts, not text extracted from the user's uploaded PPTX.
    pages: deck.slides.map((card, index) => ({ id: `${taskId}-page-${index + 1}`, page: Number(task.source.match(/第 (\d+)/)?.[1] ?? 1) + index, fileName, title: card.title, text: card.lines.join("\n"), imageUrl: null as string | null })),
  };
}

export const demoTaskIds = [...demoPlans, demoHomePlan].flatMap((plan) => plan.tasks.map((task) => task.id));
