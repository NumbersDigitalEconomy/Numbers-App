
import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { User, Post, PostType, Comment, ChatMessage, ChatMessageType, Negotiation, CommentType, FollowRequest, LiveStreamAnalytics, Theme, Notification, ActiveCall, GroupConversation, ActiveGroupCall, Status, StatusType, ServiceOffering, EmergencyServiceType, EmergencyContact, Product, ProductCategory, Profession } from './types';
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
import AvailableServices from './components/AvailableServices';
import OfferServiceModal from './components/OfferServiceModal';
import ServiceViewerModal from './components/ServiceViewerModal';
import EmploymentModal from './components/SOSModal';
import ShoppingMall from './components/Marketplace';
import AddProductModal from './components/AddProductModal';
import GiftModal from './components/GiftModal';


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
    id: string, firstName: string, lastName: string, avatarId: number, gender: 'Male' | 'Female',
    country: string, ethnicity: string, age: number, city: string, state: string,
    maritalStatus: User['maritalStatus'], lastSeen: string, isOnline = false,
    followerApprovalMode: 'manual' | 'automatic' = 'automatic',
    profession?: Profession,
    emergencyContactInfo?: EmergencyContact,
    coordinates?: { lat: number, lng: number }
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
  profession,
  emergencyContactInfo,
  coordinates,
});


const mockUsers: User[] = [
  createMockUser('user1', 'Alex', 'Johnson', 1025, 'Male', 'USA', 'Caucasian', 28, 'San Francisco', 'CA', 'Single', 'Online', false, 'automatic', Profession.TEACHER),
  createMockUser('user2', 'Maria', 'Garcia', 102, 'Female', 'Spain', 'Hispanic', 34, 'Barcelona', 'Catalonia', 'Married', 'Online', true, 'automatic', Profession.HAIR_DRESSER),
  createMockUser('user3', 'Kenji', 'Tanaka', 218, 'Male', 'Japan', 'Asian', 22, 'Tokyo', 'Tokyo', 'Single', '1h ago', false, 'manual', Profession.AVAILABLE_TO_WORK),
  createMockUser('user4', 'Fatima', 'Ahmed', 433, 'Female', 'Egypt', 'Middle Eastern', 29, 'Cairo', 'Cairo', 'In a Relationship', 'Online', true, 'automatic', Profession.THERAPIST),
  createMockUser('user5', 'David', 'Smith', 500, 'Male', 'UK', 'Caucasian', 45, 'London', 'England', 'Married', '3h ago', false, 'automatic', Profession.MECHANIC),
  createMockUser('user6', 'Chloe', 'Dubois', 603, 'Female', 'France', 'Caucasian', 26, 'Paris', 'Île-de-France', 'Complicated', 'Online', true, 'manual', Profession.DELIVERY_SERVICE),
  // Emergency Service Users (with mock coordinates near San Francisco for demo)
  createMockUser('service1', 'Officer', 'Davis', 782, 'Male', 'USA', 'Caucasian', 38, 'San Francisco', 'CA', 'Married', 'Online', true, 'automatic', 
    Profession.POLICE, { serviceType: EmergencyServiceType.POLICE, stationName: 'SFPD Central Station' }, 
    { lat: 37.794, lng: -122.408 }), // Approx. location
  createMockUser('service2', 'Dr. Emily', 'Chen', 888, 'Female', 'USA', 'Asian', 42, 'San Francisco', 'CA', 'Single', 'Online', true, 'automatic',
    Profession.DOCTOR, { serviceType: EmergencyServiceType.DOCTOR, stationName: 'SF General Hospital' },
    { lat: 37.755, lng: -122.405 }),
  createMockUser('service3', 'Firefighter', 'Mike', 911, 'Male', 'USA', 'Caucasian', 35, 'Oakland', 'CA', 'Married', '2h ago', false, 'automatic',
    Profession.FIREFIGHTER, { serviceType: EmergencyServiceType.FIREFIGHTER, stationName: 'Oakland Fire Dept. Station 1' },
    { lat: 37.804, lng: -122.271 }), // Farther away, won't show up initially
  createMockUser('service4', 'Sarah', 'Jones', 651, 'Female', 'USA', 'African American', 31, 'San Francisco', 'CA', 'Single', 'Online', true, 'automatic',
    Profession.LAWYER, { serviceType: EmergencyServiceType.LAWYER, stationName: 'Jones & Associates Law Firm' },
    { lat: 37.785, lng: -122.401 }),
];
mockUsers[1].interests = ['Art', 'History', 'Travel'];
mockUsers[2].hashtags = ['#anime', '#gamedev'];

