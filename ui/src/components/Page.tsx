import type { ReactNode } from "react";

export function PageHeader({ children }: { children: ReactNode }) {
  return <header className="on-navy bg-navy px-5 py-8 text-cream lg:px-12 lg:py-10">{children}</header>;
}

export function PageBody({ children }: { children: ReactNode }) {
  return <div className="px-5 py-8 lg:px-12 lg:py-10">{children}</div>;
}
