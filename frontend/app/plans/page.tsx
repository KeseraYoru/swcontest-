"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { demoPlans } from "@/utils/demo-plans";
import { useCompletedTasks } from "@/utils/task-completion";
import { parseDate } from "@internationalized/date";
import { Accordion, AccordionItem } from "@/components/base/accordion/accordion";
import { DateCalendar } from "@/components/base/date-picker/date-calendar";
import { ProgressTrack } from "@/components/base/progress/progress";

// 演示数据，后续对应 GET /api/plans 与 GET /api/plans/{id}/tasks。
const plans = demoPlans;
const events = plans.flatMap((plan) => [
  ...plan.tasks.map((task) => ({ id: task.id, date: task.date, type: "复习", title: task.title, plan: plan.title, planId: plan.id, time: `预计 ${plan.minutes} 分钟` })),
  { id: `exam-${plan.id}`, date: plan.exam, type: "考试", title: `${plan.subject}考试`, plan: plan.title, planId: plan.id, time: plan.time },
]);
const annotations = Object.fromEntries([...new Set(events.map((event) => event.date))].map((date) => [date, events.filter((event) => event.date === date).map((event) => `${event.type}：${event.title}`).join("；")]));

export default function MyPlansPage() {
  const completedTasks = useCompletedTasks();
  const [date, setDate] = useState(parseDate("2026-12-16"));
  const [expanded, setExpanded] = useState(new Set<string | number>(["discrete"]));
  const selectedEvents = events.filter((event) => event.date === date.toString());

  return <div className="min-h-screen bg-background-full text-text-primary">
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 sm:px-10 sm:py-14">
      <div className="flex flex-col gap-3"><p className="text-caption-1-semibold text-text-secondary">MY PLANS / 我的计划</p><h1 className="text-title-1-medium">每个目标，都有自己的节奏。</h1></div>
      <div className="grid items-start gap-8 lg:grid-cols-3">
        <aside className="flex min-w-0 flex-col gap-5 rounded-3xl border border-border-button-default p-4 sm:p-5" aria-label="学习日历">
          <h2 className="text-headline-medium">考试与复习日历</h2>
          <Suspense fallback={<div role="status" className="flex h-80 items-center justify-center text-body-2-regular text-text-secondary">加载日历…</div>}>
            <DateCalendar aria-label="选择日期查看学习安排" value={date} onChange={setDate} fullWidth showToday={false} dateAnnotations={annotations} />
          </Suspense>
          <p className="text-caption-1-regular text-text-secondary">◆ 考试　· 复习</p>
          <section className="flex flex-col gap-3 border-t border-separator-border pt-5" aria-labelledby="agenda-title">
            <h3 id="agenda-title" className="text-body-medium">{date.toString().slice(5)} 的安排</h3>
            <div role="status" className="text-body-2-regular text-text-secondary">{selectedEvents.length ? `共 ${selectedEvents.length} 项安排` : "当天没有安排。"}</div>
            <ul className="flex flex-col gap-3">{selectedEvents.map((event) => <li key={event.id} className="py-2 text-body-medium">{event.title}</li>)}</ul>
          </section>
        </aside>
        <section className="flex min-w-0 flex-col gap-5 lg:col-span-2" aria-labelledby="plans-title">
          <div className="flex items-center justify-between gap-4"><h2 id="plans-title" className="text-title-3-semibold">全部计划</h2></div>
          <Accordion variant="separated" allowsMultipleExpanded expandedKeys={expanded} onExpandedChange={(keys) => setExpanded(new Set(keys))}>
            {plans.map((plan) => <AccordionItem key={plan.id} id={plan.id} className="rounded-3xl" title={plan.title} description={<div className="flex flex-wrap items-center gap-3"><span>{plan.subject}</span><div className="w-24" aria-label={`${plan.subject}学习进度`} role="progressbar" aria-valuemin={0} aria-valuemax={plan.tasks.length} aria-valuenow={plan.tasks.filter((task) => task.done || completedTasks.includes(task.id)).length} aria-valuetext={`已完成 ${plan.tasks.filter((task) => task.done || completedTasks.includes(task.id)).length} 项，共 ${plan.tasks.length} 项`}><ProgressTrack size="sm" percentage={plan.tasks.length ? plan.tasks.filter((task) => task.done || completedTasks.includes(task.id)).length / plan.tasks.length * 100 : 0} className="text-text-primary" /></div></div>}>
              <div className="flex flex-col gap-4 pt-3"><p className="text-body-2-regular text-text-secondary">考试 {plan.exam}</p>
                <ul className="flex flex-col divide-y divide-separator-border">{plan.tasks.map((task) => <li key={task.id} className="flex flex-col items-start gap-2 py-4"><span className="text-caption-1-medium">{task.done || completedTasks.includes(task.id) ? "已完成" : "待学习"}</span><Link href={`/tasks/${task.id}`} className="rounded-md text-start text-body-medium text-text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring">{task.title}</Link></li>)}</ul>
              </div>
            </AccordionItem>)}
          </Accordion>
        </section>
      </div>
    </main>
  </div>;
}
