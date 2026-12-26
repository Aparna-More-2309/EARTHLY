import React from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { TopNavbar } from './TopNavbar';
import { UpcomingEventsTicker } from './UpcomingEventsTicker';
import { RightSidebar } from './RightSidebar';
import { MobileBottomNav } from './MobileNavbar';
import { AmbientBackground } from '../common/AmbientBackground';

interface AppShellProps {
  showRightSidebar?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  showRightSidebar = false,
  children,
}) => {
  const { pathname } = useLocation();

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Slowly drifting theme colours behind the app */}
      <AmbientBackground intensity="soft" />

      <TopNavbar />
      {pathname !== '/events' && <UpcomingEventsTicker />}

      <div className="relative max-w-[1320px] mx-auto px-3 sm:px-5 flex items-start gap-6">
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 min-w-0 py-6 pb-28 md:pb-12"
        >
          <div className={showRightSidebar ? 'max-w-[760px] mx-auto' : 'max-w-[1080px] mx-auto'}>
            {children}
          </div>
        </motion.main>
        {showRightSidebar && <RightSidebar />}
      </div>

      <MobileBottomNav />
    </div>
  );
};