const mockFollowers = [mockUsers[1], mockUsers[3], mockUsers[4], mockUsers[5]];

// Give Alex an active campaign
mockUsers[0].seekingFollowers = { active: true, target: 50, gained: 12, reward: 100 };

const mockCurrentUser: User = {
    ...createMockUser('currentUser', 'Micah', 'Aruakpor', 1005, 'Male', 'Nigeria', 'African', 31, 'Toronto', 'ON', 'Single', 'Online', true, 'manual', Profession.AVAILABLE_TO_WORK),
    mBalance: 1000000,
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
    { id: `c${Math.random()}`, author: mockUsers[1], type: CommentType.TEXT, content: "This is amazing!", likes: 5, replies: [], reports: 0, gifts: []},
    { id: `c${Math.random()}`, author: mockUsers[2], type: CommentType.TEXT, content: "Great content, keep it up.", likes: 12, replies: [
        { id: `c${Math.random()}`, author: mockCurrentUser, type: CommentType.TEXT, content: "I agree!", likes: 2, replies: [], reports: 0, gifts: []}
    ], reports: 0, gifts: []},
    { id: `c${Math.random()}`, author: mockUsers[3], type: CommentType.VIDEO, content: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4", likes: 8, replies: [], reports: 0, gifts: []},
    { id: `c${Math.random()}`, author: mockUsers[4], type: CommentType.VOICE_NOTE, content: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", likes: 3, replies: [], reports: 0, gifts: []},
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
    gifts: [],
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
    gifts: [],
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
    gifts: [],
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
    gifts: [],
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

const initialServiceOfferings: ServiceOffering[] = [
    {
        id: 'serv1',
        user: mockUsers[3], // Fatima Ahmed
        title: 'Professional Arabic-English Translation',
        description: 'I am a native Arabic speaker with a degree in English literature. I can provide fast and accurate translations for documents, websites, and marketing materials. 10 years of experience.',
        rate: 150000, // M per document
        viewOffer: 500, // M paid to viewer
    },
    {
        id: 'serv2',
        user: mockUsers[4], // David Smith
        title: 'Financial Consulting for Startups',
        description: 'Ex-investment banker with a passion for helping new businesses succeed. I can help with business plans, financial modeling, and fundraising strategies. Let\'s get your startup funded!',
        rate: 500000, // M per hour consultation
        viewOffer: 1000,
    }
];

const initialProducts: Product[] = [
    { id: 'prod1', seller: mockUsers[0], name: 'High-Performance Gaming Mouse', description: 'Ergonomic gaming mouse with customizable RGB lighting and 16,000 DPI sensor.', priceM: 6500000, category: ProductCategory.ELECTRONICS, mediaUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', stock: 15, likes: 125, shares: 12, dms: 3, comments: [], reports: 0, views: 0, watchTime: 0, fundsGenerated: 0 },
    { id: 'prod2', seller: mockUsers[1], name: 'Hand-Painted Silk Scarf', description: 'A beautiful, one-of-a-kind silk scarf painted with floral designs. Made in Barcelona.', priceM: 8000000, category: ProductCategory.FASHION, mediaUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', stock: 5, likes: 210, shares: 30, dms: 8, comments: createMockComments(), reports: 1, views: 0, watchTime: 0, fundsGenerated: 0 },
    { id: 'prod3', seller: mockUsers[2], name: 'Vintage Manga Collection Vol. 1-10', description: 'Rare first edition print of the popular manga series. In excellent condition.', priceM: 12000000, category: ProductCategory.BOOKS, mediaUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', stock: 1, likes: 45, shares: 5, dms: 1, comments: [], reports: 0, views: 0, watchTime: 0, fundsGenerated: 0 },
    { id: 'prod4', seller: mockCurrentUser, name: 'Minimalist Desk Lamp', description: 'Sleek and modern LED desk lamp with adjustable brightness. Perfect for any workspace.', priceM: 4500000, category: ProductCategory.HOME_GOODS, mediaUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', stock: 20, likes: 88, shares: 10, dms: 2, comments: [], reports: 0, views: 0, watchTime: 0, fundsGenerated: 0 },
    { id: 'prod5', seller: mockCurrentUser, name: 'Professional Drone Quadcopter', description: '4K camera drone with 30-minute flight time and intelligent flight modes.', priceM: 99000000, category: ProductCategory.ELECTRONICS, mediaUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', stock: 8, likes: 302, shares: 41, dms: 15, comments: [], reports: 0, views: 0, watchTime: 0, fundsGenerated: 0 },
];

mockCurrentUser.products = initialProducts.filter(p => p.seller.id === mockCurrentUser.id);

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
        gifts: [],
    };
};
// --- END MOCK DATA ---

const BASE_M_POINTS_TO_USD_RATE = 0.50 / 100000; // M100,000 -> $0.50
const PREMIUM_M_POINTS_TO_USD_RATE = 0.60 / 100000; // M100,000 -> $0.60
const PREMIUM_CONVERSION_THRESHOLD = 200000;
const SHOPPING_MALL_M_POINTS_TO_USD_RATE = 1.00 / 100000; // M100,000 -> $1.00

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

const getInitialTheme = (): Theme => {
  try {
    const savedThemeName = localStorage.getItem('n-app-theme');
    if (savedThemeName) {
      const savedTheme = themes.find(t => t.name === savedThemeName);
      if (savedTheme) {
        return savedTheme;
      }
    }
  } catch (error) {
    console.error("Error reading theme from localStorage", error instanceof Error ? error.message : error);
  }
  return themes[0];
};


function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const setTheme = (newTheme: Theme) => {
    try {
        localStorage.setItem('n-app-theme', newTheme.name);
    } catch (error) {
        console.error("Error saving theme to localStorage", error instanceof Error ? error.message : error);
    }
    setThemeState(newTheme);
  };

  const [currentUser, setCurrentUser] = useState<User>(mockCurrentUser);
  const [users, setUsers] = useState<User[]>([...mockUsers, ...mockFollowers, currentUser]);
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set(['user1', 'user2']));
  const [currentView, setCurrentView] = useState<'feed' | 'search' | 'messenger' | 'shoppingmall'>('feed');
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
  
  // State for Employment feature
  const [isEmploymentModalOpen, setIsEmploymentModalOpen] = useState(false);

  // State for Notifications
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const notificationSoundRef = useRef<HTMLAudioElement>(null);
  const prevUnreadCountRef = useRef(0);

  // State for Follows List Modal
  const [isFollowsListOpen, setIsFollowsListOpen] = useState(false);
  const [initialFollowsTab, setInitialFollowsTab] = useState<'followers' | 'following'>('followers');

  // State for Status Updates
  const [viewingStatusUserId, setViewingStatusUserId] = useState<string | null>(null);

  // State for Services/Jobs
  const [serviceOfferings, setServiceOfferings] = useState<ServiceOffering[]>(initialServiceOfferings);
  const [isOfferServiceModalOpen, setIsOfferServiceModalOpen] = useState(false);
  const [viewingService, setViewingService] = useState<ServiceOffering | null>(null);

  // State for Shopping Mall
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);

  // State for Gifting
  const [giftModalState, setGiftModalState] = useState<{
    isOpen: boolean;
    target: {
        type: 'post' | 'comment' | 'live';
        postId: string;
        commentId?: string;
        recipientName: string;
    } | null
  }>({ isOpen: false, target: null });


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

  const getUsdConversionRate = (amountM: number, isGift: boolean = false): number => {
    if (isGift || amountM < PREMIUM_CONVERSION_THRESHOLD) {
        return BASE_M_POINTS_TO_USD_RATE;
    }
    return PREMIUM_M_POINTS_TO_USD_RATE;
  };

  useEffect(() => {
    // This is just a mock, in a real app this would be managed by a WebSocket or similar
  }, []);

  const handleUpdateAvatar = useCallback((avatarDataUrl: string) => {
    // Use the updater form for setCurrentUser to get the most up-to-date user ID
    setCurrentUser(prevUser => {
      const userIdToUpdate = prevUser.id;

      const updateUserAvatarInObject = (user: User): User => {
        if (user.id === userIdToUpdate) {
          return { ...user, avatar: avatarDataUrl };
        }
        return user;
      };

      const updateCommentsRecursively = (comments: Comment[]): Comment[] => {
        return comments.map(comment => ({
          ...comment,
          author: updateUserAvatarInObject(comment.author),
          replies: updateCommentsRecursively(comment.replies || []),
        }));
      };

      // Update posts (author and comments)
      setPosts(prevPosts =>
        prevPosts.map(post => ({
          ...post,
          author: updateUserAvatarInObject(post.author),
          comments: updateCommentsRecursively(post.comments),
        }))
      );

      // Update negotiations
      setNegotiations(prevNegs =>
        prevNegs.map(neg => ({
          ...neg,
          fromUser: updateUserAvatarInObject(neg.fromUser),
          toUser: updateUserAvatarInObject(neg.toUser),
        }))
      );

      // Update follow requests
      setFollowRequests(prevReqs =>
        prevReqs.map(req => ({
          ...req,
          fromUser: updateUserAvatarInObject(req.fromUser),
          toUser: updateUserAvatarInObject(req.toUser),
        }))
      );
      
      // Update group conversations
      setGroupConversations(prevGroups => {
        const newGroups = { ...prevGroups };
        for (const groupId in newGroups) {
          newGroups[groupId] = {
            ...newGroups[groupId],
            participants: newGroups[groupId].participants.map(updateUserAvatarInObject),
          };
        }
        return newGroups;
      });

      // Finally, return the new currentUser state
      return { ...prevUser, avatar: avatarDataUrl };
    });

    setIsEditAvatarModalOpen(false);
  }, []);

  const handleInteraction = useCallback((authorId: string, cost: number, postId: string) => {
    if (authorId !== currentUser.id) {
        if (currentUser.mBalance < cost) {
          alert("Insufficient M Balance. Please deposit more funds.");
          return false;
        }

        const fundsToAdd = cost * getUsdConversionRate(cost);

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
        return true;
    }
    return false;
  }, [currentUser, posts, followingIds, getUsdConversionRate]);

  // Placeholder handlers to prevent errors
  const handleVideoWatch = (authorId: string, watchTime: number, postId: string) => { /* Logic for video watch payment */ };
  const handlePaidFollow = (authorId: string) => { /* Logic for paid follow */ };
  const handleShare = (postId: string, authorId: string) => { /* Logic for sharing */ };
  const handleSendDm = (authorId: string, postId: string, cost: number) => { return true; };
  const handleNegotiate = (user: User) => setNegotiationModalState({ isOpen: true, recipient: user });
  
  if (!isAuthenticated) {
    return <Auth onLoginSuccess={() => setIsAuthenticated(true)} onSignUpSuccess={() => setIsAuthenticated(true)} />;
  }

  if (showIntro) {
    return <Intro onFinish={() => setShowIntro(false)} />;
  }

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text-primary font-sans transition-colors duration-500">
      <Header 
        currentUser={currentUser} 
        onWalletClick={() => setIsWalletOpen(true)}
        onNavigate={setCurrentView}
        onLogout={() => setIsAuthenticated(false)}
        onPhoneClick={() => setIsPhoneModalOpen(true)}
        onEmploymentClick={() => setIsEmploymentModalOpen(true)}
        notifications={notifications}
        onMarkAllAsRead={handleMarkAllAsRead}
      />
      
      <div className="container mx-auto pt-6 px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-6">
        {currentView !== 'messenger' && (
            <div className="hidden lg:block">
                <ProfileSidebar 
                    currentUser={currentUser} 
                    onStartCampaign={(target) => {
                        const cost = target * 100;
                        setCurrentUser(prev => ({
                            ...prev,
                            mBalance: prev.mBalance - cost,
                            seekingFollowers: { active: true, target, gained: 0, reward: 100 }
                        }));
                        return true;
                    }}
                    onlineFollowers={onlineFollowers}
                    pendingNegotiations={negotiations.filter(n => n.toUser.id === currentUser.id && n.status === 'pending')}
                    onRespondToNegotiation={(id, response) => {
                         setNegotiations(prev => prev.filter(n => n.id !== id));
                         if (response === 'accept') {
                             const neg = negotiations.find(n => n.id === id);
                             if (neg) {
                                 setCurrentUser(u => ({ ...u, mBalance: u.mBalance + neg.offerAmount, followers: u.followers + 1 }));
                                 addNotification(`You accepted a follow request for M${neg.offerAmount}`);
                             }
                         }
                    }}
                    onEditAvatarClick={() => setIsEditAvatarModalOpen(true)}
                    onSetFollowerApprovalMode={(mode) => setCurrentUser(prev => ({ ...prev, followerApprovalMode: mode }))}
                    pendingFollowRequests={followRequests.filter(r => r.toUser.id === currentUser.id)}
                    onRespondToFollowRequest={(id, response) => {
                        setFollowRequests(prev => prev.filter(r => r.id !== id));
                         if (response === 'accept') {
                             setCurrentUser(u => ({ ...u, followers: u.followers + 1 }));
                         }
                    }}
                    followingCount={followingIds.size}
                    onOpenFollowsList={(tab) => {
                        setInitialFollowsTab(tab);
                        setIsFollowsListOpen(true);
                    }}
                />
            </div>
        )}

        {currentView === 'feed' && (
            <>
                <Feed
                    posts={posts}
                    currentUser={currentUser}
                    followingIds={followingIds}
                    onInteraction={handleInteraction}
                    onVideoWatch={handleVideoWatch}
                    onPaidFollow={handlePaidFollow}
                    onShare={handleShare}
                    onSendDm={handleSendDm}
                    onGoLive={(isConcert) => setIsLiveModalOpen(true)}
                    onNegotiate={handleNegotiate}
                    onReportPost={(id) => alert(`Reported post ${id}`)}
                    onReportComment={(pid, cid) => alert(`Reported comment ${cid}`)}
                    onReportUser={(uid) => alert(`Reported user ${uid}`)}
                    onUpdatePost={(pid, content) => setPosts(prev => prev.map(p => p.id === pid ? { ...p, [p.type === PostType.TEXT ? 'content' : 'caption']: content } : p))}
                    onUpdateComment={(pid, cid, content) => { /* ... */ }}
                    loadMorePosts={() => { /* ... */ }}
                    isLoadingMore={isLoadingMore}
                    hasMorePosts={hasMorePosts}
                    onBlockUser={(uid) => {
                        setCurrentUser(prev => ({ ...prev, blockedUserIds: [...(prev.blockedUserIds || []), uid] }));
                        alert("User blocked");
                    }}
                    followingUsersWithStatuses={followersWithUpdates}
                    onViewStatus={(uid) => setViewingStatusUserId(uid)}
                    onOpenGiftModal={(target) => setGiftModalState({ isOpen: true, target })}
                />
                 <div className="hidden lg:block">
                    <TrendingFeeds posts={trendingPosts} onPostClick={(id) => {
                         const post = document.getElementById(`post-${id}`);
                         if (post) post.scrollIntoView({ behavior: 'smooth' });
                    }} />
                </div>
            </>
        )}

        {currentView === 'search' && (
            <div className="w-full">
                <SearchPage 
                    allUsers={users} 
                    onReportUser={(uid) => alert(`Reported user ${uid}`)}
                    onBlockUser={(uid) => {
                        setCurrentUser(prev => ({ ...prev, blockedUserIds: [...(prev.blockedUserIds || []), uid] }));
                        alert("User blocked");
                    }}
                    onClose={() => setCurrentView('feed')}
                />
            </div>
        )}
        
        {currentView === 'messenger' && (
             <div className="w-full">
                <Messenger 
                    currentUser={currentUser}
                    followers={mockFollowers}
                    chatHistories={chatHistories}
                    groupConversations={groupConversations}
                    onSendMessage={(msg) => {
                         if (msg.receiverId) {
                             setChatHistories(prev => ({
                                 ...prev,
                                 [msg.receiverId]: [...(prev[msg.receiverId] || []), msg]
                             }));
                         }
                    }}
                    onInitiateCall={(user, type) => setActiveCall({ withUser: user, type })}
                    onOpenStartGroupCall={() => setIsStartGroupCallModalOpen(true)}
                />
            </div>
        )}

        {currentView === 'shoppingmall' && (
            <div className="w-full">
                <ShoppingMall 
                    products={products}
                    currentUser={currentUser}
                    onBuyProduct={(p) => {
                         if (currentUser.mBalance >= p.priceM) {
                             setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - p.priceM }));
                             alert(`You bought ${p.name}!`);
                         }
                    }}
                    onAddProductClick={() => setIsAddProductModalOpen(true)}
                    onLikeProduct={(id) => alert(`Liked product ${id}`)}
                    onShareProduct={(id) => alert(`Shared product ${id}`)}
                    onSendProductDm={(rid, pid, msg, cost) => true}
                    onReportProduct={(id) => alert(`Reported product ${id}`)}
                    onReportSeller={(id) => alert(`Reported seller ${id}`)}
                    onAddComment={(pid, text) => alert(`Comment added to ${pid}: ${text}`)}
                    onProductVideoWatch={() => {}}
                    onCommentInteraction={() => {}}
                />
            </div>
        )}
      </div>

      {/* Modals */}
      <WalletModal 
        isOpen={isWalletOpen} 
        onClose={() => setIsWalletOpen(false)} 
        currentUser={currentUser} 
        onConvertUsdToM={(amount) => {
            setCurrentUser(prev => ({ 
                ...prev, 
                usdBalance: prev.usdBalance - amount,
                mBalance: prev.mBalance + (amount * USD_TO_M_POINTS_RATE)
            }));
            return true;
        }}
      />
      <EditProfilePictureModal 
        isOpen={isEditAvatarModalOpen} 
        onClose={() => setIsEditAvatarModalOpen(false)} 
        onSave={handleUpdateAvatar} 
        currentAvatar={currentUser.avatar} 
      />
      <ThemeSwitcher themes={themes} currentTheme={theme} setTheme={setTheme} />
      
      <LiveStreamModal
        isOpen={isLiveModalOpen}
        onEnd={(url) => {
             setIsLiveModalOpen(false);
             if (url) {
                 // Handle recorded video
             }
        }}
        livePost={posts.find(p => p.type === PostType.LIVE) || null}
        earnedM={liveEarnedM}
        currentUser={currentUser}
        onSendComment={(pid, text) => { /* ... */ }}
        onOpenGiftModal={(target) => setGiftModalState({ isOpen: true, target })}
        viewers={[]}
        onSetFeaturedSinger={() => {}}
      />
      
      <NegotiationModal
        isOpen={negotiationModalState.isOpen}
        onClose={() => setNegotiationModalState({ isOpen: false, recipient: null })}
        recipient={negotiationModalState.recipient}
        currentUser={currentUser}
        onSendOffer={(recipient, amount) => {
            setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - amount }));
            setNegotiationModalState({ isOpen: false, recipient: null });
            alert(`Offer of M${amount} sent to ${recipient.firstName}!`);
        }}
      />
      
      <PhoneCallModal
        isOpen={isPhoneModalOpen}
        onClose={() => setIsPhoneModalOpen(false)}
        currentUser={currentUser}
        onInitiateCall={(number) => true}
        onSendSms={(number, message, cost) => {
             if (currentUser.mBalance >= cost) {
                 setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - cost }));
                 return true;
             }
             return false;
        }}
        onSendEmail={(to, subject, file, cost) => {
            if (currentUser.mBalance >= cost) {
                 setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - cost }));
                 return true;
             }
             return false;
        }}
      />
      
      {activeCall && (
        <VideoCallModal
            isOpen={!!activeCall}
            onClose={() => setActiveCall(null)}
            partner={activeCall.withUser}
            type={activeCall.type}
        />
      )}
      
      <StartGroupCallModal
        isOpen={isStartGroupCallModalOpen}
        onClose={() => setIsStartGroupCallModalOpen(false)}
        followers={mockFollowers}
        currentUser={currentUser}
        onStart={(participants, type) => {
             setIsStartGroupCallModalOpen(false);
             if (type === 'chat') {
                 // Create group chat
             } else {
                 setActiveGroupCall({
                     id: `group_call_${Date.now()}`,
                     participants: [currentUser, ...participants],
                     type: type as 'video' | 'audio'
                 });
             }
        }}
      />
      
      {activeGroupCall && (
          <GroupVideoCallModal
            isOpen={!!activeGroupCall}
            onClose={() => setActiveGroupCall(null)}
            call={activeGroupCall}
            currentUser={currentUser}
          />
      )}
      
      <FollowsListModal
        isOpen={isFollowsListOpen}
        onClose={() => setIsFollowsListOpen(false)}
        followers={mockFollowers}
        following={Array.from(followingIds).map(id => users.find(u => u.id === id)).filter((u): u is User => !!u)}
        followingIds={followingIds}
        initialTab={initialFollowsTab}
        onToggleFollow={(uid) => {
             if (followingIds.has(uid)) {
                 setFollowingIds(prev => {
                     const next = new Set(prev);
                     next.delete(uid);
                     return next;
                 });
             } else {
                 setFollowingIds(prev => new Set(prev).add(uid));
             }
        }}
      />
      
      <StatusViewerModal
        allUsers={users}
        currentUser={currentUser}
        viewingUserId={viewingStatusUserId || ''}
        followingUsersWithStatuses={followersWithUpdates}
        onClose={() => setViewingStatusUserId(null)}
        onNavigate={(uid) => setViewingStatusUserId(uid)}
      />
      
      <OfferServiceModal
        isOpen={isOfferServiceModalOpen}
        onClose={() => setIsOfferServiceModalOpen(false)}
        currentUser={currentUser}
        onCreate={(details) => {
             const newService: ServiceOffering = {
                 id: `serv_${Date.now()}`,
                 user: currentUser,
                 ...details
             };
             setServiceOfferings(prev => [newService, ...prev]);
             setIsOfferServiceModalOpen(false);
             alert("Service offer posted!");
        }}
      />
      
      <ServiceViewerModal
        isOpen={!!viewingService}
        onClose={() => setViewingService(null)}
        service={viewingService}
      />

      <EmploymentModal
        isOpen={isEmploymentModalOpen}
        onClose={() => setIsEmploymentModalOpen(false)}
        currentUser={currentUser}
        allUsers={users}
        onInitiateCall={(number) => {
             setIsPhoneModalOpen(true); // In real app, would pre-fill number
             return true; 
        }}
        onOfferService={() => {
             setIsEmploymentModalOpen(false);
             setIsOfferServiceModalOpen(true);
        }}
      />
      
      <AvailableServices services={serviceOfferings} onViewService={setViewingService} />
      
      <AddProductModal
        isOpen={isAddProductModalOpen}
        onClose={() => setIsAddProductModalOpen(false)}
        onAddProduct={(productData) => {
             const newProduct: Product = {
                 id: `prod_${Date.now()}`,
                 seller: currentUser,
                 likes: 0,
                 shares: 0,
                 dms: 0,
                 comments: [],
                 reports: 0,
                 views: 0,
                 watchTime: 0,
                 fundsGenerated: 0,
                 ...productData
             };
             setProducts(prev => [newProduct, ...prev]);
             setIsAddProductModalOpen(false);
             alert("Product listed successfully!");
        }}
      />
      
      <GiftModal
        isOpen={giftModalState.isOpen}
        onClose={() => setGiftModalState({ isOpen: false, target: null })}
        recipientName={giftModalState.target?.recipientName || ''}
        currentUser={currentUser}
        onSend={(amount) => {
             setCurrentUser(prev => ({ ...prev, mBalance: prev.mBalance - amount }));
             setGiftModalState({ isOpen: false, target: null });
             alert(`Gift of M${amount} sent!`);
        }}
      />

    </div>
  );
}

export { App };
