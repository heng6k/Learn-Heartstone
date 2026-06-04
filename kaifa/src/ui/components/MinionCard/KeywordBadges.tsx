import type { KeywordBadgeViewModel } from "../../viewModels/MinionViewModel";

interface KeywordBadgesProps {
  keywords: KeywordBadgeViewModel[];
}

export function KeywordBadges({ keywords }: KeywordBadgesProps) {
  if (!keywords.length) return <div className="keyword-row is-empty">无关键词</div>;
  return (
    <div className="keyword-row">
      {keywords.map((keyword) => (
        <span className="keyword-badge" key={keyword.key}>
          {keyword.label}
        </span>
      ))}
    </div>
  );
}
