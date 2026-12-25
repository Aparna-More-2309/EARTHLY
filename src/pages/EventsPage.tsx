import React, { useMemo, useState } from 'react';
import { Calendar, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRENT_USER_ID } from '../data/users';
import { CategoryName } from '../types';
import { AppShell } from '../components/layout/AppShell';
import { SearchBar } from '../components/common/SearchBar';
import { Button } from '../components/common/Button';
import { EventCard } from '../components/events/EventCard';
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

type DateFilter = 'all' | 'dec' | 'jan' | 'registered';

export const EventsPage: React.FC = () => {
  const { events, setCreateEventOpen } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | CategoryName>('All');
  const [city, setCity] = useState('All cities');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');

  const cities = useMemo(() => {
    const unique = Array.from(new Set(events.map((e) => e.city))).sort();
    return ['All cities', ...unique];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((event) => {
      const matchCat = category === 'All' || event.category === category;
      const matchCity = city === 'All cities' || event.city === city;
      const matchDate =
        dateFilter === 'all' ||
        (dateFilter === 'dec' && event.date.startsWith('2026-12')) ||
        (dateFilter === 'jan' && event.date.startsWith('2027-01')) ||
        (dateFilter === 'registered' && event.registeredUserIds.includes(CURRENT_USER_ID));
      const matchSearch =
        !q ||
        event.title.toLowerCase().includes(q) ||
        event.description.toLowerCase().includes(q) ||
        event.location.toLowerCase().includes(q) ||
        event.city.toLowerCase().includes(q);
      return matchCat && matchCity && matchDate && matchSearch;
    });
  }, [events, search, category, city, dateFilter]);

  const featuredEvents = useMemo(
    () => filteredEvents.filter((e) => e.featured),
    [filteredEvents]
  );

  const isFiltered =
    Boolean(search.trim()) ||
    category !== 'All' ||
    city !== 'All cities' ||
    dateFilter !== 'all';

  return (
    <AppShell>
      {/* Header */}
      <header className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[30px] font-bold tracking-tight text-[var(--text-primary)]">
            Discover experiences around you.
          </h1>
          <p className="mt-1 text-[15px] text-[var(--text-secondary)]">
            Join local drives, walks, workshops, and weekend meetups—or host your own.
          </p>
        </div>
        <Button variant="primary" onClick={() => setCreateEventOpen(true)}>
          <Plus className="w-4 h-4" />
          <span>Create Event</span>
        </Button>
      </header>

      {/* Filters Toolbar */}
      <div className="mb-5 grid grid-cols-1 md:grid-cols-12 gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search events by title, venue, or topic..."
          ariaLabel="Search events"
          className="md:col-span-6"
        />

        <select
          aria-label="Filter by city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="md:col-span-3 px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
        >
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value as DateFilter)}
          className="md:col-span-3 px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
        >
          <option value="all">All upcoming dates</option>
          <option value="dec">December 2026</option>
          <option value="jan">January 2027</option>
          <option value="registered">My registered events</option>
        </select>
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

      {filteredEvents.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events match these filters"
          description="Try selecting another city, broadening your date range, or create a brand-new gathering for your neighbourhood."
          actionLabel="Reset filters"
          onAction={() => {
            setSearch('');
            setCategory('All');
            setCity('All cities');
            setDateFilter('all');
          }}
        />
      ) : (
        <div className="space-y-10">
          {!isFiltered && featuredEvents.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Featured This Month
                </h2>
                <span className="text-xs text-[var(--text-muted)] tabular-nums">
                  {featuredEvents.length} highlighted
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {featuredEvents.slice(0, 2).map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {isFiltered ? 'Matching Events' : 'All Upcoming Events'}
              </h2>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
};
