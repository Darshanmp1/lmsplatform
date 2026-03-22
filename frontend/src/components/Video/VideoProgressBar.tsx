interface VideoProgressBarProps {
  percent: number;
  completed: number;
  total: number;
}

export default function VideoProgressBar({ percent, completed, total }: VideoProgressBarProps) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-slate-500">
        <span>{completed}/{total} videos completed</span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
