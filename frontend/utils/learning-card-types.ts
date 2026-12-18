/** Public backend payload: no correct answer or explanation before submission. */
export type CardQuestion = {
  id: string;
  type: "fill_blank" | "short_answer" | "true_false";
  prompt: string;
};
export type KnowledgeCard = {
  id: string;
  concept: string;
  points: { id: string; text: string }[];
  example: string;
  questions: CardQuestion[];
};
export type CardFeedback = {
  questionId: string;
  correct: boolean;
  explanation: string;
  relatedPointIds: string[];
  taskStatus?: "not_started" | "in_progress" | "completed";
};
export type SubmitCardAnswer = (request: {
  cardId: string;
  questionId: string;
  answer: string | boolean;
}, signal: AbortSignal) => Promise<CardFeedback>;

/** Existing local fixtures; never use this answer-bearing shape as the API payload. */
export type LegacyLearningDeck = {
  title: string;
  slides: { title: string; lines: string[]; question: string; options: string[]; answers: number[]; explanation: string; fill?: string }[];
};

export function validateKnowledgeCards(cards: KnowledgeCard[]) {
  if (!Array.isArray(cards) || !cards.length) return "暂无学习卡片。";
  const ids = new Set<string>();
  for (const card of cards) {
    if (!card || !card.id || ids.has(card.id) || typeof card.concept !== "string" || !card.concept.trim()) return "学习卡片数据不完整，请重新加载。";
    ids.add(card.id);
    if (!Array.isArray(card.points) || !Array.isArray(card.questions) || card.points.length < 2 || card.points.length > 3 || typeof card.example !== "string" || !card.example.trim() || card.questions.length < 1 || card.questions.length > 2) return "卡片结构不符合要求，请重新加载。";
    if (new Set(card.points.map((point) => point?.id)).size !== card.points.length || card.points.some((point) => !point?.id || typeof point.text !== "string" || !point.text.trim())) return "知识点标识不完整，请重新加载。";
    if (new Set(card.questions.map((question) => question?.id)).size !== card.questions.length || card.questions.some((question) => !question?.id || typeof question.prompt !== "string" || !question.prompt.trim() || !["fill_blank", "short_answer", "true_false"].includes(question.type))) return "题目数据不完整，请重新加载。";
  }
  return null;
}
