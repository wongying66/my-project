import * as courseRepo from '../repositories/courseRepo.js';

export function getLanguages() {
  return courseRepo.getAllLanguages();
}

export function getCourses(languageCode: string, level: string | null, userId: number) {
  const lang = courseRepo.getLanguageByCode(languageCode);
  if (!lang) return [];

  const validLevel = level && ['beginner', 'intermediate', 'advanced'].includes(level)
    ? (level as 'beginner' | 'intermediate' | 'advanced')
    : null;

  return courseRepo.getCoursesByLanguageAndLevel(lang.id, validLevel, userId);
}

export function getCourseDetail(courseId: number, userId: number) {
  return courseRepo.getCourseDetail(courseId, userId);
}

export function getUnitContent(unitId: number) {
  return courseRepo.getUnitContent(unitId);
}