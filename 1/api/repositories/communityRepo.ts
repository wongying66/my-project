import { getCollection, getNextId, saveDb } from '../db.js';

export interface Topic {
  id: number;
  user_id: number;
  title: string;
  content: string;
  language: string;
  likes: number;
  comments: number;
  created_at: string;
  author: string;
}

export function getTopics(language: string | null, limit: number): Topic[] {
  const topics = getCollection('topics');
  const users = getCollection('users');

  let filtered = topics;
  if (language) {
    filtered = topics.filter((t: any) => t.language === language);
  }

  return filtered
    .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit)
    .map((t: any) => {
      const author = users.find((u: any) => u.id === t.user_id);
      return {
        ...t,
        comments: 0,
        author: author?.nickname || '未知用户',
      };
    });
}

export function createTopic(userId: number, title: string, content: string, language: string): number {
  const topics = getCollection('topics');
  const id = getNextId('topics');
  topics.push({
    id,
    user_id: userId,
    title,
    content,
    language,
    likes: 0,
    created_at: new Date().toISOString(),
  });
  saveDb();
  return id;
}

export function isCheckedIn(userId: number, date: string): boolean {
  return getCollection('checkins').some((c: any) => c.user_id === userId && c.checkin_date === date);
}

export function createCheckin(userId: number, date: string, streak: number): void {
  getCollection('checkins').push({
    id: getNextId('checkins'),
    user_id: userId,
    checkin_date: date,
    streak,
  });
  saveDb();
}

export function getCheckinStreak(userId: number): number {
  const checkins = getCollection('checkins').filter((c: any) => c.user_id === userId);
  if (checkins.length === 0) return 0;
  const last = checkins.sort((a: any, b: any) => new Date(b.checkin_date).getTime() - new Date(a.checkin_date).getTime())[0];
  return last.streak;
}