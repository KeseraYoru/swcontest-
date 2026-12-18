import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDemoTaskDetails, demoTaskIds } from "@/utils/demo-task-details";
import { PresentationViewer } from "@/components/application/learning/presentation-viewer";

export function generateStaticParams() { return demoTaskIds.map((taskId) => ({ taskId })); }

async function TaskOverview({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  const details = getDemoTaskDetails(taskId);
  if (!details) notFound();
  const { task, deck, pages } = details;
  return <main className="flex w-full flex-col gap-8 px-4 py-6 sm:px-8">
    <header className="mx-auto w-full max-w-4xl"><h1 className="text-title-3-semibold">{task.title}</h1></header>
    <section aria-label="当天课件"><PresentationViewer pages={pages} /></section>
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-2" aria-labelledby="cards-overview">
      <div className="flex items-center justify-between gap-4"><h2 id="cards-overview" className="text-headline-medium">学习卡片</h2><Link href={`/tasks/${task.id}/practice`} className="rounded-md text-body-2-medium underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">开始练习</Link></div>
      <ol className="divide-y divide-separator-border">{deck.slides.map((card, index) => <li key={card.title} className="flex items-center gap-4 py-3"><span className="text-caption-1-regular text-text-tertiary">{index + 1}</span><h3 className="flex-1 text-body-medium">{card.title}</h3><span className="text-caption-1-regular text-text-secondary">{["简答", "判断", "填空"][index]}</span></li>)}</ol>
    </section>
  </main>;
}

export default function TaskPage({ params }: { params: Promise<{ taskId: string }> }) {
  return <Suspense fallback={<main className="p-8 text-body-regular" role="status">加载当天任务…</main>}><TaskOverview params={params} /></Suspense>;
}
