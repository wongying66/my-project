import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import ProgressBar from '../components/common/ProgressBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { ArrowLeft, Play, CheckCircle2 } from 'lucide-react';
import { getTypeLabel, getTypeColor, getTypeBg } from '../utils/format';

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDetail();
  }, [id]);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const data = await api.get<any>(`/courses/${id}`);
      setDetail(data);
    } catch (err) {
      console.error('Failed to load course detail:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!detail) return <div className="text-center py-20 text-brand-muted">课程不存在</div>;

  const { course, units } = detail;

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/courses')}
        className="flex items-center gap-2 text-brand-muted hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回课程列表
      </button>

      <div className="glass-card p-8 mb-8 animate-fade-in">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-black text-white mb-2">{course.title}</h1>
            <p className="text-sm text-brand-muted">{course.description}</p>
          </div>
          <span className={`text-xs px-3 py-1.5 rounded-full ${
            course.level === 'beginner' ? 'bg-green-500/20 text-green-400' :
            course.level === 'intermediate' ? 'bg-blue-500/20 text-blue-400' :
            'bg-purple-500/20 text-purple-400'
          }`}>
            {course.level === 'beginner' ? '初级' : course.level === 'intermediate' ? '中级' : '高级'}
          </span>
        </div>
        <ProgressBar value={course.progress} size="md" color="bg-gradient-to-r from-brand-orange to-brand-green" />
      </div>

      <h2 className="text-lg font-bold text-white mb-4">课程单元</h2>
      <div className="space-y-3">
        {units.map((unit: any, index: number) => (
          <Card key={unit.id} className="animate-fade-in" style={{ animationDelay: `${index * 80}ms` }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl ${getTypeBg(unit.type)} flex items-center justify-center`}>
                  {unit.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-brand-green" />
                  ) : (
                    <Play className={`w-5 h-5 ${getTypeColor(unit.type)}`} />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{unit.title}</h3>
                  <span className={`text-xs ${getTypeColor(unit.type)}`}>{getTypeLabel(unit.type)}</span>
                </div>
              </div>
              <Button
                variant={unit.completed ? 'ghost' : 'primary'}
                size="sm"
                onClick={() => navigate(`/learn/${course.id}/${unit.id}`)}
              >
                {unit.completed ? '重新学习' : '开始学习'}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}