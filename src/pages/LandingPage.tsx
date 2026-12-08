import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/assets';
import { BrandWordmark } from '../components/common/BrandWordmark';
import { Button } from '../components/common/Button';
import { MediaCover } from '../components/common/MediaCover';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Discover people',
    description:
      'Find students, neighbours, makers, and volunteers in your city who care about the same causes and hobbies you do.',
  },
  {
    step: '02',
    title: 'Join communities',
    description:
      'Step into interest-led local chapters—from urban forestry and courtyard libraries to heritage walks and sunrise cycling.',
  },
  {
    step: '03',
    title: 'Participate in events',
    description:
      'RSVP for weekend drives, workshops, and neighbourhood meetups in two clicks, or host your own gathering.',
  },
  {
    step: '04',
    title: 'Create an impact',
    description:
      'Turn passive scrolling into tangible stories, friendships, and visible contributions across your neighbourhood.',
  },
];

const IMPACT_STATS = [
  { value: '12,400+', label: 'Active neighbours across 9 Indian cities' },
  { value: '86', label: 'Local communities & student chapters' },
  { value: '340+', label: 'Real-world weekend events in 2026' },
  { value: '4.8 hrs', label: 'Average monthly hands-on participation' },
];

export const LandingPage: React.FC = () => {
  const { communities, events, showToast } = useApp();
  const featuredCommunities = communities.filter((c) => c.featured).slice(0, 3);
  const upcomingEvents = events.slice(0, 4);

  const handleFooterNotice = (label: string) => {
    showToast(`${label} information is part of the upcoming public launch.`, 'info');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[var(--bg-canvas)]/95 backdrop-blur-sm border-b border-[var(--border-subtle)]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
          <Link to="/" aria-label="Earthly Home" className="shrink-0">
            <BrandWordmark size="md" />
          </Link>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--text-secondary)]"
          >
            <a
              href="#about"
              className="hover:text-[var(--text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
            <Link
              to="/communities"
              className="hover:text-[var(--text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Explore Communities
            </Link>
            <Link
              to="/events"
              className="hover:text-[var(--text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Discover Events
            </Link>
            <Link
              to="/home"
              className="hover:text-[var(--text-primary)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Login
            </Link>
          </nav>

          <div className="flex items-center shrink-0">
            <Link to="/home">
              <Button size="sm" variant="primary">
                Join the Community
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-10 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#347A5A] mb-4">
              Community-first social network · Pune, Bengaluru, Mumbai & beyond
            </p>
            <h1 className="font-display font-extrabold text-[clamp(2.25rem,4vw,3.6rem)] leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)] text-balance max-w-xl">
              Find your people. Build something meaningful.
            </h1>
            <p className="mt-5 text-[17px] leading-[1.65] text-[var(--text-secondary)] max-w-lg">
              Discover communities, meet like-minded people, and turn shared interests
              into meaningful real-world experiences.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/home">
                <Button size="lg" variant="primary">
                  <span>Join earthly.</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/communities">
                <Button size="lg" variant="outline">
                  Explore Communities
                </Button>
              </Link>
            </div>
            <p className="mt-6 text-xs text-[var(--text-muted)]">
              Connect with people · Discover communities · Turn shared interests into real-world action
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[380px] rounded-[18px] overflow-hidden border border-[var(--border-subtle)]">
              <img
                src={IMAGES.heroGathering}
                alt="Young community members sharing potted plants and sketches together at a sunlit park table"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/75 via-black/35 to-transparent text-white">
                <p className="text-sm font-semibold">
                  Sunday Plant Swap & Community Circle · Lalbagh East Lawn
                </p>
                <p className="text-xs text-white/80 mt-0.5">
                  Hosted by Green Campus Collective · 34 neighbours attended
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column proof strip */}
        <div className="mt-14 pt-8 border-t border-[var(--border-subtle)] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {IMPACT_STATS.map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#183D32] dark:text-[#E7F0E9] tabular-nums tracking-tight">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)] leading-snug">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="about"
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16 lg:py-20"
      >
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#347A5A]">How Earthly works</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
              Built to move you from scrolling to showing up.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="pt-5 border-t border-[var(--border-subtle)] flex flex-col"
              >
                <span className="font-display text-sm font-bold text-[#347A5A] tabular-nums">
                  {item.step}.
                </span>
                <h3 className="mt-3 font-display text-lg font-bold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Communities */}
      <section className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#347A5A]">Featured communities</p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Groups already building together
            </h2>
          </div>
          <Link
            to="/communities"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#183D32] dark:text-[#E7F0E9] hover:text-[#347A5A] transition-colors whitespace-nowrap"
          >
            <span>Browse all communities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredCommunities.map((community) => (
            <Link
              key={community.id}
              to={`/communities/${community.id}`}
              className="group flex flex-col bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] overflow-hidden hover:border-[var(--border-strong)] transition-colors"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <MediaCover
                  src={community.coverImage}
                  alt={community.name}
                  variant={community.artworkVariant}
                  className="group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    <span className="font-medium text-[#347A5A]">{community.category}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{community.location}</span>
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-[var(--text-primary)] group-hover:text-[#347A5A] transition-colors">
                    {community.name}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                    {community.description}
                  </p>
                </div>
                <p className="mt-4 pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] flex items-center justify-between tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    {community.memberCount.toLocaleString()} members
                  </span>
                  <span>{community.weeklyActivity}</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="bg-[var(--bg-subtle)]/70 border-t border-[var(--border-subtle)] py-16 lg:py-20">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#347A5A]">Upcoming experiences</p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                Step outside this weekend
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#183D32] dark:text-[#E7F0E9] hover:text-[#347A5A] transition-colors whitespace-nowrap"
            >
              <span>See all events</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {upcomingEvents.map((event) => (
              <Link
                key={event.id}
                to={`/events/${event.id}`}
                className="group flex flex-col bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] overflow-hidden hover:border-[var(--border-strong)] transition-colors"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <MediaCover
                    src={event.coverImage}
                    alt={event.title}
                    variant={event.artworkVariant}
                    className="group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#347A5A]">{event.category}</p>
                    <h3 className="mt-1 font-display text-[15.5px] font-bold text-[var(--text-primary)] group-hover:text-[#347A5A] transition-colors line-clamp-2">
                      {event.title}
                    </h3>
                  </div>
                  <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] space-y-1 text-xs text-[var(--text-secondary)]">
                    <p className="flex items-center gap-1.5 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                      <span>
                        {event.displayDate} · {event.startTime}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                      <span className="truncate">{event.city}</span>
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="rounded-[18px] bg-[#183D32] text-white px-7 py-12 sm:px-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-balance">
              Your community is waiting. Find your place.
            </h2>
            <p className="mt-3 text-base text-white/80 leading-relaxed">
              Join neighbours, students, and organizers turning everyday weekends into shared purpose.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link to="/home">
              <button
                type="button"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[12px] bg-[#E8B85C] text-[#183D32] font-semibold text-[15px] hover:bg-[#DFAD4D] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Earthly Feed</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <BrandWordmark size="sm" />
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Connect with people. Discover communities. Act locally.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--text-secondary)]">
            <a href="#about" className="hover:text-[var(--text-primary)]">
              About
            </a>
            <button
              type="button"
              onClick={() => handleFooterNotice('Contact')}
              className="hover:text-[var(--text-primary)] cursor-pointer"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => handleFooterNotice('Privacy Policy')}
              className="hover:text-[var(--text-primary)] cursor-pointer"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => handleFooterNotice('Terms of Service')}
              className="hover:text-[var(--text-primary)] cursor-pointer"
            >
              Terms
            </button>
            <Link to="/explore" className="hover:text-[var(--text-primary)]">
              Explore
            </Link>
          </div>

          <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
            <button
              type="button"
              onClick={() => handleFooterNotice('Instagram')}
              className="hover:text-[var(--text-primary)] cursor-pointer"
            >
              Instagram
            </button>
            <button
              type="button"
              onClick={() => handleFooterNotice('LinkedIn')}
              className="hover:text-[var(--text-primary)] cursor-pointer"
            >
              LinkedIn
            </button>
            <span>© 2026 earthly.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
