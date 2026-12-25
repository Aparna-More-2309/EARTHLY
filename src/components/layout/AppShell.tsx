import React from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { TopNavbar } from './TopNavbar';
import { UpcomingEventsTicker } from './UpcomingEventsTicker';
import { RightSidebar } from './RightSidebar';
import { MobileBottomNav } from './MobileNavbar';
import { ThemeParticles } from '../common/ThemeParticles';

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
      {/* Soft ambient blobs for depth */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden -z-0">
        <div className="absolute -top-40 -left-32 w-[420px] h-[420px] bg-[var(--t-500)]/10 blur-3xl animate-blob" />
        <div
          className="absolute top-1/3 -right-40 w-[460px] h-[460px] bg-[var(--t-accent)]/10 blur-3xl animate-blob"
          style={{ animationDelay: '-6s' }}
        />
        <ThemeParticles count={8} className="opacity-50" />
      </div>

      <TopNavbar />
      {pathname !== '/events' && <UpcomingEventsTicker />}

      <div className="relative max-w-[1320px] mx-auto px-3 sm:px-5 flex items-start gap-6">
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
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
