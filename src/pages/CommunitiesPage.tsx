import React, { useMemo, useState } from 'react';
import { Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRENT_USER_ID } from '../data/users';
import { CategoryName } from '../types';
import { AppShell } from '../components/layout/AppShell';
import { SearchBar } from '../components/common/SearchBar';
import { CommunityCard } from '../components/communities/CommunityCard';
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

type GroupTab = 'all' | 'joined' | 'recommended';

export const CommunitiesPage: React.FC = () => {
  const { communities } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | CategoryName>('All');
  const [tab, setTab] = useState<GroupTab>('all');

  const joinedCommunities = useMemo(
    () => communities.filter((c) => c.memberIds.includes(CURRENT_USER_ID)),
    [communities]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return communities.filter((c) => {
      const matchTab =
        tab === 'all' ||
        (tab === 'joined' && c.memberIds.includes(CURRENT_USER_ID)) ||
        (tab === 'recommended' && !c.memberIds.includes(CURRENT_USER_ID));
      const matchCat = category === 'All' || c.category === category;
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return matchTab && matchCat && matchSearch;
    });
  }, [communities, search, category, tab]);

  return (
    <AppShell>
      <header className="mb-6">
        <h1 className="font-display text-2xl sm:text-[30px] font-bold tracking-tight text-[var(--text-primary)]">
          Find your community.
        </h1>
        <p className="mt-1 text-[15px] text-[var(--text-secondary)]">
          Join neighbourhood chapters, student collectives, and interest circles meeting every week.
        </p>
      </header>

      {/* Search + Segmented View Tabs */}
      <div className="mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search communities by name, cause, or city..."
          ariaLabel="Search communities"
          className="md:w-96"
        />

        <div
          role="tablist"
          aria-label="Community view"
          className="inline-flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-[12px] self-start"
        >
          {(
            [
              { id: 'all', label: `All (${communities.length})` },
              { id: 'joined', label: `Joined (${joinedCommunities.length})` },
              { id: 'recommended', label: 'Recommended' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 rounded-[9px] text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                tab === item.id
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-[10px] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                active
                  ? 'bg-[var(--t-800)] text-white border-[var(--t-800)] dark:bg-[var(--t-500)] dark:border-[var(--t-500)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No communities found"
          description="Try clearing your search or switching to All communities to explore more local groups."
          actionLabel="Show all communities"
          onAction={() => {
            setSearch('');
            setCategory('All');
            setTab('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((community) => (
            <CommunityCard key={community.id} community={community} />
          ))}
        </div>
      )}
    </AppShell>
  );
};
