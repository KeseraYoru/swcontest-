"use client";

import { useRouter } from "next/navigation";
import { RiArrowRightLine, RiCheckLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { demoHomeTasks as tasks } from "@/utils/demo-home-tasks";
import { useCompletedTasks } from "@/utils/task-completion";
export default function Home() {
  const router = useRouter();
  const completedIds = useCompletedTasks();
  const completed = tasks.flatMap((task, index) => completedIds.includes(task.id) ? [index] : []);
  const nextTask = tasks.findIndex((_, index) => !completed.includes(index));

  function openTask(index: number) {
    const task = tasks[index];
    if (task) router.push(`/tasks/${task.id}`);
  }
  return (
    <div className="min-h-screen bg-background-full text-text-primary">

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10 sm:px-10 sm:py-16">
          <>
            <section className="flex flex-col items-start gap-5" aria-labelledby="welcome-title">
              <p className="text-caption-1-semibold text-text-secondary">TODAY / 今日学习</p>
              <h1 id="welcome-title" className="text-title-1-medium sm:text-display-2-medium">今天，也进步一点。</h1>
              <p className="max-w-xl text-body-regular text-text-secondary">把一份课件，变成每天可以完成的小目标。你的今日计划已经准备好了。</p>
              <Button variant="secondary" trailingIcon={RiArrowRightLine} disabled={nextTask === -1} onClick={() => openTask(nextTask)}>
                {nextTask === -1 ? "今日学习已完成" : completed.length ? "继续学习" : "开始今天的学习"}
              </Button>
            </section>

            <div className="grid items-start gap-8 lg:grid-cols-3">
              <section className="flex flex-col gap-5 lg:col-span-2" aria-labelledby="tasks-title">
                <div className="flex items-center justify-between gap-4">
                  <h2 id="tasks-title" className="text-title-3-semibold">今日任务</h2>
                  <span className="text-body-2-regular text-text-secondary">{completed.length} / {tasks.length} 已完成</span>
                </div>
                <div className="rounded-3xl border border-border-button-default px-6">
                  {tasks.map((item, index) => (
                    <article key={item.title} className="flex flex-col gap-4 border-b border-separator-border py-6 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-4">
                        <span aria-hidden="true" className="text-body-2-medium text-text-tertiary">0{index + 1}</span>
                        <div className="flex flex-col gap-2">
                          <h3 className="text-body-medium">{item.title}</h3>
                          <p className="text-body-2-regular text-text-secondary">{item.minutes} 分钟</p>
                        </div>
                      </div>
                      <Button variant="secondary" leadingIcon={completed.includes(index) ? RiCheckLine : undefined} onClick={() => openTask(index)}>
                        {completed.includes(index) ? "回顾" : "开始学习"}
                      </Button>
                    </article>
                  ))}
                </div>
                
              </section>

              <aside className="flex flex-col gap-5 rounded-3xl border border-border-button-default p-6" aria-labelledby="plan-title">
                <p className="text-caption-1-semibold text-text-secondary">当前计划</p>
                <h2 id="plan-title" className="text-headline-medium">网页开发基础.pptx</h2>
                <dl className="flex flex-col gap-4 text-body-2-regular">
                  <div className="flex justify-between gap-4"><dt className="text-text-secondary">每日可用时间</dt><dd>30 分钟</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-text-secondary">学习截止日期</dt><dd>2026 / 12 / 22</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-text-secondary">今日预计用时</dt><dd>30 分钟</dd></div>
                </dl>
                
              </aside>
            </div>
            
          </>

      </main>
    </div>
  );
}
