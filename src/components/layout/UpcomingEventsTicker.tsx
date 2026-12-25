import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Marquee } from '../common/Marquee';

/**
 * Horizontal, auto-scrolling strip of upcoming events that sits right under
 * the top navbar on every app page (replaces the old right-sidebar card).
 * Hover pauses it so the user can click an event.
 */
export const UpcomingEventsTicker: React.FC = () => {
  const { events } = useApp();
  const upcoming = [...events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8);

  if (upcoming.length === 0) return null;

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-5 mt-3">
      <div className="flex items-stretch rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <Link
          to="/events"
          className="group shrink-0 flex items-center gap-2.5 pl-4 pr-4 sm:pr-5 bg-[var(--t-800)] text-white"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--t-accent)] animate-ping-soft" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--t-accent)]" />
          </span>
          <span className="font-display text-[13px] font-bold whitespace-nowrap">
            Upcoming<span className="hidden sm:inline"> Events</span>
          </span>
          <ArrowRight className="hidden sm:block w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>

        <Marquee duration={Math.max(28, upcoming.length * 6)} className="flex-1 py-2" gapClassName="gap-2">
          {upcoming.map((event) => {
            const [weekday, day, month] = event.displayDate.replace(',', '').split(' ');
            const spotsLeft = event.maxParticipants - event.registeredUserIds.length;
            return (
              <Link
                key={event.id}
                to={`/events/${event.id}`}
                className="group flex items-center gap-3 pl-1.5 pr-4 py-1.5 rounded-[12px] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <span className="w-10 h-10 shrink-0 rounded-[10px] bg-[var(--bg-sage)] flex flex-col items-center justify-center leading-none">
                  <span className="text-[9px] font-semibold uppercase text-[var(--t-500)]">
                    {month ?? weekday}
                  </span>
                  <span className="font-display text-[15px] font-extrabold text-[var(--text-primary)] tabular-nums">
                    {day ?? ''}
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--t-500)] whitespace-nowrap">
                    {event.title}
                  </span>
                  <span className="flex items-center gap-2 text-[11.5px] text-[var(--text-muted)] whitespace-nowrap">
                    <span className="inline-flex items-center gap-0.5">
                      <MapPin className="w-3 h-3" />
                      {event.city}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{event.startTime}</span>
                    {spotsLeft > 0 && spotsLeft <= 15 && (
                      <span className="px-1.5 rounded-full bg-[#FCECE9] text-[#9E3524] dark:bg-[#3B1E1A] dark:text-[#F4A698] font-medium">
                        {spotsLeft} spots left
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            );
          })}
        </Marquee>
      </div>
    </div>
  );
};
