import * as progressRepo from '../repositories/progressRepo.js';

export function getProgress(userId: number) {
  return progressRepo.getProgressSummary(userId);
}