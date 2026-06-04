import { Pause, Play, SkipBack, SkipForward, StepBack, StepForward } from "lucide-react";
import { IconButton } from "../common/IconButton";

interface ReplayControlsProps {
  current: number;
  total: number;
  playing: boolean;
  onStep: (step: number) => void;
  onToggle: () => void;
}

export function ReplayControls({ current, total, playing, onStep, onToggle }: ReplayControlsProps) {
  return (
    <section className="replay-controls">
      <IconButton icon={<SkipBack size={16} />} label="开始" onClick={() => onStep(0)} />
      <IconButton icon={<StepBack size={16} />} label="上一步" onClick={() => onStep(Math.max(0, current - 1))} />
      <IconButton icon={playing ? <Pause size={16} /> : <Play size={16} />} label={playing ? "暂停" : "播放"} onClick={onToggle} />
      <IconButton icon={<StepForward size={16} />} label="下一步" onClick={() => onStep(Math.min(total - 1, current + 1))} />
      <IconButton icon={<SkipForward size={16} />} label="结束" onClick={() => onStep(Math.max(0, total - 1))} />
      <span className="step-label">{total ? `${current + 1}/${total}` : "0/0"}</span>
    </section>
  );
}
