"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { getLocalTimeZone, today, type CalendarDate } from "@internationalized/date";
import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { NumberField } from "@/components/base/number-field/number-field";
import { DatePicker } from "@/components/base/date-picker/date-picker";
import { FileCollectionPicker, formatFileSize } from "@/components/base/file-upload/file-upload";
import { SampleCalibration } from "@/components/application/learning/sample-calibration";

export default function NewPlanPage() {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [deadline, setDeadline] = useState<CalendarDate | null>(null);
  const [dailyMinutes, setDailyMinutes] = useState(30);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Record<string, unknown> | null>(null);

  function selectFiles(selected: File[]) {
    setPreview(null);
    const combined = [...files, ...selected];
    if (combined.some((file) => !/\.(pptx|zip)$/i.test(file.name))) return setError("只支持 PPTX 或 ZIP 文件。");
    if (combined.some((file) => /\.zip$/i.test(file.name)) && combined.length !== 1) return setError("请选择多份 PPTX，或单独一个 ZIP；不能混合。请先移除已选文件。");
    if (combined.length > 30) return setError("最多选择 30 份 PPTX。");
    if (combined.some((file) => file.size === 0 || file.size > (/\.zip$/i.test(file.name) ? 100 : 20) * 1024 * 1024)) return setError("文件不能为空：每份 PPTX 最大 20 MB，ZIP 最大 100 MB。");
    if (combined.reduce((sum, file) => sum + file.size, 0) > 100 * 1024 * 1024) return setError("文件总大小不能超过 100 MB。");
    if (new Set(combined.map((file) => file.name.toLowerCase())).size !== combined.length) return setError("存在同名文件，请重命名后再选择。");
    setFiles(combined);
    setError("");
  }

  function moveFile(index: number, direction: number) {
    setFiles((previous) => {
      const next = [...previous];
      [next[index], next[index + direction]] = [next[index + direction], next[index]];
      return next;
    });
    setPreview(null);
  }

  function previewRequest() {
    const timeZone = getLocalTimeZone();
    const startDate = today(timeZone);
    if (!files.length) return setError("请选择一组 PPTX 或一个 ZIP 文件。");
    if (!title.trim() || !subject.trim()) return setError("请填写计划名称和学习科目。");
    if (!deadline || deadline.compare(startDate) < 0) return setError("请选择今天或之后的截止日期。");
    if (!Number.isInteger(dailyMinutes) || dailyMinutes < 1 || dailyMinutes > 1440) return setError("每天学习时间需要是 1–1440 之间的整数分钟。");
    setError("");
    setPreview({ upload: { mode: /\.zip$/i.test(files[0].name) ? "zip" : "pptx", files: files.map((file, index) => ({ order: index + 1, name: file.name, sizeBytes: file.size })) }, plan: { title: title.trim(), subject: subject.trim(), materialId: "<整组材料上传后返回的ID>", startDate: startDate.toString(), deadline: deadline.toString(), dailyMinutes, timeZone } });
  }

  return (
    <div className="min-h-screen bg-background-full text-text-primary">
      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 sm:px-10 sm:py-14">
        {preview ? <SampleCalibration title={title.trim()} onEdit={() => setPreview(null)} /> : <>
        <Link href="/" className="flex w-fit items-center gap-2 rounded-md text-body-2-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"><RiArrowLeftLine className="size-4" aria-hidden />返回首页</Link>
        <div className="flex flex-col gap-3">
          <p className="text-caption-1-semibold text-text-secondary">从一组课件开始</p>
          <h1 className="text-title-1-medium">把学习目标，拆成每天的一小步。</h1>
          
        </div>
        <div className="grid items-start gap-8 lg:grid-cols-3">
          <form className="flex flex-col gap-8 rounded-3xl border border-border-button-default p-6 sm:p-8 lg:col-span-2" onSubmit={(event) => { event.preventDefault(); previewRequest(); }} onChange={() => setPreview(null)}>
            <section className="flex flex-col gap-5" aria-labelledby="material-title">
              <h2 id="material-title" className="text-headline-medium">01 / 上传课件</h2>
              <p className="text-body-2-regular text-text-secondary">可多选或继续添加 PPTX（最多 30 份，每份 20 MB），或选择一个 ZIP；总大小不超过 100 MB。</p>
              <FileCollectionPicker onSelect={selectFiles} />
              <ol className="flex flex-col gap-3" aria-label="已选课件顺序">
                {files.map((file, index) => <li key={file.name} className="flex flex-col gap-3 rounded-xl border border-border-button-default p-4">
                  <p className="break-all text-body-2-medium">{index + 1}. {file.name} · {formatFileSize(file.size)}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" size="small" disabled={index === 0} aria-label={`上移 ${file.name}`} onClick={() => moveFile(index, -1)}>上移</Button>
                    <Button variant="secondary" size="small" disabled={index === files.length - 1} aria-label={`下移 ${file.name}`} onClick={() => moveFile(index, 1)}>下移</Button>
                    <Button variant="secondary" size="small" aria-label={`移除 ${file.name}`} onClick={() => { setFiles((previous) => previous.filter((_, position) => position !== index)); setPreview(null); setError(""); }}>移除</Button>
                  </div>
                </li>)}
              </ol>
              <p className="text-caption-1-regular text-text-secondary">PPTX 按列表顺序学习，可上下调整。</p>
            </section>
            <section className="flex flex-col gap-5 border-t border-separator-border pt-6" aria-labelledby="settings-title">
              <h2 id="settings-title" className="text-headline-medium">02 / 定义你的学习任务</h2>
              <Input label="计划名称（大任务）" placeholder="例如：期末前学完离散数学第三章" value={title} onChange={(value) => { setTitle(value); setPreview(null); }} maxLength={100} isRequired />
              <Input label="学习科目" placeholder="例如：离散数学、英语、计算机网络" value={subject} onChange={(value) => { setSubject(value); setPreview(null); }} maxLength={50} isRequired hint="自由填写，不受预设科目限制。" />
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex flex-col items-start gap-2"><span id="deadline-label" className="text-body-2-medium">截止日期（包含当天） *</span><Suspense fallback={<span role="status" className="flex h-9 items-center text-body-2-regular text-text-secondary">加载日期选择…</span>}><DatePicker aria-label="学习截止日期" value={deadline} onChange={(value) => { setDeadline(value); setPreview(null); }} /></Suspense><p className="text-caption-1-regular text-text-secondary">默认从今天开始，按本地时区安排。</p></div>
                <NumberField label="每天学习时间（分钟）" hint="每天按相同时间安排，可输入整数分钟。" value={dailyMinutes} onChange={(value) => { setDailyMinutes(value); setPreview(null); }} minValue={1} maxValue={1440} step={1} isRequired />
              </div>
            </section>
            <div className="flex flex-col items-start gap-3 border-t border-separator-border pt-6">
              <Button type="submit" variant="secondary" trailingIcon={RiArrowRightLine}>试读 3 张样卡</Button>
              
              {error && <p role="alert" className="text-body-2-regular text-text-error-primary">{error}</p>}
            </div>
          </form>
          <aside className="flex flex-col gap-5 rounded-3xl border border-border-button-default p-6">
            <h2 className="text-headline-medium">你的计划概览</h2>
            <dl className="flex flex-col gap-4 text-body-2-regular">
              <div className="flex flex-col gap-1"><dt className="text-text-secondary">计划名称</dt><dd className="break-words">{title.trim() || "还没有命名"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-text-secondary">学习科目</dt><dd className="break-all text-end">{subject.trim() || "待填写"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-text-secondary">截止日期</dt><dd>{deadline?.toString() || "待选择"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-text-secondary">每日时间</dt><dd>{Number.isFinite(dailyMinutes) ? dailyMinutes : "—"} 分钟</dd></div>
            </dl>
            
            
          </aside>
        </div>
        </>}
      </main>
    </div>
  );
}
