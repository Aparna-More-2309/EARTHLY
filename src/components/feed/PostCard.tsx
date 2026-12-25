import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Bookmark,
  Trash2,
  Send,
} from 'lucide-react';
import { Post } from '../../types';
import { useApp } from '../../context/AppContext';
import { CURRENT_USER_ID } from '../../data/users';
import { Avatar } from '../common/Avatar';
import { MediaCover } from '../common/MediaCover';

interface PostCardProps {
  post: Post;
  compact?: boolean;
}

export const PostCard: React.FC<PostCardProps> = ({ post, compact = false }) => {
  const {
    currentUser,
    getUserById,
    getCommunityById,
    savedPostIds,
    toggleLikePost,
    toggleSavePost,
    addComment,
    sharePost,
    deletePost,
  } = useApp();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const author = getUserById(post.userId);
  const community = post.communityId ? getCommunityById(post.communityId) : undefined;
  if (!author) return null;

  const isLiked = post.likedBy.includes(CURRENT_USER_ID);
  const isSaved = savedPostIds.includes(post.id);
  const isOwnPost = post.userId === CURRENT_USER_ID;

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post.id, commentText);
    setCommentText('');
    setShowComments(true);
  };

  return (
    <article
      id={`post-${post.id}`}
      className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] transition-colors ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <Link to={`/profile/${author.username}`} className="shrink-0">
            <Avatar
              name={author.name}
              initials={author.avatarText}
              color={author.avatarColor}
              size={compact ? 'sm' : 'md'}
            />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-snug">
              <Link
                to={`/profile/${author.username}`}
                className="font-display font-semibold text-[15px] text-[var(--text-primary)] hover:text-[var(--t-500)] transition-colors truncate"
              >
                {author.name}
              </Link>
              <span className="text-xs text-[var(--text-muted)]">@{author.username}</span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-[var(--text-muted)]">
              {community ? (
                <Link
                  to={`/communities/${community.id}`}
                  className="font-medium text-[var(--t-500)] hover:underline"
                >
                  {community.name}
                </Link>
              ) : (
                <span>{post.category}</span>
              )}
              <span aria-hidden="true">·</span>
              <span>{post.timestamp}</span>
              <span aria-hidden="true">·</span>
              <span>{post.location}</span>
            </div>
          </div>
        </div>

        {/* More Menu */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Post options"
            aria-expanded={menuOpen}
            className="p-2 rounded-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 mt-1 w-44 z-20 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[12px] shadow-lg py-1.5">
                <button
                  type="button"
                  onClick={() => {
                    toggleSavePost(post.id);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] flex items-center gap-2.5 cursor-pointer"
                >
                  <Bookmark className="w-4 h-4 text-[var(--text-secondary)]" />
                  <span>{isSaved ? 'Unsave post' : 'Save post'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sharePost(post.id);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] flex items-center gap-2.5 cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-[var(--text-secondary)]" />
                  <span>Copy link</span>
                </button>
                {isOwnPost && (
                  <button
                    type="button"
                    onClick={() => {
                      deletePost(post.id);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-sm text-[#B33A27] hover:bg-[#FCECE9] dark:hover:bg-[#3B1E1A] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete post</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Body text */}
      <p className="mt-3.5 text-[15px] leading-[1.65] text-[var(--text-primary)] whitespace-pre-line">
        {post.content}
      </p>

      {/* Media attachment */}
      {(post.image || post.artworkVariant) && (
        <div className="mt-4 rounded-[12px] overflow-hidden border border-[var(--border-subtle)] aspect-[16/10]">
          <MediaCover
            src={post.image}
            alt={`Shared by ${author.name}`}
            variant={post.artworkVariant || 'botanical'}
            label={!post.image ? `${post.category} · ${post.location}` : undefined}
          />
        </div>
      )}

      {/* Action bar */}
      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => toggleLikePost(post.id)}
            aria-pressed={isLiked}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-sm font-medium transition-colors cursor-pointer ${
              isLiked
                ? 'text-[#C94E3A] bg-[#FCECE9] dark:bg-[#3A201C] dark:text-[#F09A89]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            <span className="tabular-nums">{post.likedBy.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            aria-expanded={showComments}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-sm font-medium transition-colors cursor-pointer ${
              showComments
                ? 'text-[var(--t-800)] dark:text-[var(--t-50)] bg-[var(--bg-sage)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span className="tabular-nums">{post.comments.length}</span>
          </button>

          <button
            type="button"
            onClick={() => sharePost(post.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span className="tabular-nums">{post.sharesCount}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => toggleSavePost(post.id)}
          aria-label={isSaved ? 'Remove from saved' : 'Save post'}
          className={`p-2 rounded-[10px] transition-colors cursor-pointer ${
            isSaved
              ? 'text-[var(--t-500)] bg-[var(--bg-sage)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Expandable comments */}
      {showComments && (
        <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] space-y-4">
          {post.comments.length > 0 ? (
            <div className="space-y-3.5">
              {post.comments.map((comment) => {
                const commenter = getUserById(comment.userId);
                if (!commenter) return null;
                return (
                  <div key={comment.id} className="flex items-start gap-2.5">
                    <Link to={`/profile/${commenter.username}`} className="shrink-0 mt-0.5">
                      <Avatar
                        name={commenter.name}
                        initials={commenter.avatarText}
                        color={commenter.avatarColor}
                        size="xs"
                      />
                    </Link>
                    <div className="flex-1 min-w-0 bg-[var(--bg-subtle)] rounded-[12px] px-3.5 py-2.5">
                      <div className="flex items-center gap-2 text-xs">
                        <Link
                          to={`/profile/${commenter.username}`}
                          className="font-semibold text-[var(--text-primary)] hover:text-[var(--t-500)]"
                        >
                          {commenter.name}
                        </Link>
                        <span className="text-[var(--text-muted)]">{comment.timestamp}</span>
                      </div>
                      <p className="mt-1 text-sm text-[var(--text-primary)] leading-relaxed">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">
              No comments yet. Start the conversation below.
            </p>
          )}

          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2.5">
            <Avatar
              name={currentUser.name}
              initials={currentUser.avatarText}
              color={currentUser.avatarColor}
              size="xs"
            />
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a thoughtful reply..."
              aria-label="Add a comment"
              className="flex-1 min-w-0 px-3.5 py-2 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--t-500)]"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              aria-label="Send comment"
              className="p-2.5 rounded-[10px] bg-[var(--t-800)] text-white hover:bg-[var(--t-900)] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </article>
  );
};
