import { legacyDemoDecks } from "@/utils/demo-legacy-learning";

/** Homepage fixtures share task IDs and content with the overview/practice routes. */
export const demoHomeTasks = legacyDemoDecks.map((deck, index) => ({
  id: ["web-structure", "web-styles", "web-components"][index],
  title: deck.title,
  minutes: 10,
  date: "2026-12-18",
  source: `网页开发基础.pptx · 第 ${index * 3 + 1}–${index * 3 + 3} 页`,
  done: false,
  reading: deck.slides[0].lines.join("\n"),
}));

export const demoHomePlan = {
  id: "web-basics", title: "网页开发基础", subject: "网页开发",
  deadline: "2026-12-22", exam: "2026-12-23", time: "09:00–11:00", minutes: 10,
  tasks: demoHomeTasks,
};
