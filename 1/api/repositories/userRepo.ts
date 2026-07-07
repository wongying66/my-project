import { getCollection, getNextId, saveDb } from '../db.js';

export interface User {
  id: number;
  email: string;
  password_hash: string;
  nickname: string;
  target_language_id: number | null;
  total_points: number;
  current_streak: number;
  created_at: string;
}

export interface UserProfile {
  id: number;
  email: string;
  nickname: string;
  target_language_id: number | null;
  total_points: number;
  current_streak: number;
  created_at: string;
}

export function findByEmail(email: string): User | undefined {
  return getCollection('users').find((u: User) => u.email === email);
}

export function findById(id: number): User | undefined {
  return getCollection('users').find((u: User) => u.id === id);
}

export function create(email: string, passwordHash: string, nickname: string, targetLanguageId: number): number {
  const users = getCollection('users');
  const id = getNextId('users');
  users.push({
    id,
    email,
    password_hash: passwordHash,
    nickname,
    target_language_id: targetLanguageId,
    total_points: 0,
    current_streak: 0,
    created_at: new Date().toISOString(),
  });
  saveDb();
  return id;
}

export function updatePoints(userId: number, points: number): void {
  const users = getCollection('users');
  const user = users.find((u: User) => u.id === userId);
  if (user) {
    user.total_points += points;
    saveDb();
  }
}

export function updateStreak(userId: number, streak: number): void {
  const users = getCollection('users');
  const user = users.find((u: User) => u.id === userId);
  if (user) {
    user.current_streak = streak;
    saveDb();
  }
}

export function updateTargetLanguage(userId: number, languageId: number): void {
  const users = getCollection('users');
  const user = users.find((u: User) => u.id === userId);
  if (user) {
    user.target_language_id = languageId;
    saveDb();
  }
}