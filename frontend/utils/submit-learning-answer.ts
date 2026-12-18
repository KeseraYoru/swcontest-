import type { CardFeedback, SubmitCardAnswer } from "@/utils/learning-card-types";

/** Ready for the backend; intentionally not enabled for local prototype fixtures. */
export function createLearningAnswerSubmitter(taskId: string, apiBase = ""): SubmitCardAnswer {
  return async ({ cardId, questionId, answer }, signal) => {
    const response = await fetch(`${apiBase.replace(/\/$/, "")}/api/tasks/${encodeURIComponent(taskId)}/interactions`, {
      method: "POST", signal, credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId, interactionId: questionId, answer: typeof answer === "boolean" ? { value: answer } : { text: answer } }),
    });
    if (!response.ok) throw new Error(response.status === 401 ? "登录已失效，请重新登录。" : "提交失败，请重试。");
    return await response.json() as CardFeedback;
  };
}
