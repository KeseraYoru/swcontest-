"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { RiArrowLeftSLine, RiArrowRightSLine, RiAddLine, RiSubtractLine, RiFullscreenLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

export type PresentationPage = { id: string; page: number; fileName: string; title: string; text: string; imageUrl: string | null };

function Slide({ page }: { page: PresentationPage }) {
  const [failed, setFailed] = useState(false);
  if (page.imageUrl) return failed
    ? <div role="alert" className="flex aspect-video flex-col items-center justify-center gap-4 bg-background-primary-default"><p className="text-body-regular">课件页面加载失败</p><Button variant="secondary" onClick={() => setFailed(false)}>重试</Button></div>
    : <Image src={page.imageUrl} alt={`${page.fileName}，第 ${page.page} 页：${page.title}`} width={1600} height={900} unoptimized onError={() => setFailed(true)} className="block h-auto w-full" />;
  return <div role="img" aria-label={`${page.fileName} 第 ${page.page} 页：${page.title}。${page.text}`} className="flex aspect-video flex-col justify-center gap-6 bg-background-primary-default p-8 sm:p-12"><h3 className="text-title-2-medium">{page.title}</h3><p className="whitespace-pre-line text-body-regular">{page.text}</p></div>;
}

export function PresentationViewer({ pages }: { pages: PresentationPage[] }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(80);
  const [error, setError] = useState("");
  const container = useRef<HTMLDivElement>(null);
  const page = pages[index];
  if (!page) return <p className="text-body-regular text-text-secondary">暂无课件内容。</p>;

  return <div ref={container} className="flex min-w-0 flex-col gap-3 bg-background-full" tabIndex={0} aria-label="课件阅读器" onKeyDown={(event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowLeft") { event.preventDefault(); setIndex((value) => Math.max(0, value - 1)); }
    if (event.key === "ArrowRight") { event.preventDefault(); setIndex((value) => Math.min(pages.length - 1, value + 1)); }
  }}>
    <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3">
      <p className="text-body-2-medium">{page.fileName} · 第 {page.page} 页</p>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="课件操作">
        <Button variant="secondary" iconOnly leadingIcon={RiSubtractLine} aria-label="缩小课件" disabled={zoom <= 50} onClick={() => setZoom((value) => Math.max(50, value - 10))} />
        <Button variant="secondary" onClick={() => setZoom(80)} aria-label="恢复默认 80% 大小">{zoom}%</Button>
        <Button variant="secondary" iconOnly leadingIcon={RiAddLine} aria-label="放大课件" disabled={zoom >= 200} onClick={() => setZoom((value) => Math.min(200, value + 10))} />
        <Button variant="secondary" iconOnly leadingIcon={RiFullscreenLine} aria-label="全屏课件" onClick={async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await container.current?.requestFullscreen(); setError(""); } catch { setError("当前环境无法进入全屏。"); } }} />
      </div>
    </div>
    <div className="overflow-x-auto overflow-y-hidden bg-background-full" tabIndex={0} aria-label="课件页面，可水平滚动">
      <div style={{ width: `${zoom}%` }} className="mx-auto"><Slide key={page.id} page={page} /></div>
    </div>
    <div className="flex items-center justify-center gap-4"><Button variant="secondary" iconOnly leadingIcon={RiArrowLeftSLine} aria-label="上一页课件" disabled={index === 0} onClick={() => setIndex((value) => value - 1)} /><span role="status" className="text-body-2-regular">{index + 1} / {pages.length}</span><Button variant="secondary" iconOnly leadingIcon={RiArrowRightSLine} aria-label="下一页课件" disabled={index === pages.length - 1} onClick={() => setIndex((value) => value + 1)} /></div>
    {error && <p role="alert" className="text-body-2-regular text-text-error-primary">{error}</p>}
  </div>;
}
