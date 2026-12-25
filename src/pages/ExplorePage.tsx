import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Compass, Check, UserPlus, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRENT_USER_ID } from '../data/users';
import { CategoryName } from '../types';
import { AppShell } from '../components/layout/AppShell';
import { SearchBar } from '../components/common/SearchBar';
import { CommunityCard } from '../components/communities/CommunityCard';
import { EventCard } from '../components/events/EventCard';
import { Avatar } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';

const CATEGORIES: ('All' | CategoryName)[] = [
  'All',
  'Environment',
  'Education',
  'Animal Welfare',
  'Art & Culture',
  'Volunteering',
  'Sports',
  'Social Welfare',
  'Technology & Innovation',
];

const POPULAR_ACTIVITIES = [
  { name: 'Morning Heritage Walks', city: 'Pune & Bengaluru', sessions: '9 upcoming' },
  { name: 'Native Sapling Drives', city: 'Pune', sessions: '6 upcoming' },
  { name: 'Open Courtyard Libraries', city: 'Pune & Mumbai', sessions: '12 upcoming' },
  { name: 'Beginner Cycling Loops', city: 'Hyderabad', sessions: '4 upcoming' },
];

export const ExplorePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { communities, users, events, connectedUserIds, toggleConnectUser } = useApp();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<'All' | CategoryName>('All');

  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    if (paramQ !== query) {
      setQuery(paramQ);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const q = query.trim().toLowerCase();

  const matchingCommunities = useMemo(() => {
    return communities.filter((c) => {
      const catMatch = selectedCategory === 'All' || c.category === selectedCategory;
      const textMatch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [communities, selectedCategory, q]);

  const matchingUsers = useMemo(() => {
    return users.filter((u) => {
      if (u.id === CURRENT_USER_ID) return false;
      const textMatch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.bio.toLowerCase().includes(q) ||
        u.location.toLowerCase().includes(q) ||
        u.interests.some((i) => i.toLowerCase().includes(q));
      const catMatch =
        selectedCategory === 'All' ||
        u.interests.some((i) =>
          i.toLowerCase().includes(selectedCategory.split(' ')[0].toLowerCase())
        ) ||
        u.bio.toLowerCase().includes(selectedCategory.split(' ')[0].toLowerCase());
      return textMatch && (q ? true : catMatch);
    });
  }, [users, selectedCategory, q]);

  const matchingEvents = useMemo(() => {
    return events.filter((e) => {
      const catMatch = selectedCategory === 'All' || e.category === selectedCategory;
      const textMatch =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [events, selectedCategory, q]);

  const hasAnyResults =
    matchingCommunities.length > 0 ||
    matchingUsers.length > 0 ||
    matchingEvents.length > 0;

  return (
    <AppShell showRightSidebar>
      <header className="mb-6">
        <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)]">
          Explore Earthly
        </h1>
        <p className="mt-1 text-[15px] text-[var(--text-secondary)]">
          Discover communities, active neighbours, and real-world initiatives near you.
        </p>
      </header>

      {/* Prominent Search */}
      <SearchBar
        value={query}
        onChange={handleQueryChange}
        placeholder="Search people, communities, events..."
        ariaLabel="Search people, communities, and events"
        className="mb-4"
      />

      {/* Category Filter Row */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-3.5 py-2 rounded-[10px] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                active
                  ? 'bg-[var(--t-800)] text-white border-[var(--t-800)] dark:bg-[var(--t-500)] dark:border-[var(--t-500)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {!hasAnyResults ? (
        <EmptyState
          icon={Compass}
          title="Nothing matched your search"
          description="Try a broader keyword like Pune, heritage, books, cycling, or switch back to All categories."
          actionLabel="Clear search & filters"
          onAction={() => {
            handleQueryChange('');
            setSelectedCategory('All');
          }}
        />
      ) : (
        <div className="space-y-10">
          {/* Trending Communities */}
          {matchingCommunities.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Trending Communities
                </h2>
                <Link
                  to="/communities"
                  className="text-xs font-medium text-[var(--t-500)] hover:underline inline-flex items-center gap-1"
                >
                  All communities
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {matchingCommunities.slice(0, 4).map((community) => (
                  <CommunityCard key={community.id} community={community} />
                ))}
              </div>
            </section>
          )}

          {/* Suggested People */}
          {matchingUsers.length > 0 && (
            <section>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mb-4">
                People You May Want to Meet
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {matchingUsers.slice(0, 6).map((person) => {
                  const isConnected = connectedUserIds.includes(person.id);
                  return (
                    <div
                      key={person.id}
                      className="p-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <Link
                            to={`/profile/${person.username}`}
                            className="flex items-center gap-3 min-w-0 group"
                          >
                            <Avatar
                              name={person.name}
                              initials={person.avatarText}
                              color={person.avatarColor}
                              size="md"
                            />
                            <div className="min-w-0">
                              <p className="font-display font-bold text-[15px] text-[var(--text-primary)] group-hover:text-[var(--t-500)] truncate">
                                {person.name}
                              </p>
                              <p className="text-xs text-[var(--text-muted)] truncate">
                                {person.role}
                              </p>
                            </div>
                          </Link>

                          <Button
                            size="sm"
                            variant={isConnected ? 'subtle' : 'outline'}
                            onClick={() => toggleConnectUser(person.id)}
                          >
                            {isConnected ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Connected</span>
                              </>
                            ) : (
                              <>
                                <UserPlus className="w-3.5 h-3.5" />
                                <span>Connect</span>
                              </>
                            )}
                          </Button>
                        </div>

                        <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                          {person.bio}
                        </p>
                      </div>

                      <p className="pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] truncate">
                        {person.interests.slice(0, 3).join(' · ')}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Popular Activities Strip */}
          {!q && selectedCategory === 'All' && (
            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] p-5">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)] mb-3.5">
                Popular Weekend Activities
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {POPULAR_ACTIVITIES.map((act) => (
                  <button
                    key={act.name}
                    type="button"
                    onClick={() => handleQueryChange(act.name.split(' ')[1] || act.name)}
                    className="flex items-center justify-between p-3.5 rounded-[12px] bg-[var(--bg-subtle)] hover:bg-[var(--bg-sage)] transition-colors text-left cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {act.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{act.city}</p>
                    </div>
                    <span className="text-xs font-medium text-[var(--t-500)] tabular-nums whitespace-nowrap">
                      {act.sessions}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Featured Events */}
          {matchingEvents.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Featured Events
                </h2>
                <Link
                  to="/events"
                  className="text-xs font-medium text-[var(--t-500)] hover:underline inline-flex items-center gap-1"
                >
                  All events
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {matchingEvents.slice(0, 4).map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </AppShell>
  );
};
