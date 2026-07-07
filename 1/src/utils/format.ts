export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}小时${minutes}分钟`;
  return `${minutes}分钟`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
}

export function formatFullDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function getLanguageLabel(code: string): string {
  const map: Record<string, string> = { english: '英语', japanese: '日语', korean: '韩语' };
  return map[code] || code;
}

export function getLevelLabel(level: string): string {
  const map: Record<string, string> = { beginner: '初级', intermediate: '中级', advanced: '高级' };
  return map[level] || level;
}

export function getTypeLabel(type: string): string {
  const map: Record<string, string> = { vocabulary: '单词记忆', grammar: '语法练习', speaking: '口语跟读', listening: '听力训练' };
  return map[type] || type;
}

export function getTypeColor(type: string): string {
  const map: Record<string, string> = {
    vocabulary: 'text-blue-400',
    grammar: 'text-purple-400',
    speaking: 'text-orange-400',
    listening: 'text-green-400',
  };
  return map[type] || 'text-gray-400';
}

export function getTypeBg(type: string): string {
  const map: Record<string, string> = {
    vocabulary: 'bg-blue-500/20',
    grammar: 'bg-purple-500/20',
    speaking: 'bg-orange-500/20',
    listening: 'bg-green-500/20',
  };
  return map[type] || 'bg-gray-500/20';
}