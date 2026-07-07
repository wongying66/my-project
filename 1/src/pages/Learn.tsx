import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { ArrowLeft, ArrowRight, RotateCcw, Volume2, Mic, CheckCircle2, XCircle } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

export default function Learn() {
  const { courseId, unitId } = useParams();
  const navigate = useNavigate();
  const { updatePoints, updateStreak } = useAuthStore();
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [fillAnswer, setFillAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    loadContent();
  }, [unitId]);

  const loadContent = async () => {
    setLoading(true);
    try {
      const data = await api.get<any>(`/learn/${unitId}`);
      setContent(data);
    } catch (err) {
      console.error('Failed to load unit:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = useCallback(async () => {
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    try {
      const result = await api.post<any>(`/learn/${unitId}/complete`, {
        courseId: parseInt(courseId || '0'),
        score,
        timeSpent,
      });
      updatePoints(result.xpGained);
      setCompleted(true);
      if (result.newAchievement) {
        alert(`恭喜获得新成就：${result.newAchievement.name}`);
      }
      // 自动打卡
      try {
        const checkinResult = await api.post<any>('/community/checkin');
        updateStreak(checkinResult.streak);
      } catch {}
    } catch (err) {
      console.error('Failed to complete unit:', err);
    }
  }, [courseId, unitId, score, startTime, updatePoints, updateStreak]);

  const currentExercise = content?.exercises?.[currentIndex];

  const handleCheck = () => {
    if (!currentExercise) return;
    let correct = false;
    const userAnswer = currentExercise.type === 'fill' ? fillAnswer : selectedAnswer;
    correct = userAnswer?.toLowerCase().trim() === currentExercise.answer.toLowerCase().trim();
    setIsCorrect(correct);
    setShowResult(true);
    if (correct) setScore((s) => s + 20);
  };

  const handleNext = () => {
    if (currentIndex + 1 < (content?.exercises?.length || 0)) {
      setCurrentIndex((i) => i + 1);
      setFlipped(false);
      setSelectedAnswer(null);
      setFillAnswer('');
      setShowResult(false);
    } else {
      handleComplete();
    }
  };

  const handleRetry = () => {
    setSelectedAnswer(null);
    setFillAnswer('');
    setShowResult(false);
  };

  if (loading) return <LoadingSpinner />;
  if (!content) return <div className="text-center py-20 text-brand-muted">内容不存在</div>;
  if (completed) {
    return (
      <div className="max-w-lg mx-auto text-center py-20 animate-fade-in">
        <CheckCircle2 className="w-20 h-20 text-brand-green mx-auto mb-6" />
        <h1 className="text-3xl font-black text-white mb-4">单元完成！</h1>
        <p className="text-brand-muted mb-2">获得积分：+{score}</p>
        <p className="text-brand-muted mb-8">你已经完成了这个单元的学习</p>
        <div className="flex gap-4 justify-center">
          <Button variant="secondary" onClick={() => navigate(`/courses/${courseId}`)}>
            返回课程
          </Button>
          <Button onClick={() => navigate('/')}>回到首页</Button>
        </div>
      </div>
    );
  }

  const renderExercise = () => {
    if (!currentExercise) return null;

    switch (currentExercise.type) {
      case 'flashcard':
        return (
          <div className="text-center">
            <div
              className={`flip-card cursor-pointer mb-6 ${flipped ? 'flipped' : ''}`}
              onClick={() => setFlipped(!flipped)}
            >
              <div className="flip-card-inner">
                <div className="flip-card-front glass-card p-12 min-h-[200px] flex items-center justify-center">
                  <div>
                    <p className="text-4xl font-black text-white mb-4">{currentExercise.question}</p>
                    <p className="text-xs text-brand-muted">点击翻转查看释义</p>
                  </div>
                </div>
                <div className="flip-card-back glass-card p-12 min-h-[200px] flex items-center justify-center absolute inset-0">
                  <p className="text-2xl font-bold text-brand-green">{currentExercise.answer}</p>
                </div>
              </div>
            </div>
            <Button onClick={handleNext}>{flipped ? '下一题' : '我会了，下一题'}</Button>
          </div>
        );

      case 'choice':
        const options = JSON.parse(currentExercise.options || '[]');
        return (
          <div>
            <h3 className="text-xl font-bold text-white text-center mb-8">{currentExercise.question}</h3>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {options.map((opt: string) => {
                let buttonStyle = 'bg-white/5 text-brand-text hover:bg-white/10';
                if (showResult) {
                  if (opt === currentExercise.answer) {
                    buttonStyle = 'bg-green-500/20 text-green-400 border-green-500/30';
                  } else if (opt === selectedAnswer && !isCorrect) {
                    buttonStyle = 'bg-red-500/20 text-red-400 border-red-500/30';
                  }
                } else if (opt === selectedAnswer) {
                  buttonStyle = 'bg-brand-orange/20 text-brand-orange border-brand-orange/30';
                }
                return (
                  <button
                    key={opt}
                    onClick={() => !showResult && setSelectedAnswer(opt)}
                    className={`p-4 rounded-xl border border-white/10 text-sm font-medium transition-all duration-200 ${buttonStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-center gap-3">
              {!showResult ? (
                <Button onClick={handleCheck} disabled={!selectedAnswer}>确认</Button>
              ) : (
                <>
                  {!isCorrect && <Button variant="secondary" onClick={handleRetry}>重试</Button>}
                  <Button onClick={handleNext}>下一题</Button>
                </>
              )}
            </div>
          </div>
        );

      case 'fill':
        return (
          <div>
            <h3 className="text-xl font-bold text-white text-center mb-8">{currentExercise.question}</h3>
            <div className="max-w-md mx-auto mb-6">
              <input
                type="text"
                value={fillAnswer}
                onChange={(e) => setFillAnswer(e.target.value)}
                placeholder="请输入答案"
                className={`w-full px-4 py-4 bg-white/5 border rounded-xl text-white text-center text-lg placeholder:text-brand-muted/50 focus:outline-none transition-all ${
                  showResult
                    ? isCorrect
                      ? 'border-green-500/50 bg-green-500/10'
                      : 'border-red-500/50 bg-red-500/10'
                    : 'border-white/10 focus:border-brand-orange/50'
                }`}
                disabled={showResult}
              />
              {showResult && (
                <p className={`text-sm mt-2 text-center ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                  {isCorrect ? '回答正确！' : `正确答案：${currentExercise.answer}`}
                </p>
              )}
            </div>
            <div className="flex justify-center gap-3">
              {!showResult ? (
                <Button onClick={handleCheck} disabled={!fillAnswer}>确认</Button>
              ) : (
                <>
                  {!isCorrect && <Button variant="secondary" onClick={handleRetry}>重试</Button>}
                  <Button onClick={handleNext}>下一题</Button>
                </>
              )}
            </div>
          </div>
        );

      case 'speak':
        return (
          <div className="text-center">
            <h3 className="text-xl font-bold text-white mb-4">跟读以下句子</h3>
            <div className="glass-card p-8 mb-6 inline-block">
              <p className="text-3xl font-bold text-white mb-2">{currentExercise.question}</p>
              <p className="text-sm text-brand-muted">{currentExercise.answer}</p>
            </div>
            <div className="flex justify-center gap-4 mb-6">
              <button className="w-16 h-16 rounded-full bg-brand-orange/20 border border-brand-orange/30 flex items-center justify-center hover:bg-brand-orange/30 transition-all">
                <Volume2 className="w-7 h-7 text-brand-orange" />
              </button>
              <button className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center hover:bg-red-500/30 transition-all animate-pulse">
                <Mic className="w-7 h-7 text-red-400" />
              </button>
            </div>
            <p className="text-xs text-brand-muted mb-4">点击麦克风开始录音跟读</p>
            <Button onClick={handleNext}>下一题</Button>
          </div>
        );

      case 'listen':
        return (
          <div className="text-center">
            <h3 className="text-xl font-bold text-white mb-6">听力练习</h3>
            <div className="glass-card p-8 mb-6 inline-flex items-center gap-4">
              <button className="w-14 h-14 rounded-full bg-brand-orange/20 border border-brand-orange/30 flex items-center justify-center hover:bg-brand-orange/30 transition-all">
                <Volume2 className="w-7 h-7 text-brand-orange" />
              </button>
              <span className="text-sm text-brand-muted">点击播放音频</span>
            </div>
            <p className="text-sm text-brand-muted mb-4">请根据听到的内容选择或填写答案</p>
            <p className="text-lg text-white mb-6">{currentExercise.question}</p>
            <Button onClick={handleNext}>下一题</Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate(`/courses/${courseId}`)}
        className="flex items-center gap-2 text-brand-muted hover:text-white mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回课程
      </button>

      {/* Progress */}
      <div className="flex items-center justify-between mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-black text-white">{content.unit.title}</h1>
          <p className="text-sm text-brand-muted mt-1">
            练习 {currentIndex + 1} / {content.exercises.length}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {Array.from({ length: content.exercises.length }).map((_, i) => (
            <div
              key={i}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                i < currentIndex ? 'bg-brand-green' : i === currentIndex ? 'bg-brand-orange w-4' : 'bg-white/20'
              }`}
            />
          ))}
        </div>
      </div>

      <Card className="animate-slide-up min-h-[300px]">
        {renderExercise()}
      </Card>
    </div>
  );
}