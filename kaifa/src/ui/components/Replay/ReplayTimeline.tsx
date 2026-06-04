interface ReplayTimelineProps {
  current: number;
  total: number;
}

export function ReplayTimeline({ current, total }: ReplayTimelineProps) {
  const percent = total <= 1 ? 0 : (current / (total - 1)) * 100;
  return (
    <div className="replay-timeline">
      <div style={{ width: `${percent}%` }} />
    </div>
  );
}
