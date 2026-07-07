import { getCollection } from '../db.js';

export interface Language {
  id: number;
  code: string;
  name: string;
  flag: string;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  language_id: number;
  level: 'beginner' | 'intermediate' | 'advanced';
  sort_order: number;
  unitCount: number;
  progress: number;
}

export interface Unit {
  id: number;
  course_id: number;
  title: string;
  order: number;
  type: 'vocabulary' | 'grammar' | 'speaking' | 'listening';
  completed: boolean;
}

export interface Exercise {
  id: number;
  unit_id: number;
  type: 'flashcard' | 'choice' | 'fill' | 'speak' | 'listen';
  question: string;
  options: string | null;
  answer: string;
}

export function getAllLanguages(): Language[] {
  return getCollection('languages');
}

export function getLanguageByCode(code: string): Language | undefined {
  return getCollection('languages').find((l: Language) => l.code === code);
}

export function getCoursesByLanguageAndLevel(
  languageId: number,
  level: 'beginner' | 'intermediate' | 'advanced' | null,
  userId: number
): Course[] {
  const courses = getCollection('courses').filter((c: any) => c.language_id === languageId);
  const units = getCollection('units');
  const progress = getCollection('user_progress');

  if (level) {
    return courses.filter((c: any) => c.level === level).map((c: any) => {
      const courseUnits = units.filter((u: any) => u.course_id === c.id);
      const completedUnits = progress.filter((p: any) => p.user_id === userId && p.course_id === c.id && p.completed).length;
      return {
        ...c,
        unitCount: courseUnits.length,
        progress: courseUnits.length > 0 ? (completedUnits / courseUnits.length) * 100 : 0,
      };
    });
  }

  return courses.map((c: any) => {
    const courseUnits = units.filter((u: any) => u.course_id === c.id);
    const completedUnits = progress.filter((p: any) => p.user_id === userId && p.course_id === c.id && p.completed).length;
    return {
      ...c,
      unitCount: courseUnits.length,
      progress: courseUnits.length > 0 ? (completedUnits / courseUnits.length) * 100 : 0,
    };
  });
}

export function getCourseDetail(courseId: number, userId: number): { course: Course; units: Unit[] } | null {
  const courses = getCollection('courses');
  const course = courses.find((c: any) => c.id === courseId);
  if (!course) return null;

  const allUnits = getCollection('units');
  const progress = getCollection('user_progress');

  const courseUnits = allUnits.filter((u: any) => u.course_id === courseId);
  const completedUnits = progress.filter((p: any) => p.user_id === userId && p.course_id === courseId && p.completed).length;

  const courseData: Course = {
    ...course,
    unitCount: courseUnits.length,
    progress: courseUnits.length > 0 ? (completedUnits / courseUnits.length) * 100 : 0,
  };

  const units = courseUnits.map((u: any) => ({
    ...u,
    completed: progress.some((p: any) => p.user_id === userId && p.unit_id === u.id && p.completed),
  }));

  return { course: courseData, units };
}

export function getUnitContent(unitId: number): { unit: Unit; exercises: Exercise[] } | null {
  const allUnits = getCollection('units');
  const unit = allUnits.find((u: any) => u.id === unitId);
  if (!unit) return null;

  const allExercises = getCollection('exercises');
  const exercises = allExercises.filter((e: any) => e.unit_id === unitId);

  return { unit, exercises };
}