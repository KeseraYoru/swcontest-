"use client";

import { useRouter } from "next/navigation";
import { LearningCards, type LearningDeck } from "@/components/application/learning/learning-cards";
import { completeTask } from "@/utils/task-completion";

export function TaskPractice({ taskId, deck }: { taskId: string; deck: LearningDeck }) {
  const router = useRouter();
  return <main className="mx-auto w-full max-w-6xl px-6 py-8 sm:px-10"><LearningCards deck={deck} alreadyCompleted={false} onComplete={() => completeTask(taskId)} onBack={() => router.push(`/tasks/${taskId}`)} /></main>;
}
