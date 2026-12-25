import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  Check,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRENT_USER_ID } from '../data/users';
import { AppShell } from '../components/layout/AppShell';
import { MediaCover } from '../components/common/MediaCover';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';

export const EventDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    events,
    getUserById,
    getCommunityById,
    toggleRegisterEvent,
    showToast,
  } = useApp();

  const event = events.find((e) => e.id === id);

  if (!event) {
    return (
      <AppShell>
        <div className="mb-4">
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Events</span>
          </Link>
        </div>
        <EmptyState
          icon={Calendar}
          title="Event not found"
          description="This event may have been removed or the link might be outdated."
        />
      </AppShell>
    );
  }

  const organizer = getUserById(event.organizerId);
  const community = event.communityId ? getCommunityById(event.communityId) : undefined;
  const isRegistered = event.registeredUserIds.includes(CURRENT_USER_ID);
  const isFull = event.registeredUserIds.length >= event.maxParticipants;
  const fillPercent = Math.min(
    100,
    Math.round((event.registeredUserIds.length / event.maxParticipants) * 100)
  );

  const attendees = event.registeredUserIds
    .map((uid) => getUserById(uid))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  const handleShare = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('Event link copied to clipboard.', 'info');
  };

  return (
    <AppShell>
      {/* Back navigation */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Events</span>
        </Link>

        <Button size="sm" variant="outline" onClick={handleShare}>
          <Share2 className="w-3.5 h-3.5" />
          <span>Share</span>
        </Button>
      </div>

      {/* Large Cover */}
      <div className="rounded-[18px] overflow-hidden border border-[var(--border-subtle)] aspect-[16/8] sm:aspect-[21/9] mb-7">
        <MediaCover
          src={event.coverImage}
          alt={event.title}
          variant={event.artworkVariant}
          label={!event.coverImage ? `${event.category} · ${event.city}` : undefined}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-6">
          <div>
            <p className="text-sm text-[var(--text-muted)]">
              <span className="font-semibold text-[var(--t-500)]">{event.category}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{event.city}</span>
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-[34px] font-bold tracking-tight text-[var(--text-primary)] leading-tight text-balance">
              {event.title}
            </h1>
          </div>

          {/* Organizer row */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-[var(--border-subtle)]">
            {organizer && (
              <Link
                to={`/profile/${organizer.username}`}
                className="flex items-center gap-3 group"
              >
                <Avatar
                  name={organizer.name}
                  initials={organizer.avatarText}
                  color={organizer.avatarColor}
                  size="md"
                />
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Organized by</p>
                  <p className="font-display font-semibold text-[15px] text-[var(--text-primary)] group-hover:text-[var(--t-500)]">
                    {organizer.name}
                  </p>
                </div>
              </Link>
            )}

            {community && (
              <Link
                to={`/communities/${community.id}`}
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-[12px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-sage)] transition-colors"
              >
                <div
                  style={{ backgroundColor: community.logoColor }}
                  className="w-7 h-7 rounded-[8px] text-white font-display font-bold text-[11px] flex items-center justify-center shrink-0"
                >
                  {community.logoInitials}
                </div>
                <div className="text-left">
                  <p className="text-[11px] text-[var(--text-muted)]">Community</p>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    {community.name}
                  </p>
                </div>
              </Link>
            )}
          </div>

          {/* About */}
          <section>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-2.5">
              About this experience
            </h2>
            <p className="text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
              {event.description}
            </p>
          </section>

          {/* Highlights */}
          {event.highlights && event.highlights.length > 0 && (
            <section className="pt-2">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-3">
                What to expect
              </h2>
              <ul className="space-y-2.5">
                {event.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[15px] text-[var(--text-secondary)]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[var(--t-500)] shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Attendees Preview */}
          <section className="pt-4 border-t border-[var(--border-subtle)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Who&apos;s going
              </h2>
              <span className="text-sm text-[var(--text-muted)] tabular-nums">
                {event.registeredUserIds.length} registered
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {attendees.map((person) => (
                <Link
                  key={person.id}
                  to={`/profile/${person.username}`}
                  className="flex items-center gap-3 p-3 rounded-[12px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
                >
                  <Avatar
                    name={person.name}
                    initials={person.avatarText}
                    color={person.avatarColor}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {person.name}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] truncate">{person.role}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Registration Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-6">
          <div className="p-6 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] space-y-5">
            <div className="space-y-3.5 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-[var(--t-500)] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {event.displayDate}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{event.date}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[var(--t-500)] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {event.startTime} – {event.endTime}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">Local time (IST)</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[var(--t-500)] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {event.location}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{event.city}</p>
                </div>
              </div>
            </div>

            {/* Capacity bar */}
            <div className="pt-4 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                  <Users className="w-3.5 h-3.5" />
                  Spots filled
                </span>
                <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                  {event.registeredUserIds.length} / {event.maxParticipants}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  style={{ width: `${fillPercent}%` }}
                  className="h-full rounded-full bg-[var(--t-500)] transition-all duration-300"
                />
              </div>
            </div>

            {isRegistered ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-[12px] bg-[var(--bg-sage)] text-[var(--t-800)] dark:text-[var(--t-50)] text-sm">
                  <p className="font-semibold flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    Registered
                  </p>
                  <p className="mt-1 text-xs opacity-90 leading-relaxed">
                    Your spot is saved locally in this prototype. We&apos;ll keep it in your profile under Events.
                  </p>
                </div>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => toggleRegisterEvent(event.id)}
                >
                  Cancel registration
                </Button>
              </div>
            ) : (
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={isFull}
                onClick={() => toggleRegisterEvent(event.id)}
              >
                {isFull ? 'Event Full' : 'Register for Event'}
              </Button>
            )}

            <p className="text-[11px] text-[var(--text-muted)] text-center leading-relaxed">
              Free community gathering · RSVP stored locally for prototype demonstration.
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
};
