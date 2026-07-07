import * as achievementRepo from '../repositories/achievementRepo.js';

export function getAchievements(userId: number) {
  const badges = achievementRepo.getAllBadges(userId);
  const leaderboard = achievementRepo.getLeaderboard(20);

  return { badges, leaderboard };
}