import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Edit3,
  Check,
  UserPlus,
  Users,
  Award,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRENT_USER_ID } from '../data/users';
import { AppShell } from '../components/layout/AppShell';
import { MediaCover } from '../components/common/MediaCover';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { PostCard } from '../components/feed/PostCard';
import { CommunityCard } from '../components/communities/CommunityCard';
import { EventCard } from '../components/events/EventCard';
import { EditProfileModal } from '../components/profile/EditProfileModal';
import { EmptyState } from '../components/common/EmptyState';

type ProfileTab = 'posts' | 'communities' | 'events' | 'contributions';

export const ProfilePage: React.FC = () => {
  const { username } = useParams<{ username?: string }>();
  const {
    currentUser,
    getUserByUsername,
    posts,
    communities,
    events,
    connectedUserIds,
    toggleConnectUser,
    setCreateEventOpen,
  } = useApp();

  const [activeTab, setActiveTab] = useState<ProfileTab>('posts');
  const [editModalOpen, setEditModalOpen] = useState(false);

  const profileUser = username
    ? getUserByUsername(username) || currentUser
    : currentUser;

  const isOwnProfile = profileUser.id === CURRENT_USER_ID;
  const isConnected = connectedUserIds.includes(profileUser.id);

  const userPosts = useMemo(
    () => posts.filter((p) => p.userId === profileUser.id),
    [posts, profileUser.id]
  );

  const userCommunities = useMemo(
    () => communities.filter((c) => c.memberIds.includes(profileUser.id)),
    [communities, profileUser.id]
  );

  const userEvents = useMemo(
    () =>
      events.filter(
        (e) =>
          e.registeredUserIds.includes(profileUser.id) ||
          e.organizerId === profileUser.id
      ),
    [events, profileUser.id]
  );

  const contributionTimeline = useMemo(() => {
    const items: { id: string; title: string; detail: string; date: string; linkTo: string }[] = [];
    userEvents.forEach((ev) => {
      items.push({
        id: `ev-${ev.id}`,
        title:
          ev.organizerId === profileUser.id
            ? `Organized ${ev.title}`
            : `Registered for ${ev.title}`,
        detail: `${ev.category} · ${ev.location}`,
        date: ev.displayDate,
        linkTo: `/events/${ev.id}`,
      });
    });
    userCommunities.forEach((com) => {
      items.push({
        id: `com-${com.id}`,
        title: `Active member of ${com.name}`,
        detail: `${com.category} · ${com.weeklyActivity}`,
        date: `Since ${com.foundedYear}`,
        linkTo: `/communities/${com.id}`,
      });
    });
    return items;
  }, [userEvents, userCommunities, profileUser.id]);

  return (
    <AppShell showRightSidebar>
      {/* Profile Header Card */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[18px] overflow-hidden mb-6">
        <div className="h-36 sm:h-44 overflow-hidden">
          <MediaCover
            alt={`${profileUser.name} cover`}
            variant={profileUser.coverVariant}
            label={profileUser.location}
          />
        </div>

        <div className="px-6 pb-6">
          <div className="flex flex-wrap items-end justify-between gap-4 -mt-10 sm:-mt-12 mb-4">
            <div className="rounded-full border-4 border-[var(--bg-surface)] shadow-sm">
              <Avatar
                name={profileUser.name}
                initials={profileUser.avatarText}
                color={profileUser.avatarColor}
                size="xl"
              />
            </div>

            <div className="flex items-center gap-2.5">
              {isOwnProfile ? (
                <Button variant="outline" onClick={() => setEditModalOpen(true)}>
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Profile</span>
                </Button>
              ) : (
                <Button
                  variant={isConnected ? 'subtle' : 'primary'}
                  onClick={() => toggleConnectUser(profileUser.id)}
                >
                  {isConnected ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Connected</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Connect</span>
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {profileUser.name}
              </h1>
              <span className="text-sm text-[var(--text-muted)]">@{profileUser.username}</span>
            </div>

            <p className="mt-0.5 text-sm font-medium text-[var(--t-500)]">{profileUser.role}</p>

            <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-2xl">
              {profileUser.bio}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {profileUser.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Joined {profileUser.joinedDate}
              </span>
            </div>

            {/* Interests (clean unboxed text with separators) */}
            <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)] mr-2">Interests:</span>
              {profileUser.interests.join(' · ')}
            </div>
          </div>

          {/* Activity Metrics Strip */}
          <div className="mt-5 pt-5 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="font-display text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {userCommunities.length}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">Communities joined</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {profileUser.eventsAttendedCount}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">Events attended</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {profileUser.eventsOrganizedCount}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">Events organized</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-[var(--t-500)] tabular-nums">
                {profileUser.hoursContributed} hrs
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">Community hours</p>
            </div>
          </div>

          {/* Profile Tabs */}
          <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center gap-1 overflow-x-auto">
            {(
              [
                { id: 'posts', label: `Posts (${userPosts.length})` },
                { id: 'communities', label: `Communities (${userCommunities.length})` },
                { id: 'events', label: `Events (${userEvents.length})` },
                { id: 'contributions', label: 'Contributions' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-[10px] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  activeTab === tab.id
                    ? 'bg-[var(--bg-sage)] text-[var(--t-800)] dark:text-[var(--t-50)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Tabs Content */}
      {activeTab === 'posts' && (
        <div className="space-y-5">
          {userPosts.length > 0 ? (
            userPosts.map((post) => <PostCard key={post.id} post={post} />)
          ) : (
            <EmptyState
              icon={FileText}
              title="No posts shared yet"
              description={
                isOwnProfile
                  ? 'Share a photo or story from your latest neighbourhood activity on the Home feed.'
                  : `${profileUser.name} hasn't shared any feed updates yet.`
              }
            />
          )}
        </div>
      )}

      {activeTab === 'communities' && (
        <div>
          {userCommunities.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {userCommunities.map((community) => (
                <CommunityCard key={community.id} community={community} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="No communities joined yet"
              description="Explore local chapters and interest circles to start participating."
            />
          )}
        </div>
      )}

      {activeTab === 'events' && (
        <div>
          {userEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {userEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Calendar}
              title="No upcoming events yet"
              description="Register for a local weekend event or host a new meetup with your neighbours."
              actionLabel={isOwnProfile ? 'Create Event' : undefined}
              onAction={isOwnProfile ? () => setCreateEventOpen(true) : undefined}
            />
          )}
        </div>
      )}

      {activeTab === 'contributions' && (
        <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Community Participation Log
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                Real-world events, drives, and communities {profileUser.name.split(' ')[0]} participates in.
              </p>
            </div>
            <Award className="w-5 h-5 text-[var(--t-accent)] shrink-0" />
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {contributionTimeline.map((item) => (
              <Link
                key={item.id}
                to={item.linkTo}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 py-3.5 first:pt-0 last:pb-0 group"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--t-500)] transition-colors">
                    {item.title}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{item.detail}</p>
                </div>
                <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                  {item.date}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <EditProfileModal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} />
    </AppShell>
  );
};
