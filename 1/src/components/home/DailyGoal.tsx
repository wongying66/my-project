import { Target } from 'lucide-react';

interface DailyGoalProps {
  completed: number;
  target: number;
}

export default function DailyGoal({ completed, target }: DailyGoalProps) {
  const percentage = Math.min(100, (completed / target) * 100);
  const isComplete = percentage >= 100;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="mb-8">
      <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <Target className="w-5 h-5 text-brand-orange" />
        今日目标
      </h2>
      <div className="glass-card p-6 flex items-center gap-6">
        <div className="relative w-24 h-24 flex-shrink-0">
          <svg className="progress-ring w-full h-full" viewBox="0 0 100 100">
            <circle
              cx="50" cy="50" r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="8"
            />
            <circle
              cx="50" cy="50" r={radius}
              fill="none"
              stroke={isComplete ? '#00d2a0' : '#ff6b35'}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-black text-white font-mono">{Math.round(percentage)}%</span>
          </div>
        </div>
        <div>
          <p className="text-sm text-brand-muted mb-1">今日已完成</p>
          <p className="text-2xl font-black text-white font-mono">
            {completed} / {target}
          </p>
          <p className="text-xs text-brand-muted mt-1">个学习单元</p>
          {isComplete && (
            <p className="text-xs text-brand-green mt-2 animate-pulse">
              今日目标已达成！
            </p>
          )}
        </div>
      </div>
    </div>
  );
}