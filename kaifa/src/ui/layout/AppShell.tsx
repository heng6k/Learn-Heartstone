import type { ReactNode } from "react";
import { BottomDock } from "./BottomDock";
import { RightInspector } from "./RightInspector";
import { TopToolbar } from "./TopToolbar";

interface AppShellProps {
  children: ReactNode;
  bottom: ReactNode;
  inspector: ReactNode;
}

export function AppShell({ children, bottom, inspector }: AppShellProps) {
  return (
    <div className="app-shell">
      <TopToolbar />
      <main className="workspace">
        <section className="main-stage">{children}</section>
        <RightInspector>{inspector}</RightInspector>
      </main>
      <BottomDock>{bottom}</BottomDock>
    </div>
  );
}
