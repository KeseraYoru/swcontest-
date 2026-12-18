"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/base/buttons/button";
import { KnowledgePractice } from "@/components/application/learning/learning-cards";
import { buildDemoConceptCards } from "@/utils/demo-concept-cards";



function SampleCards({ level, round }: { level: number; round: number }) {
  const [finished, setFinished] = useState(false);


  const number = round * 2;
  const content = level < 0 ? [
    { title: "什么是命题", body: `能判断真假的陈述句就是命题。例如“${number} 是偶数”是真的，也是一条命题。先判断句子是否在陈述一件事，再判断它有没有确定的真假。`, question: "哪一句可以判断真假？", options: [`${number} 是偶数。`, "请打开书。", "你好吗？"] },
    { title: "命题不一定是真的", body: `“${number} 是奇数”虽然是假的，但我们能判断它是假的，所以它仍然是命题。疑问句和命令句没有这样的真假。`, question: "选择所有命题。", options: [`${number} 是偶数。`, `${number} 是奇数。`, "请坐下。"] },
    { title: "先记住一个关键词", body: "判断命题时，要关注句子是否有确定的真假，而不是它是不是正确的。", question: "命题必须可以判断 ____。", options: [] },
  ] : level > 0 ? [
    { title: "从自然语言到逻辑表达", body: "设 p、q 为命题，蕴含 p → q 仅在 p 真且 q 假时为假。等价变形 p → q ≡ ¬p ∨ q 可以把蕴含消去。", question: `第 ${round} 轮：哪个表达式与 p → q 等价？`, options: ["¬p ∨ q", "p ∧ q", "p ∨ ¬q"] },
    { title: "识别等价变形", body: "逆否命题 ¬q → ¬p 与原命题等价；逆命题 q → p 一般不与原命题等价。用真值表验证比凭语感判断更可靠。", question: "哪些表达式与 p → q 等价？", options: ["¬q → ¬p", "¬p ∨ q", "q → p"] },
    { title: "组合推理", body: "对 p → q 和 q → r，可通过假言三段论推出 p → r。尝试先写出每一步使用的前提。", question: "由 p → q 和 q → r，补全 p → ____。", options: [] },
  ] : [
    { title: "命题与真假", body: `命题是可以判断真假的陈述句。“${number} 是偶数”与“${number} 是奇数”都是命题，它们的真值不同。`, question: "哪一个是命题？", options: [`${number} 是偶数。`, "请打开书。", "你理解了吗？"] },
    { title: "合取与析取", body: "p ∧ q 表示 p 和 q 都成立；p ∨ q 表示至少一个成立。可以用真值表检查复合命题。", question: "哪些说法正确？", options: ["p ∧ q 为真时，p、q 都真", "p ∨ q 为真时，至少一个真", "p ∨ q 为真时，p、q 必须都真"] },
    { title: "否定一个命题", body: "¬p 表示对 p 的否定。原命题为真时，否定为假；原命题为假时，否定为真。", question: "p 为真时，¬p 为 ____。", options: [] },
  ];

  const demo = buildDemoConceptCards({ title: "样卡试读", slides: content.map((card, index) => ({
    title: card.title,
    lines: card.body.split("。").filter(Boolean).slice(0, 3).map((line) => `${line}。`),
    question: card.question,
    options: card.options,
    answers: index === 1 ? [0, 1] : index === 0 ? [0] : [],
    explanation: card.body,
    fill: index === 2 ? level < 0 ? "真假" : level > 0 ? "r" : "假" : undefined,
  })) });
  if (finished) return <p className="text-body-regular">三张样卡已读完。</p>;
  return <KnowledgePractice title="样卡试读" cards={demo.cards} submitAnswer={demo.submit} onComplete={() => {}} onFinish={() => setFinished(true)} embedded />;
}
/** Prototype only. Replace local transitions with the versioned calibration API. */
export function SampleCalibration({ title, onEdit }: { title: string; onEdit: () => void }) {
  const [round, setRound] = useState(1);
  const [level, setLevel] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState("");

  function rate(rating: "too_hard" | "suitable" | "too_easy") {
    if (rating === "suitable") { setAccepted(true); setMessage("已确认适合。"); return; }
    setLevel((previous) => previous + (rating === "too_hard" ? -1 : 1));
    setRound((previous) => previous + 1);
    setMessage(rating === "too_hard" ? "已更新这一轮样卡，增加基础解释。" : "已更新这一轮样卡，增加推理难度。");
  }

  return <section className="mx-auto flex w-full max-w-3xl flex-col gap-6" aria-labelledby="sample-title">
    <div className="flex flex-col gap-2"><h2 id="sample-title" className="text-title-2-medium">{title} · 试读</h2><p className="text-body-2-regular text-text-secondary">第 {round} 轮 · 试读 3 张后，评价整体难度。</p></div>
    <SampleCards key={round} level={level} round={round} />
    <p role="status" className="text-body-2-regular text-text-secondary">{message}</p>
    {!accepted ? <div className="flex flex-wrap gap-3" role="group" aria-label="本轮样卡难度反馈"><Button variant="secondary" onClick={() => rate("too_hard")}>太难了</Button><Button variant="secondary" onClick={() => rate("suitable")}>适合</Button><Button variant="secondary" onClick={() => rate("too_easy")}>太简单</Button></div> : <p className="rounded-xl bg-background-secondary-default p-4 text-body-regular">难度已确认。</p>}
    <div className="flex flex-wrap gap-4 text-body-2-regular"><Button variant="secondary" onClick={onEdit}>修改上传设置</Button>{accepted && <Link href="/plans" className="self-center rounded-md underline outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">查看我的计划</Link>}</div>
  </section>;
}
