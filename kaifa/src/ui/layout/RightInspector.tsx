import type { ReactNode } from "react";

interface RightInspectorProps {
  children: ReactNode;
}

export function RightInspector({ children }: RightInspectorProps) {
  return <aside className="right-inspector">{children}</aside>;
}
