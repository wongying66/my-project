import { Flame, BookOpen, Target } from 'lucide-react';

interface StudyOverviewProps {
  totalDays: number;
  streak: number;
  completedUnits: number;
}

export default function StudyOverview({ totalDays, streak, completedUnits }: StudyOverviewProps) {
  const stats = [
    { icon: Flame, label: '连续打卡', value: `${streak}天`, color: 'text-orange-400', delay: 0 },
    { icon: BookOpen, label: '学习天数', value: `${totalDays}天`, color: 'text-blue-400', delay: 100 },
    { icon: Target, label: '完成单元', value: `${completedUnits}个`, color: 'text-green-400', delay: 200 },
  ];

  return (
    <div className="grid grid-cols-3 gap-4 mb-8">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="glass-card p-5 animate-fade-in"
          style={{ animationDelay: `${stat.delay}ms` }}
        >
          <div className="flex items-center gap-3">
            <stat.icon className={`w-6 h-6 ${stat.color}`} />
            <div>
              <p className="text-xs text-brand-muted">{stat.label}</p>
              <p className="text-2xl font-black text-white font-mono">{stat.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}