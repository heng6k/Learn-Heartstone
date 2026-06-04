import type { ReactNode } from "react";

interface SplitPaneProps {
  left: ReactNode;
  right: ReactNode;
}

export function SplitPane({ left, right }: SplitPaneProps) {
  return (
    <div className="split-pane">
      <div>{left}</div>
      <div>{right}</div>
    </div>
  );
}
