"use client";

import { useSyncExternalStore } from "react";

const key = "study-completed-tasks";
const eventName = "study-task-completed";
let fallback = "";
function snapshot() { try { return window.sessionStorage.getItem(key) ?? fallback; } catch { return fallback; } }
function subscribe(callback: () => void) {
  window.addEventListener(eventName, callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener(eventName, callback); window.removeEventListener("storage", callback); };
}
export function useCompletedTasks() {
  const value = useSyncExternalStore(subscribe, snapshot, () => "");
  return value.split(",").filter(Boolean);
}
export function completeTask(taskId: string) {
  const ids = new Set(snapshot().split(",").filter(Boolean));
  ids.add(taskId);
  fallback = [...ids].join(",");
  try { window.sessionStorage.setItem(key, fallback); } catch { /* Keep in-memory progress if storage is unavailable. */ }
  window.dispatchEvent(new Event(eventName));
}
