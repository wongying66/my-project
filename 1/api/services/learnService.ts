import * as progressRepo from '../repositories/progressRepo.js';
import * as userRepo from '../repositories/userRepo.js';
import * as achievementRepo from '../repositories/achievementRepo.js';

export function completeUnit(userId: number, unitId: number, courseId: number, score: number, timeSpent: number) {
  if (unitId <= 0) {
    return { error: '无效的单元ID' };
  }

  progressRepo.completeUnit(userId, unitId, courseId, score, timeSpent);

  // 增加积分
  const xpGained = Math.round(score * 10 + timeSpent * 0.1);
  userRepo.updatePoints(userId, xpGained);

  // 检查成就
  let newAchievement = null;
  const totalUnits = progressRepo.getTotalCompletedUnits(userId);
  if (totalUnits === 1) {
    newAchievement = achievementRepo.checkAndAwardBadge(userId, 'complete_first_unit');
  }

  // 检查技能成就
  const typeStats = progressRepo.getCompletedUnitsByType(userId);
  const allTypes = ['vocabulary', 'grammar', 'speaking', 'listening'];
  const allSkills5 = allTypes.every(t => (typeStats[t] || 0) >= 5);
  if (allSkills5) {
    const badge = achievementRepo.checkAndAwardBadge(userId, 'all_skills_5');
    if (badge) newAchievement = badge;
  }

  // 检查积分成就
  const user = userRepo.findById(userId);
  if (user && user.total_points >= 1000) {
    const badge = achievementRepo.checkAndAwardBadge(userId, 'points_1000');
    if (badge) newAchievement = badge;
  }

  return { xpGained, newAchievement };
}

export function getProgress(userId: number) {
  return progressRepo.getProgressSummary(userId);
}