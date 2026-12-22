import React, { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRENT_USER_ID } from '../data/users';
import { AppShell } from '../components/layout/AppShell';
import { CreatePost } from '../components/feed/CreatePost';
import { PostCard } from '../components/feed/PostCard';
import { SearchBar } from '../components/common/SearchBar';
import { EmptyState } from '../components/common/EmptyState';

type FeedTab = 'for_you' | 'following' | 'communities' | 'nearby';

const FEED_TABS: { id: FeedTab; label: string }[] = [
  { id: 'for_you', label: 'For You' },
  { id: 'following', label: 'Following' },
  { id: 'communities', label: 'Communities' },
  { id: 'nearby', label: 'Nearby' },
];

export const HomePage: React.FC = () => {
  const { currentUser, posts, communities, connectedUserIds, settings, getUserById } = useApp();
  const [activeTab, setActiveTab] = useState<FeedTab>('for_you');
  const [searchQuery, setSearchQuery] = useState('');

  const firstName = currentUser.name.split(' ')[0] || 'Aparna';

  const joinedCommunityIds = useMemo(
    () =>
      communities
        .filter((c) => c.memberIds.includes(CURRENT_USER_ID))
        .map((c) => c.id),
    [communities]
  );

  const filteredPosts = useMemo(() => {
    let list = posts;

    if (activeTab === 'following') {
      list = list.filter(
        (p) => p.userId === CURRENT_USER_ID || connectedUserIds.includes(p.userId)
      );
    } else if (activeTab === 'communities') {
      list = list.filter(
        (p) => p.communityId && joinedCommunityIds.includes(p.communityId)
      );
    } else if (activeTab === 'nearby') {
      const userCity = currentUser.location.split(',')[0].toLowerCase();
      list = list.filter(
        (p) => p.isNearby || p.location.toLowerCase().includes(userCity)
      );
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const author = getUserById(p.userId);
        return (
          p.content.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          (author && author.name.toLowerCase().includes(q))
        );
      });
    }

    return list;
  }, [posts, activeTab, connectedUserIds, joinedCommunityIds, currentUser.location, searchQuery, getUserById]);

  return (
    <AppShell showRightSidebar>
      {/* Greeting Header */}
      <header className="mb-6">
        <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)]">
          {(() => {
            const h = new Date().getHours();
            return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
          })()}
          , <span className="text-gradient-earth">{firstName}</span>!
        </h1>
        <p className="mt-1 text-[15px] text-[var(--text-secondary)]">
          Here&apos;s what&apos;s happening in your community.
        </p>
      </header>

      {/* Post Composer */}
      <div className="mb-6">
        <CreatePost />
      </div>

      {/* Filter Tabs + Feed Search */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Feed filters"
          className="inline-flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-[12px] overflow-x-auto max-w-full"
        >
          {FEED_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-[9px] text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Filter feed posts..."
          ariaLabel="Filter feed posts"
          className="sm:w-56"
        />
      </div>

      {/* Posts Stream */}
      {filteredPosts.length > 0 ? (
        <div className={settings.compactFeed ? 'space-y-3.5' : 'space-y-5'}>
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} compact={settings.compactFeed} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Sparkles}
          title="No posts match this view yet"
          description="Try switching feed filters, clearing your search query, or sharing an update with your neighbourhood above."
          actionLabel="Reset filters"
          onAction={() => {
            setActiveTab('for_you');
            setSearchQuery('');
          }}
        />
      )}
    </AppShell>
  );
};
