"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/utils/cx";

const links = [
  { href: "/", label: "首页" },
  { href: "/plans", label: "我的计划" },
  { href: "/mistakes", label: "错题本" },
  { href: "/plans/new", label: "新建计划" },
];

export function AppNavigation() {
  const pathname = usePathname();

  return (
    <header data-app-navigation className="border-b border-separator-border bg-background-full text-text-primary">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <Link href="/" className="w-fit shrink-0 rounded-md text-headline-medium outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
          自习室 / Study
        </Link>
        <nav aria-label="主导航" className="flex flex-wrap gap-2">
          {links.map(({ href, label }) => {
            const active = pathname === href || (href === "/plans" && ((pathname.startsWith("/plans/") && pathname !== "/plans/new") || pathname.startsWith("/tasks/")));
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined}
                className={cx(
                  "rounded-xl px-4 py-2 text-body-2-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                  active ? "bg-background-secondary-default text-text-primary" : "text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary",
                )}>
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
