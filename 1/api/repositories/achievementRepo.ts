import { getCollection, getNextId, saveDb } from '../db.js';

export interface Badge {
  id: number;
  name: string;
  description: string;
  icon: string;
  condition: string;
  earned: boolean;
  earnedAt?: string;
}

export interface LeaderboardEntry {
  rank: number;
  nickname: string;
  points: number;
  streak: number;
}

export function getAllBadges(userId: number): Badge[] {
  const badges = getCollection('badges');
  const userBadges = getCollection('user_badges');

  return badges.map((b: any) => {
    const ub = userBadges.find((ub: any) => ub.user_id === userId && ub.badge_id === b.id);
    return {
      ...b,
      earned: !!ub,
      earnedAt: ub?.earned_at,
    };
  });
}

export function checkAndAwardBadge(userId: number, condition: string): Badge | null {
  const badges = getCollection('badges');
  const badge = badges.find((b: any) => b.condition === condition);
  if (!badge) return null;

  const userBadges = getCollection('user_badges');
  const alreadyAwarded = userBadges.some((ub: any) => ub.user_id === userId && ub.badge_id === badge.id);
  if (alreadyAwarded) return null;

  userBadges.push({
    id: getNextId('user_badges'),
    user_id: userId,
    badge_id: badge.id,
    earned_at: new Date().toISOString(),
  });
  saveDb();

  return { ...badge, earned: true, earnedAt: new Date().toISOString() };
}

export function getLeaderboard(limit: number): LeaderboardEntry[] {
  const users = getCollection('users');
  return users
    .sort((a: any, b: any) => b.total_points - a.total_points)
    .slice(0, limit)
    .map((u: any, index: number) => ({
      rank: index + 1,
      nickname: u.nickname,
      points: u.total_points,
      streak: u.current_streak,
    }));
}