import React from 'react';
import { Sidebar } from './Sidebar';
import { RightSidebar } from './RightSidebar';
import { MobileHeader, MobileBottomNav } from './MobileNavbar';

interface AppShellProps {
  showRightSidebar?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  showRightSidebar = false,
  children,
}) => {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <MobileHeader />
      <div className="max-w-[1440px] mx-auto flex items-start">
        <Sidebar />
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
          <div className={showRightSidebar ? 'max-w-[740px] mx-auto' : 'max-w-[1040px] mx-auto'}>
            {children}
          </div>
        </main>
        {showRightSidebar && <RightSidebar />}
      </div>
      <MobileBottomNav />
    </div>
  );
};
