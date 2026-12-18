import { Suspense } from "react";
import { notFound } from "next/navigation";
import { demoTaskIds, getDemoTaskDetails } from "@/utils/demo-task-details";
import { TaskPractice } from "@/components/application/learning/task-practice";

export function generateStaticParams() { return demoTaskIds.map((taskId) => ({ taskId })); }

async function Practice({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  const details = getDemoTaskDetails(taskId);
  if (!details) notFound();
  return <TaskPractice taskId={taskId} deck={details.deck} />;
}

export default function PracticePage({ params }: { params: Promise<{ taskId: string }> }) {
  return <Suspense fallback={<main data-learning-view role="status" className="p-8 text-body-regular">加载学习卡片…</main>}><Practice params={params} /></Suspense>;
}
