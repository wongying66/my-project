import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Card from '../components/common/Card';
import ProgressBar from '../components/common/ProgressBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { BookOpen, Filter } from 'lucide-react';
import { getLevelLabel } from '../utils/format';

const levels = [
  { key: null, label: '全部' },
  { key: 'beginner', label: '初级' },
  { key: 'intermediate', label: '中级' },
  { key: 'advanced', label: '高级' },
];

const languageTabs = [
  { code: 'english', name: '英语', flag: '🇬🇧' },
  { code: 'japanese', name: '日语', flag: '🇯🇵' },
  { code: 'korean', name: '韩语', flag: '🇰🇷' },
];

export default function Courses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedLang, setSelectedLang] = useState('english');
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadCourses();
  }, [selectedLang, selectedLevel]);

  const loadCourses = async () => {
    setLoading(true);
    try {
      let url = `/courses?language=${selectedLang}`;
      if (selectedLevel) url += `&level=${selectedLevel}`;
      const data = await api.get<any[]>(url);
      setCourses(data);
    } catch (err) {
      console.error('Failed to load courses:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-brand-orange" />
          课程中心
        </h1>
        <p className="text-brand-muted mt-1">选择适合你的课程开始学习</p>
      </div>

      {/* Language tabs */}
      <div className="flex gap-3 mb-6">
        {languageTabs.map((lang) => (
          <button
            key={lang.code}
            onClick={() => setSelectedLang(lang.code)}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              selectedLang === lang.code
                ? 'bg-brand-orange/20 text-brand-orange border border-brand-orange/30'
                : 'bg-white/5 text-brand-muted border border-white/10 hover:bg-white/10'
            }`}
          >
            {lang.flag} {lang.name}
          </button>
        ))}
      </div>

      {/* Level filter */}
      <div className="flex items-center gap-2 mb-6">
        <Filter className="w-4 h-4 text-brand-muted" />
        {levels.map((level) => (
          <button
            key={level.key || 'all'}
            onClick={() => setSelectedLevel(level.key)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
              selectedLevel === level.key
                ? 'bg-brand-orange text-white'
                : 'bg-white/5 text-brand-muted hover:bg-white/10'
            }`}
          >
            {level.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map((course, index) => (
            <Card
              key={course.id}
              onClick={() => navigate(`/courses/${course.id}`)}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    course.level === 'beginner' ? 'bg-green-500/20 text-green-400' :
                    course.level === 'intermediate' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-purple-500/20 text-purple-400'
                  }`}>
                    {getLevelLabel(course.level)}
                  </span>
                </div>
                <span className="text-xs text-brand-muted">{course.unitCount}个单元</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{course.title}</h3>
              <p className="text-sm text-brand-muted mb-4 line-clamp-2">{course.description}</p>
              <ProgressBar value={course.progress} size="sm" color="bg-gradient-to-r from-brand-orange to-brand-green" />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}