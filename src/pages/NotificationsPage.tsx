import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Heart,
  MessageCircle,
  UserPlus,
  Users,
  CalendarCheck,
  Clock,
  Megaphone,
  CheckCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NotificationType } from '../types';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/common/Button';
import { Avatar } from '../components/common/Avatar';
import { EmptyState } from '../components/common/EmptyState';

const TYPE_META: Record<NotificationType, { icon: React.ComponentType<{ className?: string }>; label: string }> = {
  like: { icon: Heart, label: 'Like' },
  comment: { icon: MessageCircle, label: 'Comment' },
  connect: { icon: UserPlus, label: 'Connection' },
  community_invite: { icon: Users, label: 'Invite' },
  event_registered: { icon: CalendarCheck, label: 'Registration' },
  event_reminder: { icon: Clock, label: 'Reminder' },
  community_announcement: { icon: Megaphone, label: 'Announcement' },
};

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    notifications,
    unreadNotificationsCount,
    getUserById,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const visibleNotifications =
    filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  return (
    <AppShell showRightSidebar>
      <header className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)]">
            Notifications
          </h1>
          <p className="mt-1 text-[15px] text-[var(--text-secondary)]">
            Stay up to date with community updates, replies, and upcoming events.
          </p>
        </div>

        <Button
          size="sm"
          variant="outline"
          disabled={unreadNotificationsCount === 0}
          onClick={markAllNotificationsRead}
        >
          <CheckCheck className="w-4 h-4" />
          <span>Mark all as read</span>
        </Button>
      </header>

      {/* Filter Tabs */}
      <div className="mb-5 inline-flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-[12px]">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3.5 py-2 rounded-[9px] text-xs sm:text-[13px] font-medium transition-colors cursor-pointer tabular-nums ${
            filter === 'all'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs font-semibold'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`px-3.5 py-2 rounded-[9px] text-xs sm:text-[13px] font-medium transition-colors cursor-pointer tabular-nums ${
            filter === 'unread'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs font-semibold'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Unread ({unreadNotificationsCount})
        </button>
      </div>

      {visibleNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="No unread notifications right now. Check back after your next weekend event or post."
          actionLabel={filter === 'unread' ? 'View all notifications' : undefined}
          onAction={filter === 'unread' ? () => setFilter('all') : undefined}
        />
      ) : (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] divide-y divide-[var(--border-subtle)] overflow-hidden">
          {visibleNotifications.map((item) => {
            const actor = item.actorId ? getUserById(item.actorId) : undefined;
            const meta = TYPE_META[item.type];
            const Icon = meta.icon;

            return (
              <div
                key={item.id}
                className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors ${
                  !item.read
                    ? 'bg-[var(--bg-sage)]/45'
                    : 'hover:bg-[var(--bg-subtle)]/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(item.id);
                    navigate(item.linkTo);
                  }}
                  className="flex items-start gap-3.5 text-left flex-1 min-w-0 cursor-pointer"
                >
                  {actor ? (
                    <Avatar
                      name={actor.name}
                      initials={actor.avatarText}
                      color={actor.avatarColor}
                      size="md"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[var(--bg-subtle)] text-[var(--t-500)] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-muted)]">
                      <span className="font-medium text-[var(--t-500)]">{meta.label}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.timestamp}</span>
                      {!item.read && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[var(--t-800)] dark:text-[var(--t-accent)]">
                            Unread
                          </span>
                        </>
                      )}
                    </div>
                    <p className="mt-1 text-[15px] font-semibold text-[var(--text-primary)] leading-snug">
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.message}
                    </p>
                  </div>
                </button>

                {!item.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(item.id)}
                    className="text-xs font-medium text-[var(--t-500)] hover:underline whitespace-nowrap shrink-0 mt-1 cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
};
