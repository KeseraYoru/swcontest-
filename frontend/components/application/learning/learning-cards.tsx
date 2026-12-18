"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Radio, RadioGroup } from "@/components/base/radio/radio";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { legacyDemoDecks } from "@/utils/demo-legacy-learning";
import { buildDemoConceptCards } from "@/utils/demo-concept-cards";
import { validateKnowledgeCards, type CardFeedback, type KnowledgeCard, type LegacyLearningDeck, type SubmitCardAnswer } from "@/utils/learning-card-types";

export type LearningDeck = LegacyLearningDeck;

/** Backend-ready presentation. Answers and explanations arrive only after submission. */
export function KnowledgePractice({ title, cards, submitAnswer, onComplete, onFinish, alreadyCompleted = false, embedded = false, allowLocalCompletion = false }: {
  title: string; cards: KnowledgeCard[]; submitAnswer: SubmitCardAnswer;
  onComplete: () => void; onFinish: () => void; alreadyCompleted?: boolean; embedded?: boolean; allowLocalCompletion?: boolean;
}) {
  const [cardIndex, setCardIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [stage, setStage] = useState<"reading" | "answering" | "feedback">("reading");
  const [answer, setAnswer] = useState<string | boolean>("");
  const [feedback, setFeedback] = useState<CardFeedback | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const completed = useRef(new Set<string>());
  const notified = useRef(false);
  const busy = useRef(false);
  const request = useRef<AbortController | null>(null);
  const points = useRef<Record<string, HTMLLIElement | null>>({});
  const input = useRef<HTMLInputElement>(null);
  const prompt = useRef<HTMLHeadingElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => { request.current?.abort(); }, []);

  const invalid = validateKnowledgeCards(cards);
  const card = cards?.[cardIndex];
  const question = card?.questions[questionIndex];
  if (invalid || !card || !question) return <p role="alert" className="text-body-regular text-text-error-primary">{invalid ?? "无法读取这张卡片。"}</p>;
  const related = new Set(feedback?.relatedPointIds ?? []);
  const ready = typeof answer === "boolean" || answer.trim().length > 0;

  async function submit() {
    if (busy.current || !ready) return;
    busy.current = true;
    setPending(true);
    setError("");
    const controller = new AbortController();
    request.current = controller;
    try {
      const result = await submitAnswer({ cardId: card.id, questionId: question.id, answer }, controller.signal);
      if (controller.signal.aborted) return;
      if (result.questionId !== question.id || typeof result.correct !== "boolean" || !result.explanation?.trim() || !Array.isArray(result.relatedPointIds)) throw new Error("判题结果不完整，请重新提交。");
      const validPointIds = result.relatedPointIds.filter((id) => card.points.some((point) => point.id === id));
      if (!result.correct && !validPointIds.length) throw new Error("判题结果缺少知识点定位，请重新提交。");
      setFeedback({ ...result, relatedPointIds: validPointIds });
      setStage("feedback");
      if (result.correct) {
        completed.current.add(`${card.id}/${question.id}`);
        if (completed.current.size === cards.reduce((sum, item) => sum + item.questions.length, 0) && !notified.current) {
          notified.current = true;
          if (!alreadyCompleted && (allowLocalCompletion || result.taskStatus === "completed")) onComplete();
        }
      }
      requestAnimationFrame(() => {
        if (controller.signal.aborted) return;
        if (!result.correct && validPointIds.length) points.current[validPointIds[0]]?.focus({ preventScroll: true });
        else prompt.current?.focus({ preventScroll: true });
      });
    } catch (caught) {
      if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : "提交失败，请重试。");
    } finally {
      busy.current = false;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  function advance() {
    setFeedback(null); setError(""); setAnswer("");
    if (!feedback?.correct) { setStage("answering"); requestAnimationFrame(() => input.current?.focus({ preventScroll: true })); return; }
    if (questionIndex + 1 < card.questions.length) {
      setQuestionIndex((value) => value + 1); setStage("answering");
      requestAnimationFrame(() => prompt.current?.focus({ preventScroll: true }));
    } else if (cardIndex + 1 < cards.length) {
      setCardIndex((value) => value + 1); setQuestionIndex(0); setStage("reading");
      requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    } else onFinish();
  }

  return <section data-learning-view={embedded ? undefined : true} className="mx-auto flex w-full max-w-2xl flex-col gap-3" aria-labelledby="learning-title">
    <div className="flex items-center justify-between gap-3"><h1 id="learning-title" className="text-body-2-medium">{title}</h1><span className="shrink-0 text-caption-1-regular text-text-secondary">{cardIndex + 1} / {cards.length}</span></div>
    <article className="flex flex-col gap-4 rounded-3xl border border-border-button-default p-5 sm:p-6">
      <h2 ref={heading} tabIndex={-1} className="text-title-3-semibold outline-none">{card.concept}</h2>
      {stage !== "answering" && <div className="flex flex-col gap-3">
        <ul className="flex flex-col gap-2">{card.points.map((point) => {
          const highlighted = stage === "feedback" && related.has(point.id);
          return <li key={point.id} ref={(element) => { points.current[point.id] = element; }} tabIndex={-1} data-highlighted={highlighted ? "true" : undefined} aria-label={highlighted ? `对应知识点：${point.text}` : undefined} className={cx("rounded-md border-s-2 border-transparent px-3 py-2 text-body-2-regular outline-none", highlighted && "border-text-primary bg-background-secondary-default text-text-primary", !highlighted && "text-text-secondary")}>
            {point.text}
          </li>;
        })}</ul>
        {stage === "reading" && <div className="rounded-xl bg-background-secondary-default px-4 py-3"><p className="text-caption-1-medium text-text-secondary">例子</p><p className="mt-1 text-body-2-regular">{card.example}</p></div>}
      </div>}
      {stage === "reading" ? <div className="flex justify-end"><Button variant="secondary" onClick={() => { setStage("answering"); requestAnimationFrame(() => { if (question.type === "true_false") prompt.current?.focus({ preventScroll: true }); else input.current?.focus({ preventScroll: true }); }); }}>开始作答</Button></div> : <form className="flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); if (stage === "feedback") advance(); else void submit(); }}>
        <div className="flex flex-col gap-2"><span className="text-caption-1-regular text-text-secondary">{{ fill_blank: "填空", short_answer: "简答", true_false: "判断" }[question.type]}{card.questions.length > 1 ? ` · ${questionIndex + 1}/${card.questions.length}` : ""}</span><h3 ref={prompt} tabIndex={-1} id="card-question" className="text-headline-medium outline-none">{question.prompt}</h3></div>
        {stage === "answering" && (question.type === "true_false" ? <RadioGroup aria-labelledby="card-question" value={typeof answer === "boolean" ? String(answer) : ""} onChange={(value) => setAnswer(value === "true")} isDisabled={pending} className="flex-row gap-6"><Radio value="true">正确</Radio><Radio value="false">错误</Radio></RadioGroup> : <Input ref={input} aria-labelledby="card-question" value={typeof answer === "string" ? answer : ""} onChange={setAnswer} maxLength={question.type === "short_answer" ? 160 : 80} isDisabled={pending} placeholder={question.type === "short_answer" ? "用一两句话回答" : "输入答案"} />)}
        {stage === "feedback" && feedback && <div role="status" className="flex flex-col gap-2"><p className="text-body-2-medium">{feedback.correct ? "回答正确" : "再看一下标出的知识点"}</p><p className="text-body-2-regular text-text-secondary">{feedback.explanation}</p></div>}
        {error && <p role="alert" className="text-body-2-regular text-text-error-primary">{error}</p>}
        <div className="flex justify-end"><Button variant="secondary" type="submit" disabled={pending || (stage === "answering" && !ready)}>{pending ? "提交中…" : stage === "answering" ? "提交" : !feedback?.correct ? "再试一次" : questionIndex + 1 < card.questions.length ? "下一题" : cardIndex + 1 < cards.length ? "下一张" : "完成"}</Button></div>
      </form>}
    </article>
  </section>;
}

export function LearningCards({ taskIndex = 0, deck, cards, submitAnswer, alreadyCompleted, onComplete, onBack }: {
  taskIndex?: number; deck?: LearningDeck; cards?: KnowledgeCard[]; submitAnswer?: SubmitCardAnswer;
  alreadyCompleted: boolean; onComplete: () => void; onBack: () => void;
}) {
  const source = deck ?? legacyDemoDecks[taskIndex];
  const demo = useMemo(() => buildDemoConceptCards(source), [source]);
  if (cards && !submitAnswer) return <p role="alert" className="text-body-regular text-text-error-primary">判题服务未连接，请稍后重试。</p>;
  return <KnowledgePractice title={source.title} cards={cards ?? demo.cards} submitAnswer={submitAnswer ?? demo.submit} onComplete={onComplete} onFinish={onBack} alreadyCompleted={alreadyCompleted} allowLocalCompletion={!cards} />;
}
