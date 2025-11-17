

export enum PostType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  LIVE = 'LIVE',
}

export enum CommentType {
  TEXT = 'TEXT',
  VIDEO = 'VIDEO',
  VOICE_NOTE = 'VOICE_NOTE',
}

export enum StatusType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
}

export interface Status {
  id: string;
  type: StatusType;
  content: string; // URL to image/video
  createdAt: Date;
  viewedBy: string[]; // Array of user IDs who have viewed it
}

export interface ThemeColors {
  bg: string;
  surface: string;
  surfaceLight: string;
  primary: string;
  secondary: string;
  textPrimary: string;
  textSecondary: string;
}

export interface Theme {
  name: string;
  colors: ThemeColors;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  worldPhoneNumber: string;
  verifiedByPhoneNumber?: string;
  avatar: string;
  followers: number;
  mBalance: number;
  usdBalance: number;
  totalViews: number;
  totalWatchTime: number; // in seconds
  seekingFollowers: {
    active: boolean;
    target: number;
    gained: number;
    reward: number; // M per follow
  };
  gender: string;
  age: number;
  country: string;
  address: {
    street: string;
    city: string;
    state: string;
  };
  ethnicity: string;
  school?: string;
  business?: string;
  maritalStatus: 'Single' | 'Married' | 'In a Relationship' | 'Complicated';
  lastSeen: string; // e.g., 'Online', '5m ago', '1h ago'
  religion?: string;
  height?: number; // in cm
  weight?: number; // in kg
  hashtags: string[];
  interests: string[];
  isOnline?: boolean;
  reports: number;
  isSuspended: boolean;
  suspensionEndDate?: string;
  followerApprovalMode: 'manual' | 'automatic';
  statuses?: Status[];
  blockedUserIds?: string[];
}

export interface Comment {
  id: string;
  author: User;
  type: CommentType;
  content: string;
  likes: number;
  replies: Comment[];
  reports: number;
}

export interface LiveStreamAnalytics {
  peakViewers: number;
  newFollowers: number;
  totalDonations: number;
  viewerHistory: number[];
}

export interface Post {
  id:string;
  author: User;
  type: PostType;
  content: string; // Text content or image/video URL
  caption?: string; // Caption for image/video posts
  timestamp: string;
  createdAt: Date;
  views: number;
  watchTime: number; // in seconds
  fundsGenerated: number; // in USD
  likes: number;
  shares: number;
  dms: number;
  comments: Comment[];
  sharerIds: string[];
  reports: number;
  donations?: { from: string, amount: number }[];
  liveStreamAnalytics?: LiveStreamAnalytics;
}

export enum ChatMessageType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  DOCUMENT = 'DOCUMENT',
  VOICE_NOTE = 'VOICE_NOTE',
  FUNDS_TRANSFER = 'FUNDS_TRANSFER',
  VIDEO_CALL_INFO = 'VIDEO_CALL_INFO',
  AUDIO_CALL_INFO = 'AUDIO_CALL_INFO',
  GROUP_CALL_INFO = 'GROUP_CALL_INFO',
}

// FIX: Added missing ChatMessage interface to resolve compilation errors.
export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string; // For DMs
  groupId?: string; // For Group Chats
  type: ChatMessageType;
  content: string;
  timestamp: string;
  cost: number;
  amount?: number; // For fund transfers
  fileName?: string;
  fileUrl?: string; // For images, docs
  callDuration?: number; // in seconds
}

// FIX: Added missing Negotiation interface to resolve compilation errors.
export interface Negotiation {
  id: string;
  fromUser: User;
  toUser: User;
  offerAmount: number;
  status: 'pending';
}

export interface FollowRequest {
    id: string;
    fromUser: User;
    toUser: User;
    status: 'pending';
    fromCampaign: boolean;
}

export interface Notification {
  id: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

export interface ActiveCall {
    withUser: User;
    type: 'video' | 'audio';
}

export interface ActiveGroupCall {
    id: string; // Corresponds to groupId
    participants: User[];
    type: 'video' | 'audio';
    magnifiedParticipantId?: string;
}

export interface GroupConversation {
    id: string;
    participants: User[];
    messages: ChatMessage[];
    name: string;
}

// FIX: Added missing ChapterContent and Chapter interfaces to resolve compilation errors.
export interface ChapterContent {
  title: string;
  content: string;
}

export interface Chapter {
  id: string;
  symptom: string;
  title: string;
  content: string;
}