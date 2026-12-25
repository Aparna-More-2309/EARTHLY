import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Users, MapPin, Calendar, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRENT_USER_ID } from '../data/users';
import { AppShell } from '../components/layout/AppShell';
import { MediaCover } from '../components/common/MediaCover';
import { Button } from '../components/common/Button';
import { Avatar } from '../components/common/Avatar';
import { CreatePost } from '../components/feed/CreatePost';
import { PostCard } from '../components/feed/PostCard';
import { EventCard } from '../components/events/EventCard';
import { EmptyState } from '../components/common/EmptyState';

type CommunityTab = 'feed' | 'events' | 'about';

export const CommunityDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    communities,
    posts,
    events,
    getUserById,
    toggleJoinCommunity,
    setCreateEventOpen,
  } = useApp();

  const [activeTab, setActiveTab] = useState<CommunityTab>('feed');

  const community = communities.find((c) => c.id === id);

  if (!community) {
    return (
      <AppShell>
        <div className="mb-4">
          <Link
            to="/communities"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Communities</span>
          </Link>
        </div>
        <EmptyState
          icon={Users}
          title="Community not found"
          description="This community link may have changed or been removed."
        />
      </AppShell>
    );
  }

  const isMember = community.memberIds.includes(CURRENT_USER_ID);
  const communityPosts = posts.filter((p) => p.communityId === community.id);
  const communityEvents = events.filter((e) => e.communityId === community.id);
  const members = community.memberIds
    .map((uid) => getUserById(uid))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  return (
    <AppShell>
      <div className="mb-5">
        <Link
          to="/communities"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Communities</span>
        </Link>
      </div>

      {/* Header Card */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[18px] overflow-hidden mb-6">
        <div className="aspect-[16/6] sm:aspect-[21/6] overflow-hidden">
          <MediaCover
            src={community.coverImage}
            alt={community.name}
            variant={community.artworkVariant}
            label={!community.coverImage ? community.category : undefined}
          />
        </div>

        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 mb-4">
            <div
              style={{ backgroundColor: community.logoColor }}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-[16px] text-white font-display font-bold text-xl sm:text-2xl flex items-center justify-center border-4 border-[var(--bg-surface)] shadow-sm shrink-0"
            >
              {community.logoInitials}
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                variant={isMember ? 'outline' : 'primary'}
                onClick={() => toggleJoinCommunity(community.id)}
              >
                {isMember ? (
                  <>
                    <Check className="w-4 h-4 text-[var(--t-500)]" />
                    <span>Joined · Leave</span>
                  </>
                ) : (
                  <span>Join Community</span>
                )}
              </Button>
            </div>
          </div>

          <div>
            <p className="text-xs text-[var(--text-muted)]">
              <span className="font-semibold text-[var(--t-500)]">{community.category}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>@{community.handle}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>Active since {community.foundedYear}</span>
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-[30px] font-bold tracking-tight text-[var(--text-primary)]">
              {community.name}
            </h1>
            <p className="mt-2 text-[15px] text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {community.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)] tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                <Users className="w-3.5 h-3.5 text-[var(--t-500)]" />
                {community.memberCount.toLocaleString()} members
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {community.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {community.weeklyActivity}
              </span>
            </div>
          </div>

          {/* Community Tabs */}
          <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center gap-1">
            {(
              [
                { id: 'feed', label: `Community Feed (${communityPosts.length})` },
                { id: 'events', label: `Upcoming Events (${communityEvents.length})` },
                { id: 'about', label: `About & Members (${members.length})` },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-2 rounded-[10px] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  activeTab === item.id
                    ? 'bg-[var(--bg-sage)] text-[var(--t-800)] dark:text-[var(--t-50)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-5">
            {isMember && <CreatePost defaultCommunityId={community.id} />}
            {communityPosts.length > 0 ? (
              communityPosts.map((post) => <PostCard key={post.id} post={post} />)
            ) : (
              <EmptyState
                icon={Users}
                title="No community posts yet"
                description={
                  isMember
                    ? 'Share the first update or question with fellow members above.'
                    : 'Join this community to post updates and join discussions.'
                }
                actionLabel={!isMember ? 'Join Community' : undefined}
                onAction={!isMember ? () => toggleJoinCommunity(community.id) : undefined}
              />
            )}
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px]">
              <h2 className="font-display text-[15px] font-bold text-[var(--text-primary)] mb-2">
                About
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {community.about}
              </p>
            </div>

            <div className="p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px]">
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="font-display text-[15px] font-bold text-[var(--text-primary)]">
                  Active Members
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('about')}
                  className="text-xs font-medium text-[var(--t-500)] hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              <div className="space-y-3">
                {members.slice(0, 4).map((member) => (
                  <Link
                    key={member.id}
                    to={`/profile/${member.username}`}
                    className="flex items-center gap-2.5 group"
                  >
                    <Avatar
                      name={member.name}
                      initials={member.avatarText}
                      color={member.avatarColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--t-500)] truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {member.role}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}

      {activeTab === 'events' && (
        <div>
          {communityEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {communityEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Calendar}
              title="No upcoming events scheduled"
              description="Want to host a meetup or drive for this community? Publish an event in less than a minute."
              actionLabel="Create Event"
              onAction={() => setCreateEventOpen(true)}
            />
          )}
        </div>
      )}

      {activeTab === 'about' && (
        <div className="space-y-6">
          <div className="p-6 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px]">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-2.5">
              Our story & purpose
            </h2>
            <p className="text-[15px] text-[var(--text-secondary)] leading-[1.7] max-w-3xl">
              {community.about}
            </p>
          </div>

          <div className="p-6 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px]">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-4">
              Members preview ({members.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {members.map((member) => (
                <Link
                  key={member.id}
                  to={`/profile/${member.username}`}
                  className="flex items-center gap-3 p-3.5 rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
                >
                  <Avatar
                    name={member.name}
                    initials={member.avatarText}
                    color={member.avatarColor}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {member.name}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {member.role}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                      {member.location}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
