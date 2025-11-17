

import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { User, Post, PostType, Comment, ChatMessage, ChatMessageType, Negotiation, CommentType, FollowRequest, LiveStreamAnalytics, Theme, Notification, ActiveCall, GroupConversation, ActiveGroupCall, Status, StatusType } from './types';
import Header from './components/Header';
import Feed from './components/Feed';
import ProfileSidebar from './components/ProfileSidebar';
import WalletModal from './components/WalletModal';
import EditProfilePictureModal from './components/EditProfilePictureModal';
import LiveStreamModal from './components/LiveStreamModal';
import Messenger from './components/Messenger';
import SearchPage from './components/SearchPage';
import NegotiationModal from './components/NegotiationModal';
import TrendingFeeds from './components/TrendingFeeds';
import PhoneCallModal from './components/PhoneCallModal';
import Auth from './components/Auth';
import ThemeSwitcher from './components/ThemeSwitcher';
import Intro from './components/Intro';
import VideoCallModal from './components/VideoCallModal';
import StartGroupCallModal from './components/StartGroupCallModal';
import GroupVideoCallModal from './components/GroupVideoCallModal';
import FollowsListModal from './components/FollowsListModal';
import StatusViewerModal from './components/StatusViewerModal';


// --- THEME DATA ---
const themes: Theme[] = [
  {
    name: 'Indigo',
    colors: {
      bg: '#0a192f',
      surface: '#172a45',
      surfaceLight: '#303C55',
      primary: '#4f46e5',
      secondary: '#a78bfa',
      textPrimary: '#e5e7eb',
      textSecondary: '#9ca3af',
    },
  },
  {
    name: 'Rose',
    colors: {
      bg: '#1a1a2e',
      surface: '#16213e',
      surfaceLight: '#2c3e50',
      primary: '#e94560',
      secondary: '#0f3460',
      textPrimary: '#f5f5f5',
      textSecondary: '#a7a7a7',
    },
  },
  {
    name: 'Forest',
    colors: {
      bg: '#0F2027',
      surface: '#203A43',
      surfaceLight: '#2C5364',
      primary: '#1ed760',
      secondary: '#56ab2f',
      textPrimary: '#E0E0E0',
      textSecondary: '#BDBDBD',
    },
  },
  {
    name: 'Sunset',
    colors: {
      bg: '#232526',
      surface: '#414345',
      surfaceLight: '#55585b',
      primary: '#FF8C00',
      secondary: '#F7971E',
      textPrimary: '#FFFFFF',
      textSecondary: '#DDDDDD',
    },
  },
  {
    name: 'Ocean',
    colors: {
      bg: '#001f3f',
      surface: '#003366',
      surfaceLight: '#004080',
      primary: '#0074D9',
      secondary: '#7FDBFF',
      textPrimary: '#FFFFFF',
      textSecondary: '#AAAAAA',
    },
  },
  {
    name: 'Amethyst',
    colors: {
      bg: '#240b36',
      surface: '#3d1c59',
      surfaceLight: '#532d75',
      primary: '#c31432',
      secondary: '#8e44ad',
      textPrimary: '#f2f2f2',
      textSecondary: '#bdc3c7',
    },
  },
  {
    name: 'Slate',
    colors: {
      bg: '#ffffff',
      surface: '#f1f5f9',
      surfaceLight: '#e2e8f0',
      primary: '#1e293b',
      secondary: '#64748b',
      textPrimary: '#0f172a',
      textSecondary: '#475569',
    },
  },
];

// --- MOCK DATA ---
const createMockUser = (
    id: string, firstName: string, lastName: string, avatarId: number, gender: 'Male' | 'Female' | 'Non-binary' | string,
    country: string, ethnicity: string, age: number, city: string, state: string,
    maritalStatus: User['maritalStatus'], lastSeen: string, isOnline = false,
    followerApprovalMode: 'manual' | 'automatic' = 'automatic'
): User => ({
  id,
  firstName,
  lastName,
  email: `${firstName.toLowerCase()}@example.com`,
  phoneNumber: `555-01${Math.floor(Math.random() * 90) + 10}`,
  worldPhoneNumber: `+1-555-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
  verifiedByPhoneNumber: `555-01${Math.floor(Math.random() * 90) + 10}`,
  avatar: `https://picsum.photos/id/${avatarId}/200/200`,
  followers: Math.floor(Math.random() * 10000),
  mBalance: Math.floor(Math.random() * 50000) + 10000,
  usdBalance: Math.random() * 50,
  totalViews: Math.floor(Math.random() * 100000),
  totalWatchTime: Math.floor(Math.random() * 50000),
  seekingFollowers: { active: false, target: 0, gained: 0, reward: 100 },
  gender,
  age,
  country,
  address: { street: `${Math.floor(Math.random() * 900) + 100} Oak St`, city, state },
  ethnicity,
  school: 'University of Example',
  business: 'Tech Innovations Inc.',
  maritalStatus,
  lastSeen,
  hashtags: ['#tech', '#crypto', '#socialfi'],
  interests: ['Gaming', 'Hiking', 'Cooking'],
  isOnline,
  reports: 0,
  isSuspended: false,
  followerApprovalMode,
  blockedUserIds: [],
});


const mockUsers: User[] = [
  createMockUser('user1', 'Alex', 'Johnson', 1025, 'Male', 'USA', 'Caucasian', 28, 'San Francisco', 'CA', 'Single', 'Online', false, 'automatic'),
  createMockUser('user2', 'Maria', 'Garcia', 102, 'Female', 'Spain', 'Hispanic', 34, 'Barcelona', 'Catalonia', 'Married', 'Online', true, 'automatic'),
  createMockUser('user3', 'Kenji', 'Tanaka', 218, 'Male', 'Japan', 'Asian', 22, 'Tokyo', 'Tokyo', 'Single', '1h ago', false, 'manual'),
  createMockUser('user4', 'Fatima', 'Ahmed', 433, 'Female', 'Egypt', 'Middle Eastern', 29, 'Cairo', 'Cairo', 'In a Relationship', 'Online', true, 'automatic'),
  createMockUser('user5', 'David', 'Smith', 500, 'Male', 'UK', 'Caucasian', 45, 'London', 'England', 'Married', '3h ago', false, 'automatic'),
  createMockUser('user6', 'Chloe', 'Dubois', 603, 'Female', 'France', 'Caucasian', 26, 'Paris', 'Île-de-France', 'Complicated', 'Online', true, 'manual'),
];
mockUsers[1].interests = ['Art', 'History', 'Travel'];
mockUsers[2].hashtags = ['#anime', '#gamedev'];

const mockFollowers = [mockUsers[1], mockUsers[3], mockUsers[4], mockUsers[5]];

// Give Alex an active campaign
mockUsers[0].seekingFollowers = { active: true, target: 50, gained: 12, reward: 100 };

const mockCurrentUser: User = {
    ...createMockUser('currentUser', 'Micah', 'Aruakpor', 1005, 'Non-binary', 'Canada', 'Mixed', 31, 'Toronto', 'ON', 'Single', 'Online', true, 'manual'),
    mBalance: 100000,
    usdBalance: 5.50,
    followers: mockFollowers.length,
    blockedUserIds: [],
};

const mockStatusesUser1: Status[] = [
    { id: 'status1_1', type: StatusType.IMAGE, content: 'https://picsum.photos/id/10/1080/1920', createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), viewedBy: [] },
    { id: 'status1_2', type: StatusType.IMAGE, content: 'https://picsum.photos/id/11/1080/1920', createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000), viewedBy: [] },
];

const mockStatusesUser2: Status[] = [
    { id: 'status2_1', type: StatusType.VIDEO, content: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000), viewedBy: ['currentUser'] },
];

const mockCurrentUserStatuses: Status[] = [
    { id: 'status_currentUser_1', type: StatusType.IMAGE, content: 'https://picsum.photos/id/1011/1080/1920', createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000), viewedBy: ['user1', 'user2'] }
];

