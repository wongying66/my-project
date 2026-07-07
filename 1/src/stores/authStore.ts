import { create } from 'zustand';

interface User {
  id: number;
  email: string;
  nickname: string;
  target_language_id: number | null;
  total_points: number;
  current_streak: number;
  created_at: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  updatePoints: (points: number) => void;
  updateStreak: (streak: number) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  isAuthenticated: !!localStorage.getItem('token'),
  setAuth: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ token, user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ token: null, user: null, isAuthenticated: false });
  },
  updatePoints: (points) => {
    set((state) => {
      if (state.user) {
        const updated = { ...state.user, total_points: state.user.total_points + points };
        localStorage.setItem('user', JSON.stringify(updated));
        return { user: updated };
      }
      return state;
    });
  },
  updateStreak: (streak) => {
    set((state) => {
      if (state.user) {
        const updated = { ...state.user, current_streak: streak };
        localStorage.setItem('user', JSON.stringify(updated));
        return { user: updated };
      }
      return state;
    });
  },
}));