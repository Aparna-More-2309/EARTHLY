import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Users, Check } from 'lucide-react';
import { CommunityEvent } from '../../types';
import { useApp } from '../../context/AppContext';
import { CURRENT_USER_ID } from '../../data/users';
import { MediaCover } from '../common/MediaCover';
import { Button } from '../common/Button';

interface EventCardProps {
  event: CommunityEvent;
  showAction?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({ event, showAction = true }) => {
  const { getUserById, getCommunityById, toggleRegisterEvent } = useApp();
  const organizer = getUserById(event.organizerId);
  const community = event.communityId ? getCommunityById(event.communityId) : undefined;
  const isRegistered = event.registeredUserIds.includes(CURRENT_USER_ID);
  const spotsLeft = Math.max(0, event.maxParticipants - event.registeredUserIds.length);

  return (
    <article className="group flex flex-col bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] overflow-hidden hover:border-[var(--border-strong)] transition-colors">
      <Link to={`/events/${event.id}`} className="block aspect-[16/10] overflow-hidden">
        <MediaCover
          src={event.coverImage}
          alt={event.title}
          variant={event.artworkVariant}
          label={!event.coverImage ? `${event.category} · ${event.city}` : undefined}
          className="group-hover:scale-[1.02] transition-transform duration-300"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-medium text-[var(--t-500)]">{event.category}</span>
            <span aria-hidden="true">·</span>
            <span>{event.city}</span>
          </div>

          <Link to={`/events/${event.id}`} className="block mt-1.5">
            <h3 className="font-display text-[17px] font-bold text-[var(--text-primary)] group-hover:text-[var(--t-500)] transition-colors leading-snug line-clamp-2">
              {event.title}
            </h3>
          </Link>

          <div className="mt-3 space-y-1.5 text-[13px] text-[var(--text-secondary)]">
            <p className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
              <span>{event.displayDate}</span>
              <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
              <Clock className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
              <span className="tabular-nums">{event.startTime}</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
              <span className="truncate">{event.location}</span>
            </p>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[var(--text-muted)] truncate">
              By {community ? community.name : organizer?.name || 'Earthly Member'}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-1 tabular-nums">
              <Users className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span>
                {event.registeredUserIds.length}/{event.maxParticipants} going
                {spotsLeft <= 5 && spotsLeft > 0 ? ` · ${spotsLeft} left` : ''}
              </span>
            </p>
          </div>

          {showAction && (
            <Button
              size="sm"
              variant={isRegistered ? 'subtle' : 'primary'}
              onClick={() => toggleRegisterEvent(event.id)}
            >
              {isRegistered ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Registered</span>
                </>
              ) : (
                <span>Join Event</span>
              )}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};
