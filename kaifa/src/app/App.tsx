import { ErrorBoundary } from "./providers/ErrorBoundary";
import { TavernPracticePage } from "../ui/pages/TavernPracticePage";

export function App() {
  return (
    <ErrorBoundary>
      <TavernPracticePage />
    </ErrorBoundary>
  );
}
