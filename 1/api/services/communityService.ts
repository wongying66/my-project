import * as communityRepo from '../repositories/communityRepo.js';
import * as userRepo from '../repositories/userRepo.js';
import * as achievementRepo from '../repositories/achievementRepo.js';

export function getTopics(language: string | null) {
  return communityRepo.getTopics(language, 50);
}

export function createTopic(userId: number, title: string, content: string, language: string) {
  const topicId = communityRepo.createTopic(userId, title, content, language);

  // 检查成就
  const allTopics = communityRepo.getTopics(null, 100);
  const userTopics = allTopics.filter(t => t.user_id === userId);
  if (userTopics.length >= 5) {
    achievementRepo.checkAndAwardBadge(userId, 'topics_5');
  }

  return topicId;
}

export function checkin(userId: number) {
  const today = new Date().toISOString().split('T')[0];

  if (communityRepo.isCheckedIn(userId, today)) {
    return { error: '今天已经打卡过了' };
  }

  const currentStreak = communityRepo.getCheckinStreak(userId);
  const newStreak = currentStreak + 1;

  communityRepo.createCheckin(userId, today, newStreak);
  userRepo.updateStreak(userId, newStreak);

  // 打卡奖励积分
  const points = 10 + newStreak;
  userRepo.updatePoints(userId, points);

  // 检查成就
  if (newStreak >= 7) {
    achievementRepo.checkAndAwardBadge(userId, 'streak_7');
  }
  if (newStreak >= 30) {
    achievementRepo.checkAndAwardBadge(userId, 'streak_30');
  }

  return { streak: newStreak, points };
}