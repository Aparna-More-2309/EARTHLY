import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  Compass,
  Calendar,
  Users,
  Bell,
  Plus,
  Settings,
  User,
  LayoutGrid,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandWordmark } from '../common/BrandWordmark';
import { Avatar } from '../common/Avatar';
import { ThemeSwitcher } from '../common/ThemeSwitcher';

const NAV_ITEMS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/events', label: 'Events', icon: Calendar },
  { to: '/communities', label: 'Communities', icon: Users },
];

/** Set after the first mount so route changes don't replay the navbar entrance. */
let navbarIntroPlayed = false;

export const TopNavbar: React.FC = () => {
  const { currentUser, unreadNotificationsCount, setCreateEventOpen } = useApp();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const isActive = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  // Each page mounts its own navbar; only play the drop-in the first time.
  const playIntro = !navbarIntroPlayed;
  useEffect(() => {
    navbarIntroPlayed = true;
  }, []);

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-5 pt-3">
      <motion.div
        initial={playIntro ? { y: -24, opacity: 0 } : false}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        className={`max-w-[1320px] mx-auto glass rounded-[20px] border transition-all duration-300 ${
          scrolled
            ? 'border-[var(--border-strong)] shadow-[0_12px_32px_-18px_color-mix(in_srgb,var(--t-800)_45%,transparent)]'
            : 'border-[var(--border-subtle)]'
        }`}
      >
        <div className="h-[60px] px-3 sm:px-4 flex items-center justify-between gap-4">
          <Link to="/home" aria-label="Earthly Home" className="pl-1 shrink-0">
            <BrandWordmark size="md" />
          </Link>

          {/* Desktop nav pills with sliding indicator */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1 p-1 rounded-[14px] bg-[var(--bg-subtle)]/80"
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = isActive(to);
              return (
                <NavLink
                  key={to}
                  to={to}
                  className={`relative px-3.5 lg:px-4 py-2 rounded-[11px] text-[13.5px] font-medium whitespace-nowrap transition-colors duration-300 ${
                    active
                      ? 'text-white dark:text-[var(--t-ink)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-0 rounded-[11px] bg-[var(--t-800)] dark:bg-[var(--t-accent)]"
                      transition={{ type: 'spring', stiffness: 170, damping: 24, mass: 0.9 }}
                    />
                  )}
                  <span className="relative flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    {label}
                  </span>
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setCreateEventOpen(true)}
              className="group inline-flex items-center gap-1.5 h-10 px-3 sm:px-4 rounded-[12px] bg-[var(--t-500)] hover:bg-[var(--t-600)] text-white text-[13px] font-semibold cursor-pointer shadow-[0_8px_20px_-10px_color-mix(in_srgb,var(--t-500)_80%,transparent)]"
            >
              <Plus className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
              <span className="hidden sm:inline">Create Event</span>
              <span className="sm:hidden">Event</span>
            </motion.button>

            <ThemeSwitcher />

            <Link
              to="/notifications"
              aria-label={`Notifications${unreadNotificationsCount ? `, ${unreadNotificationsCount} unread` : ''}`}
              className={`relative w-10 h-10 inline-flex items-center justify-center rounded-[12px] transition-colors ${
                isActive('/notifications')
                  ? 'bg-[var(--bg-sage)] text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <Bell className="w-[19px] h-[19px]" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[#E88976] animate-ping-soft" />
                  <span className="relative min-w-[16px] h-[16px] px-1 rounded-full bg-[#E88976] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotificationsCount}
                  </span>
                </span>
              )}
            </Link>

            {/* Avatar menu */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-1.5 p-1 pr-2 rounded-[14px] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                <Avatar
                  name={currentUser.name}
                  initials={currentUser.avatarText}
                  color={currentUser.avatarColor}
                  size="sm"
                />
                <ChevronDown
                  className={`hidden sm:block w-4 h-4 text-[var(--text-muted)] transition-transform ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2 w-60 origin-top-right rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[0_24px_48px_-20px_rgba(0,0,0,0.35)] p-2"
                  >
                    <div className="px-3 py-2.5 mb-1 border-b border-[var(--border-subtle)]">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        @{currentUser.username}
                      </p>
                    </div>
                    {[
                      { to: '/profile', label: 'My Profile', icon: User },
                      { to: '/settings', label: 'Settings', icon: Settings },
                      { to: '/', label: 'Earthly Overview', icon: LayoutGrid },
                    ].map(({ to, label, icon: Icon }) => (
                      <Link
                        key={to}
                        to={to}
                        role="menuitem"
                        className="flex items-center gap-3 px-3 py-2 rounded-[10px] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                      >
                        <Icon className="w-4 h-4" />
                        {label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>
    </header>
  );
};
