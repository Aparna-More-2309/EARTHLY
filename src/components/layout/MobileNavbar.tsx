import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Home, Compass, Calendar, Users, User } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/events', label: 'Events', icon: Calendar },
  { to: '/communities', label: 'Groups', icon: Users },
  { to: '/profile', label: 'Profile', icon: User },
];

/** Floating pill tab bar for small screens (the top navbar hides its links below md). */
export const MobileBottomNav: React.FC = () => {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-3 inset-x-3 z-40 h-[62px] glass rounded-[22px] border border-[var(--border-strong)] shadow-[0_16px_40px_-16px_rgba(0,0,0,0.35)] grid grid-cols-5 px-1.5"
    >
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
        const active = pathname === to || pathname.startsWith(`${to}/`);
        return (
          <NavLink
            key={to}
            to={to}
            className={`relative flex flex-col items-center justify-center gap-0.5 my-1.5 rounded-[16px] text-[10.5px] font-medium transition-colors duration-300 ${
              active ? 'text-white dark:text-[var(--t-ink)]' : 'text-[var(--text-muted)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId="mobile-nav-pill"
                className="absolute inset-0 rounded-[16px] bg-[var(--t-800)] dark:bg-[var(--t-accent)]"
                transition={{ type: 'spring', stiffness: 170, damping: 24, mass: 0.9 }}
              />
            )}
            <Icon className="relative w-[19px] h-[19px]" />
            <span className="relative">{label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
