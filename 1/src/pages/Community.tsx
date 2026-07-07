import { useState, useEffect } from 'react';
import api from '../utils/api';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuthStore } from '../stores/authStore';
import { MessageCircle, Flame, Send, CalendarCheck, Plus } from 'lucide-react';
import { formatDate } from '../utils/format';

const languageTabs = [
  { code: null, name: '全部', flag: '🌐' },
  { code: 'english', name: '英语', flag: '🇬🇧' },
  { code: 'japanese', name: '日语', flag: '🇯🇵' },
  { code: 'korean', name: '韩语', flag: '🇰🇷' },
];

export default function Community() {
  const { user, updatePoints, updateStreak } = useAuthStore();
  const [topics, setTopics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLang, setSelectedLang] = useState<string | null>(null);
  const [showNewTopic, setShowNewTopic] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [checkinResult, setCheckinResult] = useState<any>(null);

  useEffect(() => {
    loadTopics();
  }, [selectedLang]);

  const loadTopics = async () => {
    setLoading(true);
    try {
      let url = '/community/topics';
      if (selectedLang) url += `?language=${selectedLang}`;
      const data = await api.get<any[]>(url);
      setTopics(data);
    } catch (err) {
      console.error('Failed to load topics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckin = async () => {
    try {
      const result = await api.post<any>('/community/checkin');
      setCheckinResult(result);
      updatePoints(result.points);
      updateStreak(result.streak);
      setTimeout(() => setCheckinResult(null), 3000);
    } catch (err: any) {
      setCheckinResult({ error: err.message || '打卡失败' });
      setTimeout(() => setCheckinResult(null), 3000);
    }
  };

  const handleCreateTopic = async () => {
    if (!newTitle || !newContent) return;
    try {
      await api.post('/community/topics', {
        title: newTitle,
        content: newContent,
        language: selectedLang || 'english',
      });
      setNewTitle('');
      setNewContent('');
      setShowNewTopic(false);
      loadTopics();
    } catch (err) {
      console.error('Failed to create topic:', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8 animate-fade-in">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <MessageCircle className="w-8 h-8 text-brand-orange" />
            学习社区
          </h1>
          <p className="text-brand-muted mt-1">与学习伙伴一起交流成长</p>
        </div>
        <button
          onClick={handleCheckin}
          className="btn-primary flex items-center gap-2"
        >
          <CalendarCheck className="w-5 h-5" />
          每日打卡
        </button>
      </div>

      {checkinResult && (
        <div className={`mb-6 p-4 rounded-xl animate-slide-up ${
          checkinResult.error
            ? 'bg-red-500/10 border border-red-500/20 text-red-400'
            : 'bg-green-500/10 border border-green-500/20 text-green-400'
        }`}>
          {checkinResult.error || `打卡成功！连续打卡 ${checkinResult.streak} 天，获得 ${checkinResult.points} 积分`}
        </div>
      )}

      {/* Language tabs */}
      <div className="flex gap-3 mb-6">
        {languageTabs.map((lang) => (
          <button
            key={lang.code || 'all'}
            onClick={() => setSelectedLang(lang.code)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              selectedLang === lang.code
                ? 'bg-brand-orange/20 text-brand-orange border border-brand-orange/30'
                : 'bg-white/5 text-brand-muted border border-white/10 hover:bg-white/10'
            }`}
          >
            {lang.flag} {lang.name}
          </button>
        ))}
      </div>

      {/* Create Topic */}
      {!showNewTopic ? (
        <button
          onClick={() => setShowNewTopic(true)}
          className="w-full glass-card p-4 mb-6 text-brand-muted hover:text-white hover:bg-white/10 transition-all text-left flex items-center gap-3"
        >
          <Plus className="w-5 h-5" />
          发布新的讨论话题...
        </button>
      ) : (
        <Card className="mb-6 animate-slide-up">
          <h3 className="text-sm font-bold text-white mb-4">发布新话题</h3>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="话题标题"
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-brand-muted/50 focus:outline-none focus:border-brand-orange/50 mb-3"
          />
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="分享你的想法..."
            rows={4}
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-brand-muted/50 focus:outline-none focus:border-brand-orange/50 mb-4 resize-none"
          />
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowNewTopic(false)}>取消</Button>
            <Button onClick={handleCreateTopic} disabled={!newTitle || !newContent}>发布</Button>
          </div>
        </Card>
      )}

      {/* Topics */}
      {loading ? (
        <LoadingSpinner />
      ) : topics.length === 0 ? (
        <div className="text-center py-20 text-brand-muted">
          <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>暂无话题，快来发布第一个吧！</p>
        </div>
      ) : (
        <div className="space-y-4">
          {topics.map((topic, index) => (
            <Card key={topic.id} className="animate-fade-in" style={{ animationDelay: `${index * 80}ms` }}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-brand-orange/20 flex items-center justify-center">
                    <span className="text-xs font-bold text-brand-orange">
                      {topic.author?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-white">{topic.author}</span>
                    <span className="text-xs text-brand-muted ml-2">{formatDate(topic.created_at)}</span>
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-white/5 text-brand-muted">
                  {topic.language === 'english' ? '🇬🇧 英语' : topic.language === 'japanese' ? '🇯🇵 日语' : '🇰🇷 韩语'}
                </span>
              </div>
              <h3 className="text-base font-bold text-white mb-2">{topic.title}</h3>
              <p className="text-sm text-brand-muted mb-4 line-clamp-3">{topic.content}</p>
              <div className="flex items-center gap-4 text-xs text-brand-muted">
                <span className="flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" />
                  {topic.likes}
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="w-3.5 h-3.5" />
                  {topic.comments}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}