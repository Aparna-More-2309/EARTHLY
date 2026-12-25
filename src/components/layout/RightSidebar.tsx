import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { CURRENT_USER_ID } from '../../data/users';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';

const TRENDING_TOPICS = [
  { label: 'Native Tree Drives', count: '14 events' },
  { label: 'Sunday Heritage Walks', count: '9 walks' },
  { label: 'Courtyard Libraries', count: '6 circles' },
  { label: 'Lakeside Cleanups', count: '11 drives' },
  { label: 'Indie Shelter Mornings', count: '5 shelters' },
];

export const RightSidebar: React.FC = () => {
  const navigate = useNavigate();
  const {
    communities,
    users,
    connectedUserIds,
    toggleJoinCommunity,
    toggleConnectUser,
  } = useApp();

  const suggestedCommunities = communities
    .filter((c) => !c.memberIds.includes(CURRENT_USER_ID))
    .slice(0, 3);
  const displayCommunities =
    suggestedCommunities.length > 0 ? suggestedCommunities : communities.slice(0, 3);

  const suggestedPeople = users
    .filter((u) => u.id !== CURRENT_USER_ID && !connectedUserIds.includes(u.id))
    .slice(0, 3);
  const displayPeople =
    suggestedPeople.length > 0
      ? suggestedPeople
      : users.filter((u) => u.id !== CURRENT_USER_ID).slice(0, 3);

  return (
    <aside className="hidden xl:block w-[316px] shrink-0 py-6">
      <div className="sticky top-[92px] space-y-5">
        {/* Suggested Communities */}
        <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[18px] p-5 card-lift hover:border-[var(--border-strong)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-[15px] font-bold text-[var(--text-primary)]">
              Suggested Communities
            </h2>
            <Link
              to="/communities"
              className="text-xs font-medium text-[var(--t-500)] hover:underline whitespace-nowrap"
            >
              Browse
            </Link>
          </div>
          <div className="space-y-3.5">
            {displayCommunities.map((community) => {
              const joined = community.memberIds.includes(CURRENT_USER_ID);
              return (
                <div key={community.id} className="flex items-center justify-between gap-3">
                  <Link
                    to={`/communities/${community.id}`}
                    className="flex items-center gap-2.5 min-w-0 group"
                  >
                    <div
                      style={{ backgroundColor: community.logoColor }}
                      className="w-9 h-9 rounded-[10px] text-white font-display font-bold text-xs flex items-center justify-center shrink-0"
                    >
                      {community.logoInitials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--t-500)] truncate leading-tight">
                        {community.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] tabular-nums truncate mt-0.5">
                        {community.category} · {community.memberCount.toLocaleString()}
                      </p>
                    </div>
                  </Link>
                  <Button
                    size="sm"
                    variant={joined ? 'subtle' : 'outline'}
                    onClick={() => toggleJoinCommunity(community.id)}
                  >
                    {joined ? 'Joined' : 'Join'}
                  </Button>
                </div>
              );
            })}
          </div>
        </section>

        {/* People You May Know */}
        <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[18px] p-5 card-lift hover:border-[var(--border-strong)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-[15px] font-bold text-[var(--text-primary)]">
              People to Connect With
            </h2>
            <Link
              to="/explore"
              className="text-xs font-medium text-[var(--t-500)] hover:underline whitespace-nowrap"
            >
              More
            </Link>
          </div>
          <div className="space-y-3.5">
            {displayPeople.map((person) => {
              const connected = connectedUserIds.includes(person.id);
              return (
                <div key={person.id} className="flex items-center justify-between gap-3">
                  <Link
                    to={`/profile/${person.username}`}
                    className="flex items-center gap-2.5 min-w-0 group"
                  >
                    <Avatar
                      name={person.name}
                      initials={person.avatarText}
                      color={person.avatarColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--t-500)] truncate leading-tight">
                        {person.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                        {person.interests[0]} · {person.location.split(',')[0]}
                      </p>
                    </div>
                  </Link>
                  <Button
                    size="sm"
                    variant={connected ? 'subtle' : 'outline'}
                    onClick={() => toggleConnectUser(person.id)}
                  >
                    {connected ? 'Connected' : 'Connect'}
                  </Button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Trending Interests */}
        <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[18px] p-5 card-lift hover:border-[var(--border-strong)]">
          <h2 className="font-display text-[15px] font-bold text-[var(--text-primary)] mb-3.5">
            Trending Locally
          </h2>
          <div className="divide-y divide-[var(--border-subtle)]">
            {TRENDING_TOPICS.map((topic) => (
              <button
                key={topic.label}
                type="button"
                onClick={() =>
                  navigate(`/explore?q=${encodeURIComponent(topic.label.split(' ')[0])}`)
                }
                className="w-full flex items-center justify-between py-2.5 first:pt-0 last:pb-0 text-left group cursor-pointer"
              >
                <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--t-500)] transition-colors">
                  {topic.label}
                </span>
                <span className="text-xs text-[var(--text-muted)] tabular-nums">
                  {topic.count}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
};