mockUsers[0].statuses = mockStatusesUser1;
mockUsers[1].statuses = mockStatusesUser2;
mockCurrentUser.statuses = mockCurrentUserStatuses;

// Give current user a campaign for demo purposes
mockCurrentUser.seekingFollowers = { active: true, target: 100, gained: 25, reward: 120 };

const createMockComments = (): Comment[] => ([
    { id: `c${Math.random()}`, author: mockUsers[1], type: CommentType.TEXT, content: "This is amazing!", likes: 5, replies: [], reports: 0},
    { id: `c${Math.random()}`, author: mockUsers[2], type: CommentType.TEXT, content: "Great content, keep it up.", likes: 12, replies: [
        { id: `c${Math.random()}`, author: mockCurrentUser, type: CommentType.TEXT, content: "I agree!", likes: 2, replies: [], reports: 0}
    ], reports: 0},
    { id: `c${Math.random()}`, author: mockUsers[3], type: CommentType.VIDEO, content: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4", likes: 8, replies: [], reports: 0},
    { id: `c${Math.random()}`, author: mockUsers[4], type: CommentType.VOICE_NOTE, content: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", likes: 3, replies: [], reports: 0},
]);

const initialPosts: Post[] = [
  {
    id: 'post_currentUser_1',
    author: mockCurrentUser,
    type: PostType.TEXT,
    content: 'Just setting up my N account! Excited to see how this platform grows. #newbeginnings',
    timestamp: '1 hour ago',
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    views: 42,
    watchTime: 0,
    fundsGenerated: 0,
    likes: 8,
    shares: 2,
    dms: 1,
    comments: [],
    sharerIds: [],
    reports: 0,
  },
  {
    id: 'post1',
    author: mockUsers[0],
    type: PostType.IMAGE,
    content: 'https://picsum.photos/seed/picsum/800/600',
    caption: 'Beautiful view from my hike today! #nature',
    timestamp: '2 hours ago',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    views: 1500,
    watchTime: 0,
    fundsGenerated: 0,
    likes: 120,
    shares: 15,
    dms: 5,
    comments: createMockComments(),
    sharerIds: [],
    reports: 0,
  },
  {
    id: 'post2',
    author: mockUsers[1],
    type: PostType.VIDEO,
    content: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    caption: 'Check out this awesome animation I found!',
    timestamp: '30 minutes ago',
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
    views: 1250000,
    watchTime: 18000, // 5 hours
    fundsGenerated: 0.32,
    likes: 850,
    shares: 120,
    dms: 30,
    comments: createMockComments(),
    sharerIds: [],
    reports: 0,
  },
  {
    id: 'post3',
    author: mockUsers[2],
    type: PostType.TEXT,
    content: 'Just had a breakthrough on my latest project! The future of decentralized social media is looking bright. Remember that every interaction has value. #web3 #socialfi',
    timestamp: '1 day ago',
    createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000),
    views: 800,
    watchTime: 0,
    fundsGenerated: 0,
    likes: 88,
    shares: 10,
    dms: 2,
    comments: createMockComments(),
    sharerIds: ['user1'], // Shared by Alex for testing purposes
    reports: 0,
  },
];

const initialNegotiations: Negotiation[] = [
    {
        id: 'neg1',
        fromUser: mockUsers[2], // Kenji Tanaka
        toUser: mockCurrentUser, // You
        offerAmount: 150, // Kenji wants to pay M150 to follow 'You'
        status: 'pending',
    }
];

const createMockPost = (id: string, author: User, createdAt: Date): Post => {
    const postTypes = [PostType.TEXT, PostType.IMAGE, PostType.VIDEO];
    const postType = postTypes[Math.floor(Math.random() * postTypes.length)];
    let content = '';
    let caption: string | undefined;

    switch(postType) {
        case PostType.IMAGE:
            content = `https://picsum.photos/seed/${Math.random()}/800/600`;
            caption = 'Another beautiful day! #scenery # dynamicallyloaded';
            break;
        case PostType.VIDEO:
            content = 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4';
            caption = 'Having some fun! #adventure #dynamicallyloaded';
            break;
        case PostType.TEXT:
        default:
            content = `This is a dynamically loaded post! The time is ${createdAt.toLocaleTimeString()}. #dynamic #infiniteScroll #dev`;
            break;
    }

    return {
        id,
        author,
        type: postType,
        content,
        caption,
        timestamp: 'Just now',
        createdAt,
        views: Math.floor(Math.random() * 100),
        watchTime: 0,
        fundsGenerated: 0,
        likes: Math.floor(Math.random() * 50),
        shares: Math.floor(Math.random() * 10),
        dms: Math.floor(Math.random() * 5),
        comments: [],
        sharerIds: [],
        reports: 0,
    };
};
// --- END MOCK DATA ---

const M_POINTS_TO_USD_RATE = 0.50 / 100000; // M100,000 -> $0.50
const USD_TO_M_POINTS_RATE = 100000; // $1.00 -> M100,000
const REPORT_THRESHOLD = 100000;
const SUSPENSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 1 month

const generateWorldPhoneNumber = (existingUsers: User[]): string => {
    let newNumber = '';
    const existingNumbers = new Set(existingUsers.map(u => u.worldPhoneNumber));
    do {
        const areaCode = Math.floor(Math.random() * 800) + 200; // Avoids 0xx, 1xx
        const centralOffice = Math.floor(Math.random() * 900) + 100;
        const lineNumber = Math.floor(Math.random() * 9000) + 1000;
        newNumber = `+1-${areaCode}-${centralOffice}-${lineNumber}`;
    } while (existingNumbers.has(newNumber));
    return newNumber;
};


function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [theme, setTheme] = useState<Theme>(themes[0]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(mockCurrentUser);
  const [users, setUsers] = useState<User[]>([...mockUsers, ...mockFollowers, currentUser]);
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set(['user1', 'user2']));
  const [currentView, setCurrentView] = useState<'feed' | 'search' | 'messenger'>('feed');
  const [isEditAvatarModalOpen, setIsEditAvatarModalOpen] = useState(false);
  
  // State for Live Stream feature
  const [isLiveModalOpen, setIsLiveModalOpen] = useState(false);
  const [activeLiveStreamId, setActiveLiveStreamId] = useState<string | null>(null);
  const [liveEarnedM, setLiveEarnedM] = useState(0);

  // State for Chat feature
  const [chatHistories, setChatHistories] = useState<Record<string, ChatMessage[]>>({
    'user2': [
        { id: 'chat1', senderId: 'user2', receiverId: 'currentUser', type: ChatMessageType.TEXT, content: 'Hey, how is it going?', timestamp: '10:30 AM', cost: 0 },
        { id: 'chat2', senderId: 'currentUser', receiverId: 'user2', type: ChatMessageType.TEXT, content: 'Great! Just working on some new features.', timestamp: '10:31 AM', cost: 45 },
    ]
  });
  const [groupConversations, setGroupConversations] = useState<Record<string, GroupConversation>>({});


  // State for video/audio calls
  const [activeCall, setActiveCall] = useState<ActiveCall | null>(null);
  const [activeGroupCall, setActiveGroupCall] = useState<ActiveGroupCall | null>(null);
  const [isStartGroupCallModalOpen, setIsStartGroupCallModalOpen] = useState(false);


  // State for Negotiation feature
  const [negotiations, setNegotiations] = useState<Negotiation[]>(initialNegotiations);
  const [negotiationModalState, setNegotiationModalState] = useState<{isOpen: boolean; recipient: User | null;}>({ isOpen: false, recipient: null });

  // State for Follower Requests
  const [followRequests, setFollowRequests] = useState<FollowRequest[]>([]);

  // State for Trending Feeds
  const [trendingPosts, setTrendingPosts] = useState<Post[]>([]);

  // State for Infinite Scroll
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMorePosts, setHasMorePosts] = useState(true);

  // State for Phone Call feature
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);

  // State for Notifications
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const notificationSoundRef = useRef<HTMLAudioElement>(null);
  const prevUnreadCountRef = useRef(0);

  // State for Follows List Modal
  const [isFollowsListOpen, setIsFollowsListOpen] = useState(false);
  const [initialFollowsTab, setInitialFollowsTab] = useState<'followers' | 'following'>('followers');

  // State for Status Updates
  const [viewingStatusUserId, setViewingStatusUserId] = useState<string | null>(null);

  // Apply theme colors as CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-bg', theme.colors.bg);
    root.style.setProperty('--brand-surface', theme.colors.surface);
    root.style.setProperty('--brand-surface-light', theme.colors.surfaceLight);
    root.style.setProperty('--brand-primary', theme.colors.primary);
    root.style.setProperty('--brand-secondary', theme.colors.secondary);
    root.style.setProperty('--brand-text-primary', theme.colors.textPrimary);
    root.style.setProperty('--brand-text-secondary', theme.colors.textSecondary);
  }, [theme]);

  const addNotification = useCallback((message: string) => {
    const newNotification: Notification = {
        id: `notif_${Date.now()}_${Math.random()}`,
        message,
        timestamp: new Date(),
        read: false,
    };
    setNotifications(prev => [newNotification, ...prev].slice(0, 50)); // Keep max 50 notifications
  }, []);
  
  // Play sound on new unread notification
  useEffect(() => {
      const unreadCount = notifications.filter(n => !n.read).length;
      if (unreadCount > prevUnreadCountRef.current) {
        notificationSoundRef.current?.play().catch(error => {
          // Autoplay was prevented. Common in browsers. Can be ignored silently.
        });
      }
      prevUnreadCountRef.current = unreadCount;
  }, [notifications]);

  const handleMarkAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const followersWithUpdates = Array.from(followingIds)
      .map(id => users.find(u => u.id === id))
      .filter((user): user is User => !!user)
      .filter(user => 
          posts.some(post => post.author.id === user.id && post.createdAt > twentyFourHoursAgo)
      );

  const onlineFollowers = mockFollowers.filter(f => f.isOnline);

  useEffect(() => {
    // This is just a mock, in a real app this would be managed by a WebSocket or similar
  }, []);

  const handleUpdateAvatar = useCallback((avatarDataUrl: string) => {
    setCurrentUser(prevUser => {
      const updatedUser = { ...prevUser, avatar: avatarDataUrl };

      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.author.id === prevUser.id
            ? { ...post, author: { ...post.author, avatar: avatarDataUrl } }
            : post
        )
      );
      
      return updatedUser;
    });

    setIsEditAvatarModalOpen(false);
  }, []);

  const handleInteraction = useCallback((authorId: string, cost: number, postId: string) => {
    if (authorId !== currentUser.id) {
        if (currentUser.mBalance < cost) {
          alert("Insufficient M Balance. Please deposit more funds.");
          return false;
        }

        const fundsToAdd = cost * M_POINTS_TO_USD_RATE;

        setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - cost }));
        
        setPosts(prevPosts => prevPosts.map(p => 
            p.id === postId ? { ...p, fundsGenerated: p.fundsGenerated + fundsToAdd } : p
        ));

        const post = posts.find(p => p.id === postId);
        if (!post) return false;
        const relevantSharerId = post.sharerIds.find(sharerId => followingIds.has(sharerId) && sharerId !== currentUser.id);
        
        if (relevantSharerId && relevantSharerId !== authorId) {
            const authorUsdCut = fundsToAdd * 0.6;
            const sharerUsdCut = fundsToAdd * 0.4;

            setUsers(prevUsers => prevUsers.map(user => {
                if (user.id === authorId) return { ...user, usdBalance: user.usdBalance + authorUsdCut };
                if (user.id === relevantSharerId) return { ...user, usdBalance: user.usdBalance + sharerUsdCut };
                return user;
            }));
        } else {
            setUsers(prevUsers => prevUsers.map(user => 
                user.id === authorId ? { ...user, usdBalance: user.usdBalance + fundsToAdd } : user
            ));
        }
    }
    return true;
  }, [currentUser.mBalance, currentUser.id, posts, followingIds]);
  
  const handleSendDm = useCallback((authorId: string, postId: string, cost: number) => {
    if (authorId === currentUser.id) {
        setPosts(prevPosts => prevPosts.map(p => 
            p.id === postId ? { ...p, dms: p.dms + 1 } : p
        ));
        return true; // No transaction for self-DM
    }

    if (currentUser.mBalance < cost) {
        alert("Insufficient M Balance. Please deposit more funds.");
        return false;
    }
    
    const fundsToAdd = cost * M_POINTS_TO_USD_RATE;

    setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - cost }));

    setPosts(prevPosts => prevPosts.map(p => 
        p.id === postId ? { ...p, dms: p.dms + 1, fundsGenerated: p.fundsGenerated + fundsToAdd } : p
    ));

    const post = posts.find(p => p.id === postId);
    if (!post) return false;
    const relevantSharerId = post.sharerIds.find(sharerId => followingIds.has(sharerId) && sharerId !== currentUser.id);
    if (relevantSharerId && relevantSharerId !== authorId) {
        const authorUsdCut = fundsToAdd * 0.6;
        const sharerUsdCut = fundsToAdd * 0.4;

        setUsers(prevUsers => prevUsers.map(user => {
            if (user.id === authorId) return { ...user, usdBalance: user.usdBalance + authorUsdCut };
            if (user.id === relevantSharerId) return { ...user, usdBalance: user.usdBalance + sharerUsdCut };
            return user;
        }));
    } else {
        setUsers(prevUsers => prevUsers.map(user => 
            user.id === authorId ? { ...user, usdBalance: user.usdBalance + fundsToAdd } : user
        ));
    }
    
    return true;
  }, [currentUser.mBalance, currentUser.id, posts, followingIds]);

  const handleShare = useCallback((postId: string, authorId: string) => {
      const post = posts.find(p => p.id === postId);
      if (post?.sharerIds.includes(currentUser.id)) {
          alert("You have already shared this post.");
          return;
      }
      const shareCost = 60;
      if(window.confirm(`Share this post for M${shareCost}? You'll earn 40% of all future earnings from your followers' interactions.`)) {
          if (currentUser.mBalance < shareCost) {
              alert("Insufficient M Balance to share.");
              return;
          }

          const fundsToAdd = shareCost * M_POINTS_TO_USD_RATE;

          setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - shareCost }));
          setUsers(prevUsers => prevUsers.map(u => u.id === authorId ? {...u, usdBalance: u.usdBalance + fundsToAdd} : u));
          setPosts(prevPosts => prevPosts.map(p => 
              p.id === postId ? {
                  ...p,
                  sharerIds: [...p.sharerIds, currentUser.id],
                  shares: p.shares + 1,
                  fundsGenerated: p.fundsGenerated + fundsToAdd
              } : p
          ));
      }
  }, [currentUser.id, currentUser.mBalance, posts]);

  const handleVideoWatch = useCallback((authorId: string, watchTime: number, postId: string) => {
    const SECONDS_FOR_HALF_DOLLAR = 27.7 * 3600;
    const fundsToAdd = (watchTime / SECONDS_FOR_HALF_DOLLAR) * 0.50;
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    setPosts(prevPosts => prevPosts.map(p => {
        if (p.id === postId) {
            return {
                ...p,
                watchTime: p.watchTime + watchTime,
                fundsGenerated: p.fundsGenerated + fundsToAdd,
                views: p.views + (watchTime > 0 ? 1 : 0),
            };
        }
        return p;
    }));
    const authorUpdate = (user: User, amount: number) => ({...user, totalWatchTime: user.totalWatchTime + watchTime, usdBalance: user.usdBalance + amount, totalViews: user.totalViews + (watchTime > 0 ? 1 : 0)});
    const sharerUpdate = (user: User, amount: number) => ({ ...user, usdBalance: user.usdBalance + amount });
    if (authorId === currentUser.id) {
        setUsers(prevUsers => prevUsers.map(user => user.id === authorId ? authorUpdate(user, fundsToAdd) : user));
        return;
    }
    const relevantSharerId = post.sharerIds.find(sharerId => followingIds.has(sharerId) && sharerId !== currentUser.id);
    if (relevantSharerId && relevantSharerId !== authorId) {
        const authorCut = fundsToAdd * 0.6;
        const sharerCut = fundsToAdd * 0.4;
        setUsers(prevUsers => prevUsers.map(user => {
            if (user.id === authorId) return authorUpdate(user, authorCut);
            if (user.id === relevantSharerId) return sharerUpdate(user, sharerCut);
            return user;
        }));
    } else {
        setUsers(prevUsers => prevUsers.map(user => user.id === authorId ? authorUpdate(user, fundsToAdd) : user));
    }
  }, [posts, followingIds, currentUser.id]);

  const handleStartCampaign = useCallback((target: number) => {
    const cost = target * 100;
    if (currentUser.mBalance < cost) {
      alert("Insufficient M Balance to start campaign.");
      return false;
    }
    setCurrentUser(prev => ({...prev, mBalance: prev.mBalance - cost, seekingFollowers: {active: true, target: target, gained: 0, reward: 100 }}));
    alert(`Campaign started! M${cost.toLocaleString()} has been deducted.`);
    return true;
  }, [currentUser.mBalance]);

  const handlePaidFollow = useCallback((authorId: string) => {
    if (followingIds.has(authorId)) {
        alert("You are already following this user.");
        return;
    }
    const author = users.find(u => u.id === authorId);
    if (!author || !author.seekingFollowers.active || author.seekingFollowers.gained >= author.seekingFollowers.target) {
        alert("This user is not currently seeking followers for M.");
        return;
    }

    if (author.followerApprovalMode === 'automatic') {
        const fundsToAdd = author.seekingFollowers.reward * M_POINTS_TO_USD_RATE;
        setCurrentUser(prev => ({ ...prev, usdBalance: prev.usdBalance + fundsToAdd }));
        const newGained = author.seekingFollowers.gained + 1;
        const isCampaignOver = newGained >= author.seekingFollowers.target;
        const updatedAuthor = {...author, followers: author.followers + 1, seekingFollowers: {...author.seekingFollowers, gained: newGained, active: !isCampaignOver }};
        setUsers(prevUsers => prevUsers.map(user => user.id === authorId ? updatedAuthor : user));
        setPosts(prevPosts => prevPosts.map(p => p.author.id === authorId ? { ...p, author: updatedAuthor } : p));
        setFollowingIds(prev => new Set(prev).add(authorId));
        alert(`You are now following ${author.firstName} ${author.lastName} and earned M${author.seekingFollowers.reward}, which has been converted to $${fundsToAdd.toFixed(4)} USD!`);
    } else {
        const newRequest: FollowRequest = {
            id: `fr_${Date.now()}`,
            fromUser: currentUser,
            toUser: author,
            status: 'pending',
            fromCampaign: true,
        };
        setFollowRequests(prev => [...prev, newRequest]);
        alert(`A follow request has been sent to ${author.firstName} ${author.lastName}. You will receive M${author.seekingFollowers.reward} if they accept.`);
    }
  }, [users, followingIds, currentUser]);

  const handleSetFollowerApprovalMode = useCallback((mode: 'manual' | 'automatic') => {
    setCurrentUser(prev => ({ ...prev, followerApprovalMode: mode }));
    alert(`Follower approval mode set to ${mode}.`);
  }, []);

  const handleRespondToFollowRequest = useCallback((requestId: string, response: 'accept' | 'reject') => {
    const request = followRequests.find(r => r.id === requestId);
    if (!request) return;

    if (response === 'reject') {
        setFollowRequests(prev => prev.filter(r => r.id !== requestId));
        alert(`You have rejected ${request.fromUser.firstName} ${request.fromUser.lastName}'s follow request.`);
        return;
    }

    // Handle acceptance
    const { fromUser, toUser, fromCampaign } = request;
    addNotification(`${fromUser.firstName} ${fromUser.lastName} is now following you.`);
    // 1. Update follower/following state
    setFollowingIds(prev => new Set(prev).add(toUser.id));
    setCurrentUser(prev => ({ ...prev, followers: prev.followers + 1 }));

    // 2. Handle campaign reward if applicable
    if (fromCampaign) {
        const author = users.find(u => u.id === toUser.id);
        if (author && author.seekingFollowers.active) {
            const reward = author.seekingFollowers.reward;
            const fundsToAdd = reward * M_POINTS_TO_USD_RATE;
            
            setUsers(prevUsers => prevUsers.map(u => {
                if (u.id === fromUser.id) return { ...u, usdBalance: u.usdBalance + fundsToAdd };
                return u;
            }));
            
            const newGained = author.seekingFollowers.gained + 1;
            const isCampaignOver = newGained >= author.seekingFollowers.target;
            const updatedAuthor = {
                ...author,
                followers: author.followers + 1,
                seekingFollowers: {
                    ...author.seekingFollowers,
                    gained: newGained,
                    active: !isCampaignOver
                }
            };
            setUsers(prevUsers => prevUsers.map(u => u.id === author.id ? updatedAuthor : u));
            setPosts(prevPosts => prevPosts.map(p => p.author.id === author.id ? { ...p, author: updatedAuthor } : p));
            alert(`You accepted ${fromUser.firstName} ${fromUser.lastName}'s request. They earned M${reward} (converted to $${fundsToAdd.toFixed(4)} USD) from your campaign.`);
        }
    } else {
        alert(`You are now followed by ${fromUser.firstName} ${fromUser.lastName}.`);
    }

    // 3. Remove the request
    setFollowRequests(prev => prev.filter(r => r.id !== requestId));
  }, [followRequests, users, addNotification]);

  const handleToggleFollow = useCallback((userIdToToggle: string) => {
      setFollowingIds(prev => {
          const newFollowing = new Set(prev);
          if (newFollowing.has(userIdToToggle)) {
              newFollowing.delete(userIdToToggle);
              // Decrease the followed user's follower count
              setUsers(prevUsers => prevUsers.map(u => u.id === userIdToToggle ? { ...u, followers: u.followers - 1 } : u));
          } else {
              newFollowing.add(userIdToToggle);
               // Increase the followed user's follower count
              setUsers(prevUsers => prevUsers.map(u => u.id === userIdToToggle ? { ...u, followers: u.followers + 1 } : u));
          }
          return newFollowing;
      });
  }, []);

  const handleOpenFollowsList = useCallback((initialTab: 'followers' | 'following') => {
    setInitialFollowsTab(initialTab);
    setIsFollowsListOpen(true);
  }, []);


  useEffect(() => {
    setUsers(prevUsers => prevUsers.map(u => u.id === currentUser.id ? currentUser : u));
  }, [currentUser]);

  const handleGoLive = useCallback(() => {
    const newLivePost: Post = {id: `live_${Date.now()}`, author: currentUser, type: PostType.LIVE, content: 'User is currently live!', timestamp: 'Just now', createdAt: new Date(), views: 0, watchTime: 0, fundsGenerated: 0, likes: 0, shares: 0, dms: 0, comments: [], sharerIds: [], reports: 0, donations: [], liveStreamAnalytics: { peakViewers: 0, newFollowers: 0, totalDonations: 0, viewerHistory: []}};
    setPosts(prev => [newLivePost, ...prev]);
    setActiveLiveStreamId(newLivePost.id);
    setLiveEarnedM(0);
    setIsLiveModalOpen(true);
  }, [currentUser]);

  const handleEndLive = useCallback((recordedVideoUrl: string) => {
    setIsLiveModalOpen(false);
    setPosts(prevPosts => prevPosts.map(p => {
        if (p.id === activeLiveStreamId) {
            return { ...p, type: PostType.VIDEO, content: recordedVideoUrl, views: p.watchTime };
        }
        return p;
    }));
    setActiveLiveStreamId(null);
  }, [activeLiveStreamId]);

  useEffect(() => {
    if (!activeLiveStreamId) return;

    const initialViewers = Math.max(1, Math.floor(currentUser.followers * (Math.random() * 0.1 + 0.05)));
    setPosts(prev => prev.map(p => p.id === activeLiveStreamId ? {...p, views: initialViewers} : p));

    const interval = setInterval(() => {
        setPosts(prevPosts => {
            const livePost = prevPosts.find(p => p.id === activeLiveStreamId);
            if (!livePost) return prevPosts;

            const currentViewers = livePost.views || 0;
            const viewerChange = Math.floor(Math.random() * 5) - 2;
            const newViewersCount = Math.max(0, currentViewers + viewerChange);
            
            let directViewers = newViewersCount;
            let streamerEarningsThisSecond = 0;
            const sharerEarningsMap = new Map<string, number>();

            if (livePost.sharerIds) {
                livePost.sharerIds.forEach(sharerId => {
                    if (sharerId === currentUser.id) return;
                    
                    const followersWatching = Math.min(directViewers, Math.floor(newViewersCount * (Math.random() * 0.05)));
                    directViewers -= followersWatching;

                    if (followersWatching > 0) {
                        const earnings = followersWatching;
                        const sharerCut = Math.round(earnings * 0.4);
                        const streamerCut = earnings - sharerCut;
                        
                        streamerEarningsThisSecond += streamerCut;
                        sharerEarningsMap.set(sharerId, (sharerEarningsMap.get(sharerId) || 0) + sharerCut);
                    }
                });
            }
            streamerEarningsThisSecond += directViewers;

            let newFollowersThisTick = 0;
            if (Math.random() < 0.03) {
                newFollowersThisTick = 1;
                setCurrentUser(prev => ({...prev, followers: prev.followers + 1}));
            }

            let donationAmountThisTick = 0;
            let newDonation = null;
            if (Math.random() < 0.05) {
                const possibleDonations = [10, 50, 100, 500, 1000];
                donationAmountThisTick = possibleDonations[Math.floor(Math.random() * possibleDonations.length)];
                newDonation = { from: 'RandomViewer', amount: donationAmountThisTick };
                addNotification(`RandomViewer donated M${donationAmountThisTick} to your live stream!`);
            }

            const streamerTotalMEarnedThisTick = streamerEarningsThisSecond + donationAmountThisTick;
            const streamerUsdEarnedThisTick = streamerTotalMEarnedThisTick * M_POINTS_TO_USD_RATE;
            
            setCurrentUser(prev => ({
                ...prev,
                usdBalance: prev.usdBalance + streamerUsdEarnedThisTick,
            }));
            
            setUsers(prevUsers => {
                if (sharerEarningsMap.size === 0) return prevUsers;
                return prevUsers.map(user => {
                    if (sharerEarningsMap.has(user.id)) {
                        const sharerMEarned = sharerEarningsMap.get(user.id) || 0;
                        const sharerUsdEarned = sharerMEarned * M_POINTS_TO_USD_RATE;
                        return { ...user, usdBalance: user.usdBalance + sharerUsdEarned };
                    }
                    return user;
                });
            });

            setLiveEarnedM(prev => prev + streamerTotalMEarnedThisTick);

            return prevPosts.map(p => {
                if (p.id === activeLiveStreamId) {
                    const currentAnalytics = p.liveStreamAnalytics || { peakViewers: 0, newFollowers: 0, totalDonations: 0, viewerHistory: [] };
                    return { 
                        ...p, 
                        watchTime: p.watchTime + newViewersCount, 
                        views: newViewersCount,
                        donations: newDonation ? [...(p.donations || []), newDonation] : p.donations,
                        liveStreamAnalytics: {
                            peakViewers: Math.max(currentAnalytics.peakViewers, newViewersCount),
                            newFollowers: currentAnalytics.newFollowers + newFollowersThisTick,
                            totalDonations: currentAnalytics.totalDonations + donationAmountThisTick,
                            viewerHistory: [...currentAnalytics.viewerHistory, newViewersCount],
                        }
                    };
                }
                return p;
            });
        });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeLiveStreamId, currentUser.followers, currentUser.id, addNotification]);

  // Simulate earnings from post interactions
  useEffect(() => {
    const interval = setInterval(() => {
      setPosts(currentPosts => {
        const currentUserPosts = currentPosts.filter(p => p.author.id === 'currentUser' && p.type !== PostType.LIVE);
        if (currentUserPosts.length === 0) return currentPosts;

        const randomPost = currentUserPosts[Math.floor(Math.random() * currentUserPosts.length)];
        const cost = 60; // Simulate a "like"
        const fundsToAdd = cost * M_POINTS_TO_USD_RATE;
        
        setCurrentUser(prev => ({
          ...prev,
          usdBalance: prev.usdBalance + fundsToAdd,
        }));
        
        // Don't notify for every single like, but maybe one in ten to reduce spam.
        if (Math.random() < 0.1) {
            addNotification(`Someone liked your post! You earned M${cost}, which has been converted to $${fundsToAdd.toFixed(4)} USD.`);
        }

        return currentPosts.map(p => 
          p.id === randomPost.id ? { ...p, likes: p.likes + 1, fundsGenerated: p.fundsGenerated + fundsToAdd } : p
        );
      });
    }, 7000); 

    return () => clearInterval(interval);
  }, [addNotification]);

  // --- Chat Logic ---
  const handleSendMessage = useCallback((message: ChatMessage) => {
    if (message.cost > 0 && message.type !== ChatMessageType.FUNDS_TRANSFER) {
        if (currentUser.mBalance < message.cost) {
            alert("Insufficient M balance.");
            return;
        }
        setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - message.cost }));
    }
    
    if (message.groupId) {
        // Group Message
        const group = groupConversations[message.groupId];
        if (group) {
            const updatedGroup = { ...group, messages: [...group.messages, message] };
            setGroupConversations(prev => ({ ...prev, [message.groupId!]: updatedGroup }));
        }
    } else {
        // Direct Message
        if(message.type === ChatMessageType.FUNDS_TRANSFER) {
            setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - (message.amount || 0) }));
            setUsers(prevUsers => prevUsers.map(u => 
                u.id === message.receiverId ? { ...u, mBalance: u.mBalance + (message.amount || 0) } : u
            ));
        } else {
            const fundsToAdd = message.cost * M_POINTS_TO_USD_RATE;
            setUsers(prevUsers => prevUsers.map(u => 
                u.id === message.receiverId ? { ...u, usdBalance: u.usdBalance + fundsToAdd } : u
            ));
        }
        setChatHistories(prev => ({
            ...prev,
            [message.receiverId]: [...(prev[message.receiverId] || []), message]
        }));
        if(message.type === ChatMessageType.TEXT) {
            setTimeout(() => {
                const reply: ChatMessage = {
                    id: `msg_${Date.now()}`, senderId: message.receiverId, receiverId: currentUser.id,
                    type: ChatMessageType.TEXT, content: 'Thanks for the message!',
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), cost: 0,
                };
                setChatHistories(prev => ({ ...prev, [message.receiverId]: [...(prev[message.receiverId] || []), reply] }));
            }, 1500);
        }
    }
  }, [currentUser.mBalance, currentUser.id, groupConversations]);


  // --- Call Logic ---
  const handleInitiateCall = (user: User, type: 'video' | 'audio') => {
    const cost = type === 'video' ? 1000 : 500;
    if (currentUser.mBalance < cost) {
        alert(`You need at least M${cost} to start a ${type} call.`);
        return;
    }
    setCurrentUser(prev => ({...prev, mBalance: prev.mBalance - cost}));
    addNotification(`M${cost} deducted for ${type} call with ${user.firstName}.`);
    setActiveCall({ withUser: user, type });
  };
  
  const handleEndCall = (duration: number) => {
    if (activeCall) {
        const message: ChatMessage = {
            id: `call_${Date.now()}`, senderId: currentUser.id, receiverId: activeCall.withUser.id,
            type: activeCall.type === 'video' ? ChatMessageType.VIDEO_CALL_INFO : ChatMessageType.AUDIO_CALL_INFO,
            content: `Call ended. Duration: ${Math.floor(duration / 60)}m ${duration % 60}s`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            cost: 0, callDuration: duration,
        };
        handleSendMessage(message);
        setActiveCall(null);
    }
  };

  const handleStartGroupConversation = (participants: User[], type: 'video' | 'audio' | 'chat') => {
    const cost = (type === 'video' ? 2000 : 1000) * participants.length;
    if (type !== 'chat' && currentUser.mBalance < cost) {
        alert(`Insufficient M Balance for a group ${type} call with ${participants.length} people (cost: M${cost.toLocaleString()}).`);
        return;
    }

    const allParticipants = [currentUser, ...participants];
    const groupId = `group_${Date.now()}`;
    
    if (type === 'chat') {
        const groupName = `Group with ${participants.slice(0, 2).map(p => p.firstName).join(', ')}${participants.length > 2 ? '...' : ''}`;
        const newGroup: GroupConversation = {
            id: groupId,
            participants: allParticipants,
            name: groupName,
            messages: [],
        };
        setGroupConversations(prev => ({ ...prev, [groupId]: newGroup }));
        // TODO: Make this new group active in messenger
    } else { // Video or Audio Call
        setCurrentUser(prev => ({...prev, mBalance: prev.mBalance - cost}));
        addNotification(`M${cost.toLocaleString()} deducted for group ${type} call.`);
        setActiveGroupCall({ id: groupId, participants: allParticipants, type });
        if (!groupConversations[groupId]) {
             const groupName = `Group with ${participants.slice(0, 2).map(p => p.firstName).join(', ')}${participants.length > 2 ? '...' : ''}`;
             const newGroup: GroupConversation = { id: groupId, participants: allParticipants, name: groupName, messages: [] };
             setGroupConversations(prev => ({ ...prev, [groupId]: newGroup }));
        }
    }
    setIsStartGroupCallModalOpen(false);
  };

  const handleEndGroupCall = (duration: number) => {
    if (activeGroupCall) {
        const message: ChatMessage = {
            id: `g_call_${Date.now()}`, senderId: 'system', receiverId: '', groupId: activeGroupCall.id,
            type: ChatMessageType.GROUP_CALL_INFO,
            content: `Group call ended. Duration: ${Math.floor(duration / 60)}m ${duration % 60}s`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            cost: 0, callDuration: duration,
        };
        handleSendMessage(message);
        setActiveGroupCall(null);
    }
  };

  // --- Negotiation Logic ---
  const handleOpenNegotiationModal = (recipient: User) => {
    setNegotiationModalState({ isOpen: true, recipient });
  };

  const handleCloseNegotiationModal = () => {
      setNegotiationModalState({ isOpen: false, recipient: null });
  };
  
  const handleSendNegotiationOffer = (recipient: User, amount: number) => {
      if (currentUser.mBalance < amount) {
          alert("You do not have enough M-points to make this offer.");
          return;
      }
      alert(`Your offer of M${amount} has been sent to ${recipient.firstName} ${recipient.lastName}. They will be notified.`);
      const newNegotiation: Negotiation = {
        id: `neg_${Date.now()}`,
        fromUser: currentUser,
        toUser: recipient,
        offerAmount: amount,
        status: 'pending',
      };
      setNegotiations(prev => [...prev, newNegotiation]);
      handleCloseNegotiationModal();
  };
  
  const handleRespondToNegotiation = (negotiationId: string, response: 'accept' | 'reject') => {
      const negotiation = negotiations.find(n => n.id === negotiationId);
      if (!negotiation) return;
  
      const { fromUser, offerAmount } = negotiation;

      if (response === 'reject') {
          setNegotiations(prev => prev.filter(n => n.id !== negotiationId));
          alert(`You have rejected ${fromUser.firstName} ${fromUser.lastName}'s offer.`);
          return;
      }
  
      // Handle acceptance
      const offeringUser = users.find(u => u.id === fromUser.id);
      
      if (!offeringUser) {
        alert("Error: Offering user not found.");
        return;
      }
      
      if (offeringUser.mBalance < offerAmount) {
        alert(`${offeringUser.firstName} ${offeringUser.lastName} has insufficient M Balance to complete this offer. The offer has been cancelled.`);
        setNegotiations(prev => prev.filter(n => n.id !== negotiationId));
        return;
      }
  
      // 1. Transfer M points and update followers
      const fundsToAdd = offerAmount * M_POINTS_TO_USD_RATE;
      setCurrentUser(prev => ({ 
        ...prev, 
        usdBalance: prev.usdBalance + fundsToAdd, 
        followers: prev.followers + 1,
      }));
      
      setUsers(prevUsers => prevUsers.map(u => {
        if (u.id === fromUser.id) {
            return { ...u, mBalance: u.mBalance - offerAmount };
        }
        return u;
      }));
      
      addNotification(`${fromUser.firstName} ${fromUser.lastName} is now following you! You earned M${offerAmount}, which has been converted to $${fundsToAdd.toFixed(4)} USD.`);
  
      // 2. Remove the negotiation from the list
      setNegotiations(prev => prev.filter(n => n.id !== negotiationId));
  };
  
  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
        setIsAuthenticated(false);
    }
  };

  // --- Report and Suspension Logic ---
    const handleReportPost = useCallback((postId: string) => {
        setPosts(prevPosts => prevPosts.map(p => 
            p.id === postId ? { ...p, reports: p.reports + 1 } : p
        ));
        alert('Post reported. Thank you for your feedback.');
    }, []);

    const handleReportComment = useCallback((postId: string, commentId: string) => {
        const findAndReport = (comments: Comment[]): Comment[] => {
            return comments.map(c => {
                if (c.id === commentId) {
                    return { ...c, reports: c.reports + 1 };
                }
                if (c.replies && c.replies.length > 0) {
                    return { ...c, replies: findAndReport(c.replies) };
                }
                return c;
            });
        };

        setPosts(prevPosts => prevPosts.map(p => 
            p.id === postId ? { ...p, comments: findAndReport(p.comments) } : p
        ));
        alert('Comment reported. Thank you for your feedback.');
    }, []);

    const handleReportUser = useCallback((userId: string) => {
        let userToUpdate: User | undefined;
        
        setUsers(prevUsers => {
            const newUsers = prevUsers.map(u => {
                if (u.id === userId) {
                    const newReports = u.reports + 1;
                    userToUpdate = { ...u, reports: newReports };
                    return userToUpdate;
                }
                return u;
            });

            if (userToUpdate && userToUpdate.reports >= REPORT_THRESHOLD && !userToUpdate.isSuspended) {
                const suspensionEndDate = new Date(Date.now() + SUSPENSION_DURATION_MS).toISOString();
                alert(`${userToUpdate.firstName} ${userToUpdate.lastName}'s account has been suspended for 1 month due to multiple reports.`);
                return newUsers.map(u => u.id === userId ? { ...u, reports: userToUpdate!.reports, isSuspended: true, suspensionEndDate } : u);
            } else {
                alert('User reported. Thank you for your feedback.');
            }

            return newUsers;
        });
    }, []);

    const handleBlockUser = useCallback((userIdToBlock: string) => {
        if (userIdToBlock === currentUser.id) return;
        if (window.confirm(`Are you sure you want to block this user? You will no longer see their posts or comments.`)) {
            setCurrentUser(prev => {
                const newBlockedIds = [...new Set([...(prev.blockedUserIds || []), userIdToBlock])];
                return { ...prev, blockedUserIds: newBlockedIds };
            });
            // Also unfollow them if you were following
            setFollowingIds(prev => {
                const newFollowing = new Set(prev);
                newFollowing.delete(userIdToBlock);
                return newFollowing;
            });
            alert("User has been blocked.");
        }
    }, [currentUser.id]);

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            setUsers(prevUsers => prevUsers.map(user => {
                if (user.isSuspended && user.suspensionEndDate && new Date(user.suspensionEndDate) <= now) {
                    console.log(`Restoring account for ${user.firstName} ${user.lastName}`);
                    return { ...user, isSuspended: false, suspensionEndDate: undefined, reports: 0 };
                }
                return user;
            }));
        }, 60 * 1000);

        return () => clearInterval(interval);
    }, []);

    // --- Trending Logic ---
    useEffect(() => {
        const checkTrending = () => {
            const now = new Date().getTime();
            const oneHourInMs = 60 * 60 * 1000;
            
            const trending = posts.filter(post => 
                post.views >= 1000000 && (now - post.createdAt.getTime()) <= oneHourInMs
            );

            trending.sort((a, b) => b.views - a.views);
            setTrendingPosts(trending);
        };

        checkTrending();
        const interval = setInterval(checkTrending, 30000); 

        return () => clearInterval(interval);
    }, [posts]);
    
    const handleTrendingPostClick = (postId: string) => {
        const postElementWrapper = document.getElementById(`post-${postId}`);
        const postElement = postElementWrapper?.firstElementChild as HTMLElement;

        if (postElement) {
          postElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          postElement.style.transition = 'box-shadow 0.5s ease-in-out, transform 0.3s ease-in-out';
          postElement.style.boxShadow = '0 0 25px rgba(79, 70, 229, 0.8)';
          postElement.style.transform = 'scale(1.01)';

          setTimeout(() => {
              postElement.style.boxShadow = '';
              postElement.style.transform = '';
          }, 2000);
        }
    };

    // --- Content Editing Logic ---
    const handleUpdatePost = useCallback((postId: string, newContentOrCaption: string) => {
        setPosts(prevPosts => prevPosts.map(p => {
            if (p.id === postId) {
                if (p.type === PostType.TEXT) {
                    return { ...p, content: newContentOrCaption };
                } else {
                    return { ...p, caption: newContentOrCaption };
                }
            }
            return p;
        }));
    }, []);

    const handleUpdateComment = useCallback((postId: string, commentId: string, newContent: string) => {
        const updateRecursively = (comments: Comment[]): Comment[] => {
            return comments.map(c => {
                if (c.id === commentId) {
                    return { ...c, content: newContent };
                }
                if (c.replies && c.replies.length > 0) {
                    return { ...c, replies: updateRecursively(c.replies) };
                }
                return c;
            });
        };

        setPosts(prevPosts => prevPosts.map(p => 
            p.id === postId ? { ...p, comments: updateRecursively(p.comments) } : p
        ));
    }, []);

    const loadMorePosts = useCallback(async () => {
      if (isLoadingMore || !hasMorePosts) return;
  
      setIsLoadingMore(true);
  
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));
  
      const newPosts: Post[] = Array.from({ length: 5 }).map((_, i) => {
        const randomUser = mockUsers[Math.floor(Math.random() * mockUsers.length)];
        return createMockPost(`new_post_${posts.length + i}`, randomUser, new Date());
      });
      
      setPosts(prev => [...prev, ...newPosts]);
  
      // The demo limit on posts has been removed for a truly endless scroll.
  
      setIsLoadingMore(false);
    }, [isLoadingMore, hasMorePosts, posts.length]);

  // FIX: Renamed function from handleInitiateCall to handleInitiatePhoneCall to avoid redeclaration.
  const handleInitiatePhoneCall = useCallback((phoneNumber: string) => {
    const callCost = 100;
    if (currentUser.mBalance < callCost) {
      alert("Insufficient M Balance to make a call.");
      return false;
    }

    setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - callCost }));
    alert(`Calling ${phoneNumber}... M${callCost} has been deducted for a 10-minute call.`);
    return true;
  }, [currentUser.mBalance]);

  const handleSendSms = useCallback((phoneNumber: string, message: string, cost: number): boolean => {
    if (currentUser.mBalance < cost) {
      // This check is also done in the modal, but it's good practice to have it here too.
      return false;
    }

    setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - cost }));
    // In a real app, an API call would be made here.
    console.log(`SMS to ${phoneNumber} with message "${message}" sent. Cost: M${cost.toFixed(2)}`);
    return true;
  }, [currentUser.mBalance]);
  
  const handleSendEmail = useCallback((to: string, subject: string, file: { name: string; size: number } | null, cost: number): boolean => {
    if (currentUser.mBalance < cost) {
      return false;
    }
    
    setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - cost }));
    // In a real app, an API call would be made here to handle the email and file upload.
    console.log(`Email to ${to} with subject "${subject}" and file ${file?.name || 'none'} sent. Cost: M${cost.toLocaleString()}`);
    return true;
  }, [currentUser.mBalance]);

  const handleSignUpSuccess = (data: {
    firstName: string;
    lastName: string;
    email: string;
    dob: { day: number; month: string; year: number };
    gender: 'Male' | 'Female' | 'Custom';
    customGender?: string;
  }) => {
    const monthIndex: { [key: string]: number } = {
        'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
        'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
    };
    const birthDate = new Date(data.dob.year, monthIndex[data.dob.month], data.dob.day);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    const newUser: User = createMockUser(
        `user_${Date.now()}`,
        data.firstName,
        data.lastName,
        Math.floor(Math.random() * 1000) + 1, // random avatarId
        data.gender === 'Custom' ? (data.customGender || 'Non-binary') : data.gender,
        'Not set',
        'Not set',
        age,
        'Not set',
        'Not set',
        'Single',
        'Online',
        true,
        'automatic'
    );
    
    const worldPhoneNumber = generateWorldPhoneNumber(users);

    // Overwrite email and set balances to 0 for a new user
    const finalNewUser = {
        ...newUser,
        email: data.email,
        mBalance: 1000, // Starting bonus
        usdBalance: 0,
        followers: 0,
        totalViews: 0,
        totalWatchTime: 0,
        worldPhoneNumber,
        verifiedByPhoneNumber: 'Not Verified',
    };

    setCurrentUser(finalNewUser);
    setUsers(prev => [...prev, finalNewUser]);
    setIsAuthenticated(true);
  };

  const handleConvertUsdToM = useCallback((amountUsd: number) => {
    if (amountUsd <= 0) {
        alert("Please enter a positive amount.");
        return false;
    }
    if (currentUser.usdBalance < amountUsd) {
        alert("Insufficient USD balance.");
        return false;
    }
    const mPointsToAdd = amountUsd * USD_TO_M_POINTS_RATE;
    setCurrentUser(prev => ({
        ...prev,
        usdBalance: prev.usdBalance - amountUsd,
        mBalance: prev.mBalance + mPointsToAdd,
    }));
    alert(`Successfully converted $${amountUsd.toFixed(2)} to M${mPointsToAdd.toLocaleString()}.`);
    return true;
  }, [currentUser.usdBalance]);
  
  const handleViewStatus = useCallback((userId: string) => {
      setViewingStatusUserId(userId);
      // Mark statuses as viewed
      setUsers(prevUsers => prevUsers.map(user => {
          if (user.id === userId && user.statuses) {
              const updatedStatuses = user.statuses.map(status => {
                  if (!status.viewedBy.includes(currentUser.id)) {
                      return { ...status, viewedBy: [...status.viewedBy, currentUser.id] };
                  }
                  return status;
              });
              return { ...user, statuses: updatedStatuses };
          }
          return user;
      }));
  }, [currentUser.id]);

  const handleCloseStatusViewer = useCallback(() => {
    setViewingStatusUserId(null);
  }, []);

  // Filter out content from blocked users before rendering
  const blockedUserIds = currentUser.blockedUserIds || [];
  const visiblePosts = posts.filter(p => !blockedUserIds.includes(p.author.id));
  const visibleFollowersWithUpdates = followersWithUpdates.filter(u => !blockedUserIds.includes(u.id));
  const visibleOnlineFollowers = onlineFollowers.filter(u => !blockedUserIds.includes(u.id));
  const visibleNegotiations = negotiations.filter(n => n.toUser.id === currentUser.id && !blockedUserIds.includes(n.fromUser.id));
  const visibleFollowRequests = followRequests.filter(r => r.toUser.id === currentUser.id && !blockedUserIds.includes(r.fromUser.id));
  const visibleUsersForSearch = users.filter(u => u.id !== currentUser.id && !blockedUserIds.includes(u.id));
  const followingUsers = useMemo(() => 
      Array.from(followingIds)
          .map(id => users.find(u => u.id === id))
          .filter((u): u is User => !!u && !blockedUserIds.includes(u.id)),
      [followingIds, users, blockedUserIds]
  );

  const twentyFourHoursAgoForStatus = useMemo(() => new Date(Date.now() - 24 * 60 * 60 * 1000), []);
  const followingUsersWithStatuses = useMemo(() => 
      Array.from(followingIds)
          .map(id => users.find(u => u.id === id))
          .filter((user): user is User => 
              !!user && 
              !blockedUserIds.includes(user.id) &&
              !!user.statuses && 
              user.statuses.some(s => s.createdAt > twentyFourHoursAgoForStatus)
          ), 
      [followingIds, users, blockedUserIds, twentyFourHoursAgoForStatus]
  );

  if (showIntro) {
    return <Intro onFinish={() => setShowIntro(false)} />;
  }

  if (!isAuthenticated) {
    return <Auth onLoginSuccess={() => setIsAuthenticated(true)} onSignUpSuccess={handleSignUpSuccess} />;
  }

  return (
    <div className="min-h-screen bg-brand-bg animate-fade-in">
      <Header 
        currentUser={currentUser} 
        onWalletClick={() => setIsWalletOpen(true)} 
        onNavigate={setCurrentView}
        onLogout={handleLogout}
        onPhoneClick={() => setIsPhoneModalOpen(true)}
        notifications={notifications}
        onMarkAllAsRead={handleMarkAllAsRead}
      />
      <audio ref={notificationSoundRef} src="https://cdn.pixabay.com/audio/2022/10/13/audio_a753a82b61.mp3" preload="auto" />
      <div className="container mx-auto mt-6 px-4 sm:px-6 lg:px-8">
        {currentView === 'feed' && (
          <div className="flex flex-col lg:flex-row lg:justify-center lg:gap-8">
              {/* Left Sidebar: Trending */}
              <div className="order-1 lg:order-1 hidden lg:block lg:w-80">
                <TrendingFeeds posts={trendingPosts.filter(p => !blockedUserIds.includes(p.author.id))} onPostClick={handleTrendingPostClick} />
              </div>
              
              {/* Center: Feed. The main content area */}
              <div className="order-3 lg:order-2 w-full lg:max-w-2xl">
                <Feed 
                  posts={visiblePosts} 
                  currentUser={currentUser} 
                  followingIds={followingIds} 
                  onInteraction={handleInteraction} 
                  onVideoWatch={handleVideoWatch} 
                  onPaidFollow={handlePaidFollow} 
                  onShare={handleShare} 
                  onSendDm={handleSendDm} 
                  onGoLive={handleGoLive}
                  onNegotiate={handleOpenNegotiationModal}
                  onReportPost={handleReportPost}
                  onReportComment={handleReportComment}
                  onReportUser={handleReportUser}
                  onUpdatePost={handleUpdatePost}
                  onUpdateComment={handleUpdateComment}
                  loadMorePosts={loadMorePosts}
                  isLoadingMore={isLoadingMore}
                  hasMorePosts={hasMorePosts}
                  onBlockUser={handleBlockUser}
                  followingUsersWithStatuses={followingUsersWithStatuses}
                  onViewStatus={handleViewStatus}
                />
              </div>

              {/* Right Sidebar: Profile */}
              <div className="order-2 lg:order-3 lg:w-80 mb-6 lg:mb-0">
                <ProfileSidebar 
                  currentUser={currentUser} 
                  onStartCampaign={handleStartCampaign} 
                  onlineFollowers={visibleOnlineFollowers} 
                  pendingNegotiations={visibleNegotiations}
                  onRespondToNegotiation={handleRespondToNegotiation}
                  onEditAvatarClick={() => setIsEditAvatarModalOpen(true)}
                  onSetFollowerApprovalMode={handleSetFollowerApprovalMode}
                  pendingFollowRequests={visibleFollowRequests}
                  onRespondToFollowRequest={handleRespondToFollowRequest}
                  followingCount={followingIds.size}
                  onOpenFollowsList={handleOpenFollowsList}
                />
              </div>
          </div>
        )}
        {currentView === 'search' && <SearchPage allUsers={visibleUsersForSearch} onReportUser={handleReportUser} onBlockUser={handleBlockUser} onClose={() => setCurrentView('feed')} />}
        {currentView === 'messenger' && (
            <Messenger
                currentUser={currentUser}
                followers={mockFollowers.filter(u => !blockedUserIds.includes(u.id))}
                chatHistories={chatHistories}
                groupConversations={groupConversations}
                onSendMessage={handleSendMessage}
                onInitiateCall={handleInitiateCall}
                onOpenStartGroupCall={() => setIsStartGroupCallModalOpen(true)}
            />
        )}
      </div>
      <WalletModal 
        isOpen={isWalletOpen} 
        onClose={() => setIsWalletOpen(false)}
        currentUser={currentUser}
        onConvertUsdToM={handleConvertUsdToM}
      />
      <LiveStreamModal
        isOpen={isLiveModalOpen}
        onEnd={handleEndLive}
        livePost={posts.find(p => p.id === activeLiveStreamId) || null}
        earnedM={liveEarnedM}
      />
      <NegotiationModal
          isOpen={negotiationModalState.isOpen}
          onClose={handleCloseNegotiationModal}
          recipient={negotiationModalState.recipient}
          currentUser={currentUser}
          onSendOffer={handleSendNegotiationOffer}
      />
      <EditProfilePictureModal
          isOpen={isEditAvatarModalOpen}
          onClose={() => setIsEditAvatarModalOpen(false)}
          onSave={handleUpdateAvatar}
          currentAvatar={currentUser.avatar}
      />
      <PhoneCallModal
        isOpen={isPhoneModalOpen}
        onClose={() => setIsPhoneModalOpen(false)}
        currentUser={currentUser}
        onInitiateCall={handleInitiatePhoneCall}
        onSendSms={handleSendSms}
        onSendEmail={handleSendEmail}
      />
       {activeCall && (
            <VideoCallModal
                isOpen={!!activeCall}
                onClose={handleEndCall}
                partner={activeCall.withUser}
                type={activeCall.type}
            />
        )}
         <StartGroupCallModal
            isOpen={isStartGroupCallModalOpen}
            onClose={() => setIsStartGroupCallModalOpen(false)}
            followers={mockFollowers.filter(u => !blockedUserIds.includes(u.id))}
            onStart={handleStartGroupConversation}
            currentUser={currentUser}
        />
        {activeGroupCall && (
            <GroupVideoCallModal
                isOpen={!!activeGroupCall}
                onClose={handleEndGroupCall}
                call={activeGroupCall}
                currentUser={currentUser}
            />
        )}
      <FollowsListModal
        isOpen={isFollowsListOpen}
        onClose={() => setIsFollowsListOpen(false)}
        followers={mockFollowers.filter(u => !blockedUserIds.includes(u.id))}
        following={followingUsers}
        followingIds={followingIds}
        initialTab={initialFollowsTab}
        onToggleFollow={handleToggleFollow}
     />
      {viewingStatusUserId && (
        <StatusViewerModal
            allUsers={users}
            currentUser={currentUser}
            viewingUserId={viewingStatusUserId}
            followingUsersWithStatuses={followingUsersWithStatuses}
            onClose={handleCloseStatusViewer}
            onNavigate={handleViewStatus}
        />
      )}
      {currentView !== 'messenger' && <ThemeSwitcher themes={themes} currentTheme={theme} setTheme={setTheme} />}
    </div>
  );
}

export default App;