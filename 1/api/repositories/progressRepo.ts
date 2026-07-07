import { getCollection, getNextId, saveDb } from '../db.js';

export interface ProgressSummary {
  totalDays: number;
  streak: number;
  totalHours: number;
  completedCourses: number;
  masteredWords: number;
  averageScore: number;
  dailyActivity: { date: string; count: number }[];
  skillRadar: {
    reading: number;
    listening: number;
    speaking: number;
    writing: number;
    grammar: number;
  };
}

export function isUnitCompleted(userId: number, unitId: number): boolean {
  return getCollection('user_progress').some((p: any) => p.user_id === userId && p.unit_id === unitId && p.completed);
}

export function completeUnit(userId: number, unitId: number, courseId: number, score: number, timeSpent: number): void {
  const progress = getCollection('user_progress');
  const existing = progress.find((p: any) => p.user_id === userId && p.unit_id === unitId);

  if (existing) {
    existing.completed = true;
    existing.score = score;
    existing.time_spent += timeSpent;
    existing.completed_at = new Date().toISOString();
  } else {
    progress.push({
      id: getNextId('user_progress'),
      user_id: userId,
      unit_id: unitId,
      course_id: courseId,
      completed: true,
      score,
      time_spent: timeSpent,
      completed_at: new Date().toISOString(),
    });
  }
  saveDb();
}

export function getProgressSummary(userId: number): ProgressSummary {
  const progress = getCollection('user_progress');
  const units = getCollection('units');
  const users = getCollection('users');

  const userProgress = progress.filter((p: any) => p.user_id === userId && p.completed);
  const user = users.find((u: any) => u.id === userId);

  // 基础统计
  const uniqueDates = new Set(userProgress.map((p: any) => p.completed_at?.split('T')[0]));
  const totalSeconds = userProgress.reduce((sum: number, p: any) => sum + (p.time_spent || 0), 0);
  const uniqueCourses = new Set(userProgress.map((p: any) => p.course_id));
  const totalScore = userProgress.reduce((sum: number, p: any) => sum + (p.score || 0), 0);

  // 技能雷达
  const typeMap: Record<string, number> = {};
  for (const p of userProgress) {
    const unit = units.find((u: any) => u.id === p.unit_id);
    if (unit) {
      typeMap[unit.type] = (typeMap[unit.type] || 0) + 1;
    }
  }

  const maxPossible = 10;
  const skillRadar = {
    reading: Math.min(100, ((typeMap.vocabulary || 0) / maxPossible) * 100),
    grammar: Math.min(100, ((typeMap.grammar || 0) / maxPossible) * 100),
    speaking: Math.min(100, ((typeMap.speaking || 0) / maxPossible) * 100),
    listening: Math.min(100, ((typeMap.listening || 0) / maxPossible) * 100),
    writing: 0,
  };

  // 每日活动
  const dateMap: Record<string, number> = {};
  for (const p of userProgress) {
    const date = p.completed_at?.split('T')[0];
    if (date) {
      dateMap[date] = (dateMap[date] || 0) + 1;
    }
  }
  const dailyActivity = Object.entries(dateMap).map(([date, count]) => ({ date, count }));

  return {
    totalDays: uniqueDates.size,
    streak: user?.current_streak || 0,
    totalHours: Math.round((totalSeconds / 60 / 60) * 10) / 10,
    completedCourses: uniqueCourses.size,
    masteredWords: userProgress.length * 5,
    averageScore: userProgress.length > 0 ? Math.round(totalScore / userProgress.length) : 0,
    dailyActivity,
    skillRadar,
  };
}

export function getTotalCompletedUnits(userId: number): number {
  return getCollection('user_progress').filter((p: any) => p.user_id === userId && p.completed).length;
}

export function getCompletedUnitsByType(userId: number): Record<string, number> {
  const progress = getCollection('user_progress');
  const units = getCollection('units');
  const map: Record<string, number> = {};

  for (const p of progress) {
    if (p.user_id !== userId || !p.completed) continue;
    const unit = units.find((u: any) => u.id === p.unit_id);
    if (unit) {
      map[unit.type] = (map[unit.type] || 0) + 1;
    }
  }
  return map;
}