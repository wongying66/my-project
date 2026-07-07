import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import api from '../utils/api';
import LanguageSelector from '../components/home/LanguageSelector';
import StudyOverview from '../components/home/StudyOverview';
import CourseRecommend from '../components/home/CourseRecommend';
import DailyGoal from '../components/home/DailyGoal';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function Home() {
  const { user } = useAuthStore();
  const [selectedLang, setSelectedLang] = useState('english');
  const [courses, setCourses] = useState<any[]>([]);
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedLang]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [coursesData, progressData] = await Promise.all([
        api.get<any[]>(`/courses?language=${selectedLang}`),
        api.get<any>('/progress'),
      ]);
      setCourses(coursesData);
      setProgress(progressData);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-black text-white">
          欢迎回来，{user?.nickname}
        </h1>
        <p className="text-brand-muted mt-1">继续你的语言学习之旅</p>
      </div>

      <LanguageSelector
        selected={selectedLang}
        onSelect={setSelectedLang}
      />

      {progress && (
        <StudyOverview
          totalDays={progress.totalDays}
          streak={progress.streak}
          completedUnits={progress.masteredWords / 5}
        />
      )}

      {progress && (
        <DailyGoal
          completed={progress.dailyActivity?.slice(-1)[0]?.count || 0}
          target={5}
        />
      )}

      <CourseRecommend courses={courses} />
    </div>
  );
}