import { Bot, RefreshCw } from "lucide-react";
import { useState } from "react";
import { requestDeepSeekAdvice } from "../../../api/DeepSeekClient";
import type { LocalMatchState } from "../../../domain/types/Match";

interface DeepSeekAdvisorPanelProps {
  match: LocalMatchState;
}

export function DeepSeekAdvisorPanel({ match }: DeepSeekAdvisorPanelProps) {
  const [advice, setAdvice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAsk() {
    setLoading(true);
    setError("");
    try {
      setAdvice(await requestDeepSeekAdvice(match));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "DeepSeek request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="inspector-section deepseek-advisor">
      <div className="advisor-header">
        <h3>DeepSeek AI</h3>
        <button className="icon-button" type="button" onClick={handleAsk} disabled={loading} title="Ask DeepSeek">
          {loading ? <RefreshCw size={16} /> : <Bot size={16} />}
          {loading ? "Thinking" : "Ask"}
        </button>
      </div>
      {error ? <div className="hint hint-warning">{error}</div> : null}
      {advice ? <pre className="advisor-output">{advice}</pre> : <div className="empty-state">Click Ask for a DeepSeek turn plan.</div>}
    </section>
  );
}
