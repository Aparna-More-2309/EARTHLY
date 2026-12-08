import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Home,
  Compass,
  Calendar,
  Users,
  User,
  Bell,
  Plus,
  Settings,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandWordmark } from '../common/BrandWordmark';

export const MobileHeader: React.FC = () => {
  const { unreadNotificationsCount, setCreateEventOpen } = useApp();

  return (
    <header className="lg:hidden sticky top-0 z-30 h-[52px] px-4 flex items-center justify-between bg-[var(--bg-surface)]/95 backdrop-blur-sm border-b border-[var(--border-subtle)]">
      <Link to="/home" aria-label="Earthly Home">
        <BrandWordmark size="sm" />
      </Link>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setCreateEventOpen(true)}
          aria-label="Create event"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] bg-[#183D32] text-white text-xs font-medium cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Event</span>
        </button>
        <Link
          to="/notifications"
          aria-label="Notifications"
          className="relative p-2 rounded-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
        >
          <Bell className="w-5 h-5" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E88976] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {unreadNotificationsCount}
            </span>
          )}
        </Link>
        <Link
          to="/settings"
          aria-label="Settings"
          className="p-2 rounded-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
        >
          <Settings className="w-5 h-5" />
        </Link>
      </div>
    </header>
  );
};

export const MobileBottomNav: React.FC = () => {
  const navItems = [
    { to: '/home', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/events', label: 'Events', icon: Calendar },
    { to: '/communities', label: 'Groups', icon: Users },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-[56px] bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] grid grid-cols-5 px-1"
    >
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/profile'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors min-h-[44px] ${
              isActive
                ? 'text-[#183D32] dark:text-[#E8B85C] font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`
          }
        >
          <Icon className="w-[19px] h-[19px]" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
};
