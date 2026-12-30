"use client";

import { Suspense, type ReactNode } from "react";
import { Shell } from "@/components/shell";

export default function DeskLayout({ children }: { children: ReactNode }) {
  return <Shell><Suspense fallback={<p className="muted">Загрузка…</p>}>{children}</Suspense></Shell>;
}
