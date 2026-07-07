import { useState, useEffect } from 'react';
import api from '../utils/api';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { BarChart3, Clock, BookOpen, Star, Target, Brain } from 'lucide-react';

export default function Dashboard() {
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    setLoading(true);
    try {
      const data = await api.get<any>('/progress');
      setProgress(data);
    } catch (err) {
      console.error('Failed to load progress:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!progress) return <div className="text-center py-20 text-brand-muted">暂无数据</div>;

  const stats = [
    { icon: Clock, label: '学习总时长', value: `${progress.totalHours}h`, color: 'text-blue-400' },
    { icon: BookOpen, label: '完成课程', value: `${progress.completedCourses}个`, color: 'text-green-400' },
    { icon: Star, label: '掌握单词', value: `${progress.masteredWords}个`, color: 'text-purple-400' },
    { icon: Target, label: '平均得分', value: `${Math.round(progress.averageScore)}分`, color: 'text-orange-400' },
  ];

  const radarData = progress.skillRadar;
  const radarKeys = [
    { key: 'reading', label: '阅读' },
    { key: 'grammar', label: '语法' },
    { key: 'speaking', label: '口语' },
    { key: 'listening', label: '听力' },
    { key: 'writing', label: '写作' },
  ];

  const maxSkill = Math.max(...radarKeys.map((k) => radarData[k.key] || 0), 1);
  const radarSize = 200;
  const center = radarSize / 2;
  const radius = 80;

  const radarPoints = radarKeys.map((k, i) => {
    const angle = (Math.PI * 2 * i) / radarKeys.length - Math.PI / 2;
    const value = (radarData[k.key] || 0) / 100;
    const r = radius * value;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  });

  const radarPath = radarPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  // Get recent 30 days activity for heatmap
  const today = new Date();
  const activityDays: { date: string; count: number; dayOfWeek: number; weekIndex: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayData = progress.dailyActivity?.find((a: any) => a.date === dateStr);
    activityDays.push({
      date: dateStr,
      count: dayData?.count || 0,
      dayOfWeek: d.getDay(),
      weekIndex: Math.floor((29 - i) / 7),
    });
  }

  const getHeatColor = (count: number) => {
    if (count === 0) return 'bg-white/5';
    if (count <= 1) return 'bg-brand-green/30';
    if (count <= 3) return 'bg-brand-green/50';
    if (count <= 5) return 'bg-brand-green/70';
    return 'bg-brand-green';
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-brand-orange" />
          学习仪表盘
        </h1>
        <p className="text-brand-muted mt-1">追踪你的学习进度与成长轨迹</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, index) => (
          <Card key={stat.label} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
            <stat.icon className={`w-5 h-5 ${stat.color} mb-3`} />
            <p className="text-xs text-brand-muted mb-1">{stat.label}</p>
            <p className="text-xl font-black text-white font-mono">{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Skill Radar & Heatmap */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Radar Chart */}
        <Card>
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Brain className="w-4 h-4 text-brand-orange" />
            能力图谱
          </h3>
          <div className="flex justify-center">
            <svg width={radarSize} height={radarSize} viewBox={`0 0 ${radarSize} ${radarSize}`}>
              {/* Grid lines */}
              {[0.25, 0.5, 0.75, 1].map((scale) => {
                const points = radarKeys.map((_, i) => {
                  const angle = (Math.PI * 2 * i) / radarKeys.length - Math.PI / 2;
                  return {
                    x: center + radius * scale * Math.cos(angle),
                    y: center + radius * scale * Math.sin(angle),
                  };
                });
                const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';
                return <path key={scale} d={path} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />;
              })}
              {/* Axis lines */}
              {radarKeys.map((_, i) => {
                const angle = (Math.PI * 2 * i) / radarKeys.length - Math.PI / 2;
                return (
                  <line
                    key={i}
                    x1={center}
                    y1={center}
                    x2={center + radius * Math.cos(angle)}
                    y2={center + radius * Math.sin(angle)}
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="1"
                  />
                );
              })}
              {/* Data polygon */}
              <path d={radarPath} fill="rgba(0, 210, 160, 0.2)" stroke="#00d2a0" strokeWidth="2" />
              {/* Data points */}
              {radarPoints.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="4" fill="#00d2a0" />
              ))}
              {/* Labels */}
              {radarKeys.map((k, i) => {
                const angle = (Math.PI * 2 * i) / radarKeys.length - Math.PI / 2;
                const labelR = radius + 25;
                return (
                  <text
                    key={i}
                    x={center + labelR * Math.cos(angle)}
                    y={center + labelR * Math.sin(angle)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-brand-muted text-[9px]"
                    style={{ fontSize: '10px' }}
                  >
                    {k.label}
                  </text>
                );
              })}
            </svg>
          </div>
        </Card>

        {/* Activity Heatmap */}
        <Card>
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-brand-orange" />
            学习日历（近30天）
          </h3>
          <div className="flex gap-0.5">
            {/* Day labels */}
            <div className="flex flex-col gap-0.5 mr-2">
              {['', '一', '', '三', '', '五', ''].map((d, i) => (
                <div key={i} className="w-4 h-3 text-[8px] text-brand-muted text-right leading-3">
                  {d}
                </div>
              ))}
            </div>
            {/* Weeks */}
            {Array.from({ length: Math.ceil(30 / 7) }).map((_, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-0.5">
                {Array.from({ length: 7 }).map((_, dayIdx) => {
                  const day = activityDays.find(
                    (d) => d.weekIndex === weekIdx && d.dayOfWeek === (dayIdx + 1) % 7
                  );
                  return (
                    <div
                      key={dayIdx}
                      className={`w-3 h-3 rounded-sm ${day ? getHeatColor(day.count) : 'bg-transparent'}`}
                      title={day?.date ? `${day.date}: ${day.count} 次学习` : ''}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs text-brand-muted">
            <span>少</span>
            <div className="w-3 h-3 rounded-sm bg-white/5" />
            <div className="w-3 h-3 rounded-sm bg-brand-green/30" />
            <div className="w-3 h-3 rounded-sm bg-brand-green/50" />
            <div className="w-3 h-3 rounded-sm bg-brand-green/70" />
            <div className="w-3 h-3 rounded-sm bg-brand-green" />
            <span>多</span>
          </div>
        </Card>
      </div>

      {/* Daily activity trend */}
      <Card>
        <h3 className="text-sm font-bold text-white mb-4">学习趋势</h3>
        <div className="h-32 flex items-end gap-2">
          {activityDays.slice(-14).map((day, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-brand-orange/60 rounded-t-sm transition-all duration-300 hover:bg-brand-orange"
                style={{
                  height: `${Math.min(100, (day.count / 10) * 100)}%`,
                  minHeight: day.count > 0 ? '4px' : '1px',
                  backgroundColor: day.count > 0 ? undefined : 'rgba(255,255,255,0.1)',
                }}
              />
              <span className="text-[8px] text-brand-muted">
                {day.date.slice(5)}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}