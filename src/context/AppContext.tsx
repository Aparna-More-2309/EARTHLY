import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ArtworkVariant,
  CategoryName,
  Community,
  CommunityEvent,
  NotificationItem,
  Post,
  ToastMessage,
  User,
  UserSettings,
} from '../types';
import { CURRENT_USER_ID, INITIAL_USERS } from '../data/users';
import { INITIAL_COMMUNITIES } from '../data/communities';
import { INITIAL_EVENTS } from '../data/events';
import { INITIAL_POSTS } from '../data/posts';
import { INITIAL_NOTIFICATIONS } from '../data/notifications';

const STORAGE_KEY = 'earthly_prototype_state_v1';

interface PersistedState {
  users: User[];
  communities: Community[];
  events: CommunityEvent[];
  posts: Post[];
  notifications: NotificationItem[];
  connectedUserIds: string[];
  settings: UserSettings;
  savedPostIds: string[];
}

const DEFAULT_SETTINGS: UserSettings = {
  emailNotifications: true,
  eventReminders: true,
  communityUpdates: true,
  connectionRequests: true,
  profileVisibility: 'public',
  showLocation: true,
  allowEventInvites: true,
  theme: 'light',
  colorTheme: 'nature',
  compactFeed: false,
};

const DEFAULT_CONNECTED_IDS = ['u2', 'u3', 'u4', 'u8'];

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        users: parsed.users?.length ? parsed.users : INITIAL_USERS,
        communities: parsed.communities?.length ? parsed.communities : INITIAL_COMMUNITIES,
        events: parsed.events?.length ? parsed.events : INITIAL_EVENTS,
        posts: parsed.posts?.length ? parsed.posts : INITIAL_POSTS,
        notifications: parsed.notifications?.length ? parsed.notifications : INITIAL_NOTIFICATIONS,
        connectedUserIds: Array.isArray(parsed.connectedUserIds)
          ? parsed.connectedUserIds
          : DEFAULT_CONNECTED_IDS,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
        savedPostIds: Array.isArray(parsed.savedPostIds) ? parsed.savedPostIds : [],
      };
    }
  } catch {
    // Fallback to default seed data if localStorage is unavailable or corrupted
  }
  return {
    users: INITIAL_USERS,
    communities: INITIAL_COMMUNITIES,
    events: INITIAL_EVENTS,
    posts: INITIAL_POSTS,
    notifications: INITIAL_NOTIFICATIONS,
    connectedUserIds: DEFAULT_CONNECTED_IDS,
    settings: DEFAULT_SETTINGS,
    savedPostIds: [],
  };
}

export interface CreatePostInput {
  content: string;
  communityId?: string;
  category: CategoryName;
  image?: string;
  artworkVariant?: ArtworkVariant;
}

export interface CreateEventInput {
  title: string;
  description: string;
  category: CategoryName;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  city: string;
  maxParticipants: number;
  communityId?: string;
  coverImage?: string;
  artworkVariant: ArtworkVariant;
}

