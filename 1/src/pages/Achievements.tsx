import { useState, useEffect } from 'react';
import api from '../utils/api';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Trophy, Star, Medal, Award, Flame, Zap, BookOpen, PenTool, MessageCircle } from 'lucide-react';

const iconMap: Record<string, any> = {
  Star, Flame, Trophy, BookOpen, PenTool, MessageCircle, Award, Zap,
};

export default function Achievements() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    setLoading(true);
    try {
      const result = await api.get<any>('/achievements');
      setData(result);
    } catch (err) {
      console.error('Failed to load achievements:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-center py-20 text-brand-muted">暂无数据</div>;

  const { badges, leaderboard } = data;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <Trophy className="w-8 h-8 text-brand-orange" />
          成就中心
        </h1>
        <p className="text-brand-muted mt-1">收集徽章，挑战排行榜</p>
      </div>

      {/* Badge Wall */}
      <div className="mb-8">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-brand-orange" />
          徽章墙
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {badges.map((badge: any, index: number) => {
            const IconComponent = iconMap[badge.icon] || Star;
            return (
              <Card
                key={badge.id}
                className={`text-center animate-fade-in ${
                  badge.earned ? '' : 'opacity-40 grayscale'
                }`}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-3 ${
                  badge.earned ? 'bg-brand-orange/20 badge-glow' : 'bg-white/5'
                }`}>
                  <IconComponent className={`w-7 h-7 ${
                    badge.earned ? 'text-brand-orange' : 'text-brand-muted'
                  }`} />
                </div>
                <h3 className="text-sm font-bold text-white mb-1">{badge.name}</h3>
                <p className="text-xs text-brand-muted">{badge.description}</p>
                {badge.earned && badge.earnedAt && (
                  <p className="text-[10px] text-brand-green mt-2">{new Date(badge.earnedAt).toLocaleDateString('zh-CN')}</p>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* Leaderboard */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Medal className="w-5 h-5 text-brand-orange" />
          积分排行榜
        </h2>
        <Card>
          <div className="space-y-3">
            {leaderboard.map((entry: any, index: number) => {
              const rankColors = [
                'text-yellow-400',
                'text-gray-300',
                'text-amber-600',
              ];
              const rankMedals = ['🥇', '🥈', '🥉'];
              return (
                <div
                  key={entry.rank}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-all animate-fade-in"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <div className="w-10 text-center">
                    {index < 3 ? (
                      <span className="text-xl">{rankMedals[index]}</span>
                    ) : (
                      <span className="text-sm font-mono text-brand-muted">#{entry.rank}</span>
                    )}
                  </div>
                  <div className="w-9 h-9 rounded-full bg-brand-orange/20 flex items-center justify-center">
                    <span className="text-sm font-bold text-brand-orange">
                      {entry.nickname?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-white">{entry.nickname}</p>
                    <p className="text-xs text-brand-muted">连续 {entry.streak} 天</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-brand-orange font-mono">{entry.points}</p>
                    <p className="text-[10px] text-brand-muted">积分</p>
                  </div>
                </div>
              );
            })}
            {leaderboard.length === 0 && (
              <div className="text-center py-10 text-brand-muted">
                <Medal className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p>排行榜暂无数据，快去学习赚取积分吧！</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}