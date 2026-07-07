import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import {
  Home,
  BookOpen,
  BarChart3,
  MessageCircle,
  Trophy,
  LogOut,
  Globe,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: Home, label: '首页' },
  { to: '/courses', icon: BookOpen, label: '课程中心' },
  { to: '/dashboard', icon: BarChart3, label: '学习仪表盘' },
  { to: '/community', icon: MessageCircle, label: '社区' },
  { to: '/achievements', icon: Trophy, label: '成就中心' },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-[260px] bg-black/30 backdrop-blur-xl border-r border-white/5 flex flex-col z-40">
      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <Globe className="w-8 h-8 text-brand-orange" />
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">LinguaLearn</h1>
            <p className="text-xs text-brand-muted">多语种学习平台</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-brand-orange/20 text-brand-orange border border-brand-orange/20'
                  : 'text-brand-muted hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User Info */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-brand-orange/20 flex items-center justify-center">
            <span className="text-brand-orange font-bold text-lg">
              {user?.nickname?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.nickname}</p>
            <p className="text-xs text-brand-muted truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-brand-muted hover:bg-white/5 hover:text-red-400 transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          退出登录
        </button>
      </div>
    </aside>
  );
}