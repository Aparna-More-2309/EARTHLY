import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-12 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px]">
      <div className="w-11 h-11 rounded-[12px] bg-[var(--bg-subtle)] text-[var(--text-secondary)] flex items-center justify-center mb-4">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
        {title}
      </h3>
      <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-sm leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="outline" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};

export const LoadingState: React.FC<{ rows?: number }> = ({ rows = 3 }) => {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] animate-pulse"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-[var(--bg-subtle)]" />
            <div className="space-y-2 flex-1">
              <div className="h-3.5 w-36 bg-[var(--bg-subtle)] rounded" />
              <div className="h-3 w-24 bg-[var(--bg-subtle)] rounded" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-3.5 w-full bg-[var(--bg-subtle)] rounded" />
            <div className="h-3.5 w-4/5 bg-[var(--bg-subtle)] rounded" />
          </div>
        </div>
      ))}
    </div>
  );
};
