export type CategoryName =
  | 'Environment'
  | 'Education'
  | 'Animal Welfare'
  | 'Art & Culture'
  | 'Volunteering'
  | 'Sports'
  | 'Social Welfare'
  | 'Technology & Innovation';

export type ArtworkVariant =
  | 'botanical'
  | 'arch'
  | 'library'
  | 'cycling'
  | 'pottery'
  | 'civic'
  | 'compost'
  | 'shelter';

export interface User {
  id: string;
  name: string;
  username: string;
  role: string;
  bio: string;
  location: string;
  joinedDate: string;
  interests: string[];
  avatarColor: string;
  avatarText: string;
  coverVariant: ArtworkVariant;
  eventsAttendedCount: number;
  eventsOrganizedCount: number;
  hoursContributed: number;
}

export interface Comment {
  id: string;
  userId: string;
  text: string;
  timestamp: string;
}

export interface Post {
  id: string;
  userId: string;
  communityId?: string;
  category: CategoryName;
  location: string;
  timestamp: string;
  content: string;
  image?: string;
  artworkVariant?: ArtworkVariant;
  likedBy: string[];
  comments: Comment[];
  sharesCount: number;
  isNearby?: boolean;
}

export interface Community {
  id: string;
  name: string;
  handle: string;
  description: string;
  about: string;
  category: CategoryName;
  location: string;
  memberCount: number;
  coverImage?: string;
  artworkVariant: ArtworkVariant;
  logoColor: string;
  logoInitials: string;
  foundedYear: number;
  weeklyActivity: string;
  featured?: boolean;
  memberIds: string[];
}

export interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  category: CategoryName;
  date: string; // YYYY-MM-DD
  displayDate: string;
  startTime: string;
  endTime: string;
  location: string;
  city: string;
  organizerId: string;
  communityId?: string;
  maxParticipants: number;
  registeredUserIds: string[];
  coverImage?: string;
  artworkVariant: ArtworkVariant;
  featured?: boolean;
  highlights?: string[];
}

export type NotificationType =
  | 'like'
  | 'comment'
  | 'connect'
  | 'community_invite'
  | 'event_registered'
  | 'event_reminder'
  | 'community_announcement';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  actorId?: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  linkTo: string;
}

export type ColorTheme = 'nature' | 'animal' | 'aqua';

export interface UserSettings {
  emailNotifications: boolean;
  eventReminders: boolean;
  communityUpdates: boolean;
  connectionRequests: boolean;
  profileVisibility: 'public' | 'community' | 'connections';
  showLocation: boolean;
  allowEventInvites: boolean;
  theme: 'light' | 'dark';
  colorTheme: ColorTheme;
  compactFeed: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'success' | 'info' | 'warning';
}
