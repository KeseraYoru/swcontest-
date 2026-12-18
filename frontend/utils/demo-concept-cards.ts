import type { CardFeedback, KnowledgeCard, LegacyLearningDeck, SubmitCardAnswer } from "@/utils/learning-card-types";

/** Adapter for prototype fixtures only; the real backend supplies point IDs and grading. */
export function buildDemoConceptCards(deck: LegacyLearningDeck) {
  const solutions = new Map<string, { answer: string | boolean; feedback: Omit<CardFeedback, "correct"> }>();
  const cards: KnowledgeCard[] = deck.slides.map((slide, index) => {
    const id = `card-${index + 1}`;
    const lines = slide.lines.length >= 2 ? slide.lines.slice(0, 3) : [...slide.lines, slide.explanation];
    const points = lines.map((text, position) => ({ id: `${id}-point-${position + 1}`, text }));
    const questionId = `${id}-question-1`;
    const judgment = !slide.fill && slide.answers.length > 1;
    const falseOption = slide.options.findIndex((_, position) => !slide.answers.includes(position));
    const optionIndex = judgment ? falseOption : slide.answers[0];
    const answer = slide.fill ?? (judgment ? false : slide.options[optionIndex]);
    const question = { id: questionId, type: slide.fill ? "fill_blank" as const : judgment ? "true_false" as const : "short_answer" as const, prompt: judgment ? `判断：${slide.options[falseOption]}。` : slide.question };
    const exampleLine = slide.lines.find((line) => /例如|比如|“|A=|p 为真|原命题为真/i.test(line));
    solutions.set(questionId, { answer, feedback: { questionId, explanation: slide.explanation, relatedPointIds: [points[judgment ? Math.min(1, points.length - 1) : 0].id] } });
    return { id, concept: slide.title, points, example: exampleLine ?? (slide.fill ? slide.question.replace(/_{2,}/g, slide.fill) : judgment ? `易混淆说法：${slide.options[falseOption]}。它并不成立。` : `${slide.question} → ${slide.options[optionIndex]}`), questions: [question] };
  });
  const submit: SubmitCardAnswer = async (request, signal) => {
    if (signal.aborted) throw new Error("已取消提交。");
    const solution = solutions.get(request.questionId);
    if (!solution) throw new Error("题目不存在，请重新加载。");
    const normalize = (value: string | boolean) => typeof value === "boolean" ? value : value.trim().replace(/[\s。.!！]/g, "").toLowerCase();
    return { ...solution.feedback, correct: normalize(request.answer) === normalize(solution.answer) };
  };
  return { cards, submit };
}
