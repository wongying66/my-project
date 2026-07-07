import { useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';
import { BookOpen } from 'lucide-react';
import { getLevelLabel } from '../../utils/format';

interface Course {
  id: number;
  title: string;
  description: string;
  level: string;
  unitCount: number;
  progress: number;
}

interface CourseRecommendProps {
  courses: Course[];
}

export default function CourseRecommend({ courses }: CourseRecommendProps) {
  const navigate = useNavigate();

  return (
    <div className="mb-8">
      <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-brand-orange" />
        推荐课程
      </h2>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {courses.slice(0, 4).map((course, index) => (
          <Card
            key={course.id}
            className="min-w-[280px] flex-shrink-0 animate-fade-in"
            onClick={() => navigate(`/courses`)}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-start justify-between mb-3">
              <span className="text-xs px-2 py-1 rounded-full bg-brand-orange/20 text-brand-orange">
                {getLevelLabel(course.level)}
              </span>
              <span className="text-xs text-brand-muted">{course.unitCount}个单元</span>
            </div>
            <h3 className="text-base font-bold text-white mb-1">{course.title}</h3>
            <p className="text-xs text-brand-muted mb-4 line-clamp-2">{course.description}</p>
            <ProgressBar value={course.progress} size="sm" color="bg-gradient-to-r from-brand-orange to-brand-green" />
          </Card>
        ))}
      </div>
    </div>
  );
}