import type { ReactNode } from "react";

interface BottomDockProps {
  children: ReactNode;
}

export function BottomDock({ children }: BottomDockProps) {
  return <footer className="bottom-dock">{children}</footer>;
}
