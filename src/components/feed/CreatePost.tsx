import React, { useState } from 'react';
import { ImagePlus, X, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CategoryName } from '../../types';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import { IMAGES } from '../../data/assets';

interface CreatePostProps {
  defaultCommunityId?: string;
}

const QUICK_PHOTOS = [
  { label: 'Park Gathering', src: IMAGES.heroGathering },
  { label: 'Tree Drive', src: IMAGES.treePlantation },
  { label: 'Heritage Walk', src: IMAGES.heritageWalk },
  { label: 'Book Circle', src: IMAGES.bookLiteracy },
];

const CATEGORIES: CategoryName[] = [
  'Environment',
  'Education',
  'Animal Welfare',
  'Art & Culture',
  'Volunteering',
  'Sports',
  'Social Welfare',
  'Technology & Innovation',
];

export const CreatePost: React.FC<CreatePostProps> = ({ defaultCommunityId }) => {
  const { currentUser, communities, createPost } = useApp();
  const [content, setContent] = useState('');
  const [communityId, setCommunityId] = useState(defaultCommunityId || '');
  const [category, setCategory] = useState<CategoryName>('Environment');
  const [image, setImage] = useState<string>('');
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
        setShowPhotoPicker(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const selectedCommunity = communities.find((c) => c.id === communityId);
    createPost({
      content,
      communityId: communityId || undefined,
      category: selectedCommunity ? selectedCommunity.category : category,
      image: image || undefined,
    });
    setContent('');
    setImage('');
    setShowPhotoPicker(false);
    if (!defaultCommunityId) setCommunityId('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[16px] p-5"
    >
      <div className="flex items-start gap-3.5">
        <Avatar
          name={currentUser.name}
          initials={currentUser.avatarText}
          color={currentUser.avatarColor}
          size="md"
        />
        <div className="flex-1 min-w-0">
          <textarea
            rows={2}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share something with your community..."
            aria-label="Create a post"
            className="w-full text-[15px] leading-relaxed bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none resize-none"
          />

          {image && (
            <div className="relative mt-3 rounded-[12px] overflow-hidden border border-[var(--border-subtle)] max-h-64">
              <img
                src={image}
                alt="Selected post attachment"
                referrerPolicy="no-referrer"
                className="w-full h-56 object-cover"
              />
              <button
                type="button"
                onClick={() => setImage('')}
                aria-label="Remove attached photo"
                className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/65 text-white hover:bg-black/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {showPhotoPicker && (
            <div className="mt-3 p-3.5 rounded-[12px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Attach a photo from your device or sample gallery
                </span>
                <button
                  type="button"
                  onClick={() => setShowPhotoPicker(false)}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                {QUICK_PHOTOS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setImage(item.src);
                      setShowPhotoPicker(false);
                    }}
                    className="group relative rounded-[8px] overflow-hidden aspect-[4/3] border border-[var(--border-subtle)] cursor-pointer text-left"
                  >
                    <img
                      src={item.src}
                      alt={item.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    <span className="absolute inset-x-0 bottom-0 px-2 py-1 text-[11px] font-medium text-white bg-gradient-to-t from-black/75 to-transparent">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--t-500)] hover:underline cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Upload image from computer</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}

          <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPhotoPicker((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ImagePlus className="w-4 h-4 text-[var(--t-500)]" />
                <span>Add photo</span>
              </button>

              {!defaultCommunityId && (
                <select
                  aria-label="Select community"
                  value={communityId}
                  onChange={(e) => setCommunityId(e.target.value)}
                  className="text-xs px-2.5 py-1.5 rounded-[10px] bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] focus:outline-none focus:border-[var(--t-500)] max-w-[175px]"
                >
                  <option value="">General feed</option>
                  {communities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}

              {!communityId && (
                <select
                  aria-label="Select topic category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryName)}
                  className="text-xs px-2.5 py-1.5 rounded-[10px] bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] focus:outline-none focus:border-[var(--t-500)]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <Button type="submit" size="sm" variant="primary" disabled={!content.trim()}>
              <Send className="w-3.5 h-3.5" />
              <span>Create Post</span>
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
};
