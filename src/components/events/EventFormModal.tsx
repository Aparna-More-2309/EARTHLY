import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ArtworkVariant, CategoryName } from '../../types';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { MediaCover } from '../common/MediaCover';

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

const CATEGORY_ARTWORK: Record<CategoryName, ArtworkVariant> = {
  Environment: 'botanical',
  Education: 'library',
  'Animal Welfare': 'shelter',
  'Art & Culture': 'arch',
  Volunteering: 'compost',
  Sports: 'cycling',
  'Social Welfare': 'pottery',
  'Technology & Innovation': 'civic',
};

export const EventFormModal: React.FC = () => {
  const navigate = useNavigate();
  const { isCreateEventOpen, setCreateEventOpen, createEvent, communities } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CategoryName>('Environment');
  const [date, setDate] = useState('2026-12-28');
  const [startTime, setStartTime] = useState('07:30');
  const [endTime, setEndTime] = useState('10:00');
  const [location, setLocation] = useState('');
  const [city, setCity] = useState('Pune');
  const [maxParticipants, setMaxParticipants] = useState('40');
  const [communityId, setCommunityId] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [error, setError] = useState('');

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('Environment');
    setDate('2026-12-28');
    setStartTime('07:30');
    setEndTime('10:00');
    setLocation('');
    setCity('Pune');
    setMaxParticipants('40');
    setCommunityId('');
    setCoverImage('');
    setError('');
  };

  const handleClose = () => {
    setCreateEventOpen(false);
    setError('');
  };

  const handleFilePreview = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !date || !location.trim()) {
      setError('Please fill in event name, description, date, and venue location.');
      return;
    }
    const maxNum = Number(maxParticipants);
    if (!Number.isFinite(maxNum) || maxNum < 2 || maxNum > 500) {
      setError('Maximum participants should be between 2 and 500.');
      return;
    }

    const created = createEvent({
      title,
      description,
      category,
      date,
      startTime,
      endTime,
      location,
      city,
      maxParticipants: maxNum,
      communityId: communityId || undefined,
      coverImage: coverImage || undefined,
      artworkVariant: CATEGORY_ARTWORK[category],
    });

    resetForm();
    setCreateEventOpen(false);
    navigate(`/events/${created.id}`);
  };

  return (
    <Modal
      isOpen={isCreateEventOpen}
      onClose={handleClose}
      title="Host an Earthly Event"
      subtitle="Bring neighbours together around a real-world activity or cause."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="px-4 py-3 rounded-[12px] bg-[#FCECE9] text-[#9E3524] text-sm font-medium"
          >
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
            Event name *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Sunday Park Seed Swap & Sketching"
            className="w-full px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryName)}
              className="w-full px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Host with a community (optional)
            </label>
            <select
              value={communityId}
              onChange={(e) => setCommunityId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
            >
              <option value="">Independent community meetup</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
            Description *
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What will participants do, what should they bring, and who is welcome?"
            className="w-full px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)] resize-none"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Date *
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Start time *
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              End time *
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Venue / meeting point *
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Empress Botanical Garden Main Gate"
              className="w-full px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              City *
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Pune"
              className="w-full px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Maximum participants *
            </label>
            <input
              type="number"
              min={2}
              max={500}
              value={maxParticipants}
              onChange={(e) => setMaxParticipants(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)] tabular-nums"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Cover image URL (optional)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={coverImage.startsWith('data:') ? '' : coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="Paste image URL or upload"
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-[12px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--t-500)]"
              />
              <label className="inline-flex items-center justify-center px-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0">
                <ImagePlus className="w-4 h-4" />
                <span className="sr-only">Upload cover image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFilePreview}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="h-32 rounded-[12px] overflow-hidden border border-[var(--border-subtle)]">
          <MediaCover
            src={coverImage || undefined}
            alt="Event cover preview"
            variant={CATEGORY_ARTWORK[category]}
            label={title || `${category} Event Preview`}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Publish Event
          </Button>
        </div>
      </form>
    </Modal>
  );
};