interface AppContextValue {
  currentUser: User;
  users: User[];
  communities: Community[];
  events: CommunityEvent[];
  posts: Post[];
  notifications: NotificationItem[];
  connectedUserIds: string[];
  savedPostIds: string[];
  settings: UserSettings;
  unreadNotificationsCount: number;
  toasts: ToastMessage[];
  isCreateEventOpen: boolean;
  setCreateEventOpen: (open: boolean) => void;
  getUserById: (id: string) => User | undefined;
  getUserByUsername: (username: string) => User | undefined;
  getCommunityById: (id: string) => Community | undefined;
  createPost: (input: CreatePostInput) => void;
  toggleLikePost: (postId: string) => void;
  toggleSavePost: (postId: string) => void;
  addComment: (postId: string, text: string) => void;
  sharePost: (postId: string) => void;
  deletePost: (postId: string) => void;
  toggleJoinCommunity: (communityId: string) => void;
  toggleRegisterEvent: (eventId: string) => void;
  createEvent: (input: CreateEventInput) => CommunityEvent;
  toggleConnectUser: (userId: string) => void;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'username' | 'role' | 'bio' | 'location' | 'interests'>>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (updates: Partial<UserSettings>) => void;
  resetDemoData: () => void;
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  if (time24.toUpperCase().includes('AM') || time24.toUpperCase().includes('PM')) return time24;
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${String(hour12).padStart(2, '0')}:${mStr} ${period}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isCreateEventOpen, setCreateEventOpen] = useState(false);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Apply light / dark theme class on document root
  useEffect(() => {
    const rootEl = document.documentElement;
    if (state.settings.theme === 'dark') {
      rootEl.classList.add('dark');
    } else {
      rootEl.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Apply colour theme (nature / animal / aqua) via data-theme on <html>
  useEffect(() => {
    document.documentElement.dataset.theme = state.settings.colorTheme;
  }, [state.settings.colorTheme]);

  const showToast = (message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === CURRENT_USER_ID) || state.users[0],
    [state.users]
  );

  const unreadNotificationsCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const getUserById = (id: string) => state.users.find((u) => u.id === id);
  const getUserByUsername = (username: string) =>
    state.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  const getCommunityById = (id: string) => state.communities.find((c) => c.id === id);

  const createPost = (input: CreatePostInput) => {
    const newPost: Post = {
      id: `p_${Date.now()}`,
      userId: CURRENT_USER_ID,
      communityId: input.communityId || undefined,
      category: input.category,
      location: currentUser.location.split(',')[0] || 'Pune',
      timestamp: 'Just now',
      content: input.content.trim(),
      image: input.image || undefined,
      artworkVariant: !input.image ? input.artworkVariant : undefined,
      likedBy: [],
      comments: [],
      sharesCount: 0,
      isNearby: true,
    };
    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
    }));
    showToast('Your post is live in the community feed.');
  };

  const toggleLikePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        const alreadyLiked = post.likedBy.includes(CURRENT_USER_ID);
        return {
          ...post,
          likedBy: alreadyLiked
            ? post.likedBy.filter((id) => id !== CURRENT_USER_ID)
            : [...post.likedBy, CURRENT_USER_ID],
        };
      }),
    }));
  };

  const toggleSavePost = (postId: string) => {
    const isSaved = state.savedPostIds.includes(postId);
    setState((prev) => ({
      ...prev,
      savedPostIds: isSaved
        ? prev.savedPostIds.filter((id) => id !== postId)
        : [...prev.savedPostIds, postId],
    }));
    showToast(isSaved ? 'Removed from saved posts.' : 'Saved post for later.', 'info');
  };

  const addComment = (postId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: [
            ...post.comments,
            {
              id: `cm_${Date.now()}`,
              userId: CURRENT_USER_ID,
              text: trimmed,
              timestamp: 'Just now',
            },
          ],
        };
      }),
    }));
    showToast('Comment added.');
  };

  const sharePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) =>
        post.id === postId ? { ...post, sharesCount: post.sharesCount + 1 } : post
      ),
    }));
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(`${window.location.origin}/home#post-${postId}`).catch(() => {});
    }
    showToast('Post link copied to clipboard.', 'info');
  };

  const deletePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
    }));
    showToast('Post removed from feed.', 'info');
  };

  const toggleJoinCommunity = (communityId: string) => {
    const target = state.communities.find((c) => c.id === communityId);
    if (!target) return;
    const isMember = target.memberIds.includes(CURRENT_USER_ID);

    setState((prev) => ({
      ...prev,
      communities: prev.communities.map((c) => {
        if (c.id !== communityId) return c;
        return {
          ...c,
          memberIds: isMember
            ? c.memberIds.filter((id) => id !== CURRENT_USER_ID)
            : [...c.memberIds, CURRENT_USER_ID],
          memberCount: isMember ? Math.max(0, c.memberCount - 1) : c.memberCount + 1,
        };
      }),
    }));
    showToast(
      isMember ? `Left ${target.name}.` : `Welcome to ${target.name}!`,
      isMember ? 'info' : 'success'
    );
  };

  const toggleRegisterEvent = (eventId: string) => {
    const target = state.events.find((e) => e.id === eventId);
    if (!target) return;
    const isRegistered = target.registeredUserIds.includes(CURRENT_USER_ID);

    if (!isRegistered && target.registeredUserIds.length >= target.maxParticipants) {
      showToast('This event has reached maximum capacity.', 'warning');
      return;
    }

    setState((prev) => {
      const updatedEvents = prev.events.map((e) => {
        if (e.id !== eventId) return e;
        return {
          ...e,
          registeredUserIds: isRegistered
            ? e.registeredUserIds.filter((id) => id !== CURRENT_USER_ID)
            : [...e.registeredUserIds, CURRENT_USER_ID],
        };
      });

      const updatedUsers = prev.users.map((u) => {
        if (u.id !== CURRENT_USER_ID) return u;
        return {
          ...u,
          eventsAttendedCount: isRegistered
            ? Math.max(0, u.eventsAttendedCount - 1)
            : u.eventsAttendedCount + 1,
        };
      });

      const newNotification: NotificationItem[] = !isRegistered
        ? [
            {
              id: `n_${Date.now()}`,
              type: 'event_registered',
              title: `Registration confirmed: ${target.title}`,
              message: `You’re on the list for ${target.displayDate} at ${target.location}.`,
              timestamp: 'Just now',
              read: false,
              linkTo: `/events/${target.id}`,
            },
          ]
        : [];

      return {
        ...prev,
        events: updatedEvents,
        users: updatedUsers,
        notifications: [...newNotification, ...prev.notifications],
      };
    });

    showToast(
      isRegistered
        ? `Cancelled registration for ${target.title}.`
        : `Registered for ${target.title}! See you there.`,
      isRegistered ? 'info' : 'success'
    );
  };

  const createEvent = (input: CreateEventInput): CommunityEvent => {
    const newEvent: CommunityEvent = {
      id: `e_${Date.now()}`,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      date: input.date,
      displayDate: formatDisplayDate(input.date),
      startTime: formatTime12h(input.startTime),
      endTime: formatTime12h(input.endTime),
      location: input.location.trim(),
      city: input.city.trim() || 'Pune',
      organizerId: CURRENT_USER_ID,
      communityId: input.communityId || undefined,
      maxParticipants: Number(input.maxParticipants) || 40,
      registeredUserIds: [CURRENT_USER_ID],
      coverImage: input.coverImage?.trim() || undefined,
      artworkVariant: input.artworkVariant,
      featured: false,
      highlights: [
        'Hosted directly by an Earthly community member',
        'Open to newcomers and first-time participants',
      ],
    };

    setState((prev) => ({
      ...prev,
      events: [newEvent, ...prev.events],
      users: prev.users.map((u) =>
        u.id === CURRENT_USER_ID
          ? { ...u, eventsOrganizedCount: u.eventsOrganizedCount + 1 }
          : u
      ),
      notifications: [
        {
          id: `n_${Date.now()}`,
          type: 'community_announcement',
          title: `Event published: ${newEvent.title}`,
          message: `Your event on ${newEvent.displayDate} is now live and discoverable on Earthly.`,
          timestamp: 'Just now',
          read: false,
          linkTo: `/events/${newEvent.id}`,
        },
        ...prev.notifications,
      ],
    }));

    showToast(`Created “${newEvent.title}” — now live on Events.`);
    return newEvent;
  };

  const toggleConnectUser = (userId: string) => {
    if (userId === CURRENT_USER_ID) return;
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    const isConnected = state.connectedUserIds.includes(userId);

    setState((prev) => ({
      ...prev,
      connectedUserIds: isConnected
        ? prev.connectedUserIds.filter((id) => id !== userId)
        : [...prev.connectedUserIds, userId],
    }));

    showToast(
      isConnected ? `Disconnected from ${target.name}.` : `Connected with ${target.name}.`,
      isConnected ? 'info' : 'success'
    );
  };

  const updateProfile = (
    updates: Partial<Pick<User, 'name' | 'username' | 'role' | 'bio' | 'location' | 'interests'>>
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== CURRENT_USER_ID) return u;
        const nextName = updates.name ?? u.name;
        const parts = nextName.trim().split(/\s+/);
        const initials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
            : nextName.slice(0, 2).toUpperCase();
        return {
          ...u,
          ...updates,
          avatarText: initials || u.avatarText,
        };
      }),
    }));
    showToast('Profile updated.');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read.', 'info');
  };

  const updateSettings = (updates: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      users: INITIAL_USERS,
      communities: INITIAL_COMMUNITIES,
      events: INITIAL_EVENTS,
      posts: INITIAL_POSTS,
      notifications: INITIAL_NOTIFICATIONS,
      connectedUserIds: DEFAULT_CONNECTED_IDS,
      settings: DEFAULT_SETTINGS,
      savedPostIds: [],
    });
    showToast('Prototype data restored to initial sample state.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users: state.users,
        communities: state.communities,
        events: state.events,
        posts: state.posts,
        notifications: state.notifications,
        connectedUserIds: state.connectedUserIds,
        savedPostIds: state.savedPostIds,
        settings: state.settings,
        unreadNotificationsCount,
        toasts,
        isCreateEventOpen,
        setCreateEventOpen,
        getUserById,
        getUserByUsername,
        getCommunityById,
        createPost,
        toggleLikePost,
        toggleSavePost,
        addComment,
        sharePost,
        deletePost,
        toggleJoinCommunity,
        toggleRegisterEvent,
        createEvent,
        toggleConnectUser,
        updateProfile,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
