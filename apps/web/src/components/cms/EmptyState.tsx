import type { ReactNode } from "react";

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded-sm border border-dashed border-line bg-white p-8 text-muted">{children}</p>;
}
