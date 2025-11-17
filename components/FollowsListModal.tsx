import React, { useState, useMemo, useEffect } from 'react';
import { User } from '../types';
import { CloseIcon, SearchIcon } from './icons';

interface FollowsListModalProps {
  isOpen: boolean;
  onClose: () => void;
  followers: User[];
  following: User[];
  followingIds: Set<string>;
  initialTab: 'followers' | 'following';
  onToggleFollow: (userId: string) => void;
}

const UserListItem: React.FC<{ user: User; isFollowing: boolean; onToggleFollow: (userId: string) => void; isFollower: boolean; }> = ({ user, isFollowing, onToggleFollow, isFollower }) => {
  return (
    <div className="flex items-center p-3 hover:bg-brand-surface-light rounded-md">
      <img src={user.avatar} alt={user.firstName} className="w-12 h-12 rounded-full object-cover mr-4" />
      <div className="flex-1 overflow-hidden">
        <p className="font-semibold truncate">{user.firstName} {user.lastName}</p>
        <p className="text-sm text-brand-text-secondary">@{user.firstName.toLowerCase()}</p>
      </div>
      <button
        onClick={() => onToggleFollow(user.id)}
        className={`px-4 py-1.5 text-sm font-bold rounded-full transition-colors w-28 text-center ${
          isFollowing
            ? 'bg-brand-surface-light text-brand-text-primary hover:bg-red-500/20 hover:text-red-400 border border-brand-text-secondary'
            : 'bg-brand-primary text-white hover:bg-indigo-700'
        }`}
      >
        {isFollowing ? 'Following' : (isFollower ? 'Follow Back' : 'Follow')}
      </button>
    </div>
  );
};


const FollowsListModal: React.FC<FollowsListModalProps> = ({
  isOpen,
  onClose,
  followers,
  following,
  followingIds,
  initialTab,
  onToggleFollow,
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [searchTerm, setSearchTerm] = useState('');

  // Reset tab to initialTab when modal is opened
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setSearchTerm('');
    }
  }, [isOpen, initialTab]);


  const listData = useMemo(() => {
    const data = activeTab === 'followers' ? followers : following;
    if (!searchTerm) return data;
    return data.filter(user =>
      `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [activeTab, followers, following, searchTerm]);

  if (!isOpen) return null;
  
  const tabButtonBaseStyles = "flex-1 py-3 text-center font-semibold border-b-2 transition-colors";
  const activeTabStyles = "border-brand-primary text-brand-text-primary";
  const inactiveTabStyles = "border-transparent text-brand-text-secondary hover:border-brand-surface-light hover:text-brand-text-primary";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 animate-fade-in">
      <div className="bg-brand-surface rounded-lg shadow-2xl w-full max-w-md relative flex flex-col h-[70vh]">
        <div className="p-4 border-b border-brand-surface-light flex justify-between items-center">
          <h2 className="text-xl font-bold">Connections</h2>
          <button onClick={onClose} className="text-brand-text-secondary hover:text-white"><CloseIcon className="w-6 h-6" /></button>
        </div>
        <div className="flex">
            <button onClick={() => setActiveTab('followers')} className={`${tabButtonBaseStyles} ${activeTab === 'followers' ? activeTabStyles : inactiveTabStyles}`}>
                Followers ({followers.length})
            </button>
            <button onClick={() => setActiveTab('following')} className={`${tabButtonBaseStyles} ${activeTab === 'following' ? activeTabStyles : inactiveTabStyles}`}>
                Following ({following.length})
            </button>
        </div>

        <div className="p-4">
             <div className="relative">
                <input
                    type="text"
                    placeholder={`Search in ${activeTab}...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-brand-surface-light p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-primary pl-10 text-sm"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon className="h-5 w-5 text-gray-400" />
                </div>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4">
          {listData.length > 0 ? (
            listData.map(user => (
              <UserListItem
                key={user.id}
                user={user}
                isFollowing={followingIds.has(user.id)}
                onToggleFollow={onToggleFollow}
                isFollower={followers.some(f => f.id === user.id)}
              />
            ))
          ) : (
            <div className="text-center py-10 text-brand-text-secondary">
                <p>No users to display.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FollowsListModal;
