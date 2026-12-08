import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Home,
  Compass,
  Calendar,
  Users,
  User,
  Bell,
  Settings,
  Plus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandWordmark } from '../common/BrandWordmark';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';

export const Sidebar: React.FC = () => {
  const { currentUser, unreadNotificationsCount, setCreateEventOpen } = useApp();

  const navItems = [
    { to: '/home', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/events', label: 'Events', icon: Calendar },
    { to: '/communities', label: 'Communities', icon: Users },
    { to: '/profile', label: 'My Profile', icon: User },
    {
      to: '/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex flex-col justify-between w-[252px] shrink-0 sticky top-0 h-screen py-6 px-4 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div>
        <div className="px-3 mb-7 flex items-center justify-between">
          <Link to="/home" aria-label="Earthly Home" className="inline-flex items-center">
            <BrandWordmark size="md" />
          </Link>
          <Link
            to="/"
            className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            Overview
          </Link>
        </div>

        <nav aria-label="Main navigation" className="space-y-1">
          {navItems.map(({ to, label, icon: Icon, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/profile'}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-[12px] text-[14.5px] font-medium transition-colors duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--bg-sage)] text-[#183D32] dark:text-[#E7F0E9] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-[19px] h-[19px] shrink-0" />
                <span className="truncate">{label}</span>
              </span>
              {typeof badge === 'number' && badge > 0 && (
                <span className="text-xs font-semibold tabular-nums text-[#347A5A] dark:text-[#E8B85C] ml-2">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 px-1">
          <Button
            variant="primary"
            fullWidth
            onClick={() => setCreateEventOpen(true)}
          >
            <Plus className="w-4 h-4" />
            <span>Create Event</span>
          </Button>
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--border-subtle)]">
        <Link
          to="/profile"
          className="flex items-center gap-3 p-2 rounded-[12px] hover:bg-[var(--bg-subtle)] transition-colors"
        >
          <Avatar
            name={currentUser.name}
            initials={currentUser.avatarText}
            color={currentUser.avatarColor}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--text-primary)] truncate leading-tight">
              {currentUser.name}
            </p>
            <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
              @{currentUser.username}
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
};
