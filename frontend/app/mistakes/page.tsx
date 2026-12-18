"use client";

import { useState } from "react";
import { Accordion, AccordionItem } from "@/components/base/accordion/accordion";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { cx } from "@/utils/cx";

type Mistake = {
  id: string; subject: string; type: "单选" | "多选" | "填空";
  question: string; options: string[]; correct: string[];
  previous: string; source: string; explanation: string;
};

const examples: Mistake[] = [
  { id: "m1", subject: "离散数学", type: "单选", question: "下列哪个句子是命题？", options: ["请打开书本。", "2 是偶数。", "你理解了吗？"], correct: ["1"], previous: "你理解了吗？", source: "离散数学期末复习 / 第一章.pptx · 第 3 页", explanation: "命题是能够判断真假的陈述句。“2 是偶数”可以判断真假；祈使句和疑问句不是命题。" },
  { id: "m2", subject: "网页开发", type: "多选", question: "哪些说法是正确的？", options: ["HTML 描述内容与结构", "CSS 控制外观", "h1 的字号不能修改"], correct: ["0", "1"], previous: "HTML 描述内容与结构；h1 的字号不能修改", source: "网页开发基础 / HTML.pptx · 第 5 页", explanation: "HTML 描述内容与结构，CSS 控制颜色、字号和间距。h1 表达标题层级，字号可以调整。" },
  { id: "m3", subject: "网页开发", type: "填空", question: "React 中用于指定 CSS 类名的属性是 ____。", options: [], correct: ["className"], previous: "class", source: "网页开发基础 / React.pptx · 第 2 页", explanation: "JSX 使用 className 指定 CSS 类名；普通 HTML 使用 class。注意 className 中的大写 N。" },
  { id: "m4", subject: "英语", type: "单选", question: "She ____ to school every day.", options: ["go", "goes", "going"], correct: ["1"], previous: "go", source: "英语期末复习 / Grammar.pptx · 第 7 页", explanation: "一般现在时中，主语 She 是第三人称单数，因此使用 goes。" },
];

function MistakeReview({ item, mastered, onMastered }: { item: Mistake; mastered: boolean; onMastered: (correct: boolean) => void }) {
  const [answer, setAnswer] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const ready = item.type === "填空" ? Boolean(text.trim()) : answer.length > 0;
  function submit() {
    const correct = item.type === "填空" ? text.trim() === item.correct[0] : answer.length === item.correct.length && item.correct.every((value) => answer.includes(value));
    setResult(correct ? "correct" : "wrong");
    onMastered(correct);
  }
  return <div className="flex flex-col gap-5 pt-3">
    <p className="text-caption-1-regular text-text-secondary">{item.source}</p>
    <p className="text-body-2-regular text-text-secondary">上次作答：{item.previous}</p>
    <form className="flex flex-col items-start gap-5" onSubmit={(event) => { event.preventDefault(); submit(); }}>
      {item.type === "单选" && <RadioGroup aria-label={item.question} value={answer[0] ?? ""} onChange={(value) => { setAnswer([value]); setResult(null); }} className="flex flex-col gap-4">{item.options.map((option, index) => <Radio key={option} value={String(index)}>{option}</Radio>)}</RadioGroup>}
      {item.type === "多选" && <fieldset aria-label={item.question} className="flex flex-col gap-4">{item.options.map((option, index) => <Checkbox key={option} isSelected={answer.includes(String(index))} onChange={(checked) => { setAnswer((previous) => checked ? [...previous, String(index)] : previous.filter((value) => value !== String(index))); setResult(null); }}>{option}</Checkbox>)}</fieldset>}
      {item.type === "填空" && <Input aria-label={item.question} placeholder="输入答案" value={text} onChange={(value) => { setText(value); setResult(null); }} />}
      <div className="flex flex-wrap gap-3"><Button type="submit" variant="secondary" disabled={!ready}>提交</Button><Button variant="secondary" onClick={() => setShowExplanation((value) => !value)}>{showExplanation ? "收起解析" : "查看解析"}</Button></div>
      {result && <p role="status" className="text-body-2-medium">{result === "correct" ? "回答正确，已掌握。" : "再试一次。"}</p>}
    </form>
    {(showExplanation || result === "correct") && <div className="flex flex-col gap-2 rounded-xl bg-background-secondary-default p-4"><p className="text-body-medium">正确答案：{item.type === "填空" ? item.correct[0] : item.correct.map((value) => item.options[Number(value)]).join("；")}</p><p className="text-body-regular text-text-secondary">{item.explanation}</p></div>}
    {mastered && <p className="text-caption-1-regular text-text-tertiary">这道题仍保留在错题本中。</p>}
  </div>;
}

export default function MistakesPage() {
  const [subject, setSubject] = useState("全部科目");
  const [status, setStatus] = useState("全部");
  const [mastered, setMastered] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const filtered = examples.filter((item) => (subject === "全部科目" || subject === item.subject) && (status === "全部" || (status === "已掌握" ? mastered.includes(item.id) : !mastered.includes(item.id))) && `${item.question} ${item.source}`.toLowerCase().includes(query.trim().toLowerCase()));

  return <main className="mx-auto flex w-full max-w-5xl flex-col gap-7 px-6 py-10 sm:px-10 sm:py-14">
    <div className="flex items-baseline justify-between gap-4"><h1 className="text-title-1-medium">错题本</h1><span className="text-body-2-regular text-text-secondary">{examples.length - mastered.length} 待复习 · {mastered.length} 已掌握</span></div>
    
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="科目筛选" className="flex flex-wrap gap-2">{["全部科目", ...new Set(examples.map((item) => item.subject))].map((value) => <Button key={value} variant="secondary" aria-pressed={subject === value} className={cx(subject === value && "border-text-primary bg-background-secondary-default")} onClick={() => setSubject(value)}>{value}</Button>)}</div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div role="group" aria-label="掌握状态筛选" className="flex shrink-0 gap-2">{["全部", "待复习", "已掌握"].map((value) => <Button key={value} variant="secondary" aria-pressed={status === value} className={cx(status === value && "border-text-primary bg-background-secondary-default")} onClick={() => setStatus(value)}>{value}</Button>)}</div><Input aria-label="搜索错题或课件" placeholder="搜索题目或课件" value={query} onChange={setQuery} className="sm:max-w-xs" /></div>
    </div>
    <p role="status" className="text-caption-1-regular text-text-secondary">{filtered.length} 道题</p>
    {filtered.length ? <Accordion variant="separated" allowsMultipleExpanded>{filtered.map((item) => <AccordionItem key={item.id} id={item.id} className="rounded-3xl" title={item.question} description={`${item.subject} · ${item.type} · ${mastered.includes(item.id) ? "已掌握" : "待复习"}`}><MistakeReview item={item} mastered={mastered.includes(item.id)} onMastered={(correct) => setMastered((previous) => correct ? [...new Set([...previous, item.id])] : previous.filter((id) => id !== item.id))} /></AccordionItem>)}</Accordion> : <p className="rounded-3xl border border-border-button-default p-8 text-body-regular text-text-secondary">没有符合条件的错题。</p>}
  </main>;
}
