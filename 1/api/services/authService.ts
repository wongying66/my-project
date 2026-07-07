import * as userRepo from '../repositories/userRepo.js';
import bcrypt from 'bcryptjs';
import { generateToken } from '../middleware/auth.js';

export function register(email: string, password: string, nickname: string, targetLanguage: string): { token: string; user: userRepo.UserProfile } | { error: string } {
  const existing = userRepo.findByEmail(email);
  if (existing) {
    return { error: '该邮箱已被注册' };
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const langMap: Record<string, number> = { english: 1, japanese: 2, korean: 3 };
  const langId = langMap[targetLanguage] || 1;

  const userId = userRepo.create(email, passwordHash, nickname, langId);
  const user = userRepo.findById(userId);
  const token = generateToken(userId);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      target_language_id: user.target_language_id,
      total_points: user.total_points,
      current_streak: user.current_streak,
      created_at: user.created_at,
    },
  };
}

export function login(email: string, password: string): { token: string; user: userRepo.UserProfile } | { error: string } {
  const user = userRepo.findByEmail(email);
  if (!user) {
    return { error: '邮箱或密码错误' };
  }

  const isValid = bcrypt.compareSync(password, user.password_hash);
  if (!isValid) {
    return { error: '邮箱或密码错误' };
  }

  const token = generateToken(user.id);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      target_language_id: user.target_language_id,
      total_points: user.total_points,
      current_streak: user.current_streak,
      created_at: user.created_at,
    },
  };
}

export function getProfile(userId: number): userRepo.UserProfile | null {
  const user = userRepo.findById(userId);
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    target_language_id: user.target_language_id,
    total_points: user.total_points,
    current_streak: user.current_streak,
    created_at: user.created_at,
  };
}