import React from 'react';
import { Link } from 'react-router-dom';
import { Users, MapPin, Check } from 'lucide-react';
import { Community } from '../../types';
import { useApp } from '../../context/AppContext';
import { CURRENT_USER_ID } from '../../data/users';
import { MediaCover } from '../common/MediaCover';
import { Button } from '../common/Button';

interface CommunityCardProps {
  community: Community;
  showJoinButton?: boolean;
}

export const CommunityCard: React.FC<CommunityCardProps> = ({
  community,
  showJoinButton = true,
}) => {
  const { toggleJoinCommunity } = useApp();
  const isMember = community.memberIds.includes(CURRENT_USER_ID);

  return (
    <article className="group flex flex-col bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] overflow-hidden hover:border-[var(--border-strong)] transition-colors">
      <Link to={`/communities/${community.id}`} className="block relative aspect-[16/9] overflow-hidden">
        <MediaCover
          src={community.coverImage}
          alt={community.name}
          variant={community.artworkVariant}
          label={!community.coverImage ? community.category : undefined}
          className="group-hover:scale-[1.02] transition-transform duration-300"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                style={{ backgroundColor: community.logoColor }}
                className="w-10 h-10 rounded-[11px] text-white font-display font-bold text-sm flex items-center justify-center shrink-0"
              >
                {community.logoInitials}
              </div>
              <div className="min-w-0">
                <Link
                  to={`/communities/${community.id}`}
                  className="block font-display font-bold text-[16px] text-[var(--text-primary)] group-hover:text-[var(--t-500)] transition-colors truncate"
                >
                  {community.name}
                </Link>
                <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                  <span className="text-[var(--t-500)] font-medium">{community.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{community.weeklyActivity}</span>
                </p>
              </div>
            </div>
          </div>

          <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
            {community.description}
          </p>
        </div>

        <div className="mt-4 pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-[var(--text-muted)] min-w-0">
            <span className="inline-flex items-center gap-1 tabular-nums whitespace-nowrap">
              <Users className="w-3.5 h-3.5" />
              {community.memberCount.toLocaleString()} members
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{community.location.split(',')[0]}</span>
            </span>
          </div>

          {showJoinButton && (
            <Button
              size="sm"
              variant={isMember ? 'subtle' : 'outline'}
              onClick={() => toggleJoinCommunity(community.id)}
            >
              {isMember ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Joined</span>
                </>
              ) : (
                <span>Join</span>
              )}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};
