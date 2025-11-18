
import React from 'react';
import { User, Negotiation, FollowRequest } from '../types';
import FollowerCampaign from './FollowerCampaign';
import { CameraIcon } from './icons';
// import AboutApp from './AboutApp'; // Removed import

interface ProfileSidebarProps {
  currentUser: User;
  onStartCampaign: (target: number) => boolean;
  onlineFollowers: User[];
  pendingNegotiations: Negotiation[];
  onRespondToNegotiation: (negotiationId: string, response: 'accept' | 'reject') => void;
  onEditAvatarClick: () => void;
  onSetFollowerApprovalMode: (mode: 'manual' | 'automatic') => void;
  pendingFollowRequests: FollowRequest[];
  onRespondToFollowRequest: (requestId: string, response: 'accept' | 'reject') => void;
  followingCount: number;
  onOpenFollowsList: (initialTab: 'followers' | 'following') => void;
}

const ProfileSidebar: React.FC<ProfileSidebarProps> = ({ 
    currentUser, 
    onStartCampaign, 
    onlineFollowers, 
    pendingNegotiations, 
    onRespondToNegotiation, 
    onEditAvatarClick,
    onSetFollowerApprovalMode,
    pendingFollowRequests,
    onRespondToFollowRequest,
    followingCount,
    onOpenFollowsList
}) => {
    
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  return (
    <aside className="w-80 p-6 bg-brand-surface rounded-lg sticky top-24">
      <div className="flex flex-col items-center text-center">
        <div 
            className="relative group cursor-pointer mb-4"
            onClick={onEditAvatarClick}
            role="button"
            aria-label="Change profile picture"
        >
            <img src={currentUser.avatar} alt={`${currentUser.firstName} ${currentUser.lastName}`} className="w-24 h-24 rounded-full border-4 border-brand-secondary object-cover" />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 rounded-full flex justify-center items-center transition-opacity duration-300">
                <CameraIcon className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
        </div>
        <h2 className="text-2xl font-bold">{currentUser.firstName} {currentUser.lastName}</h2>
        <p className="text-sm text-brand-text-secondary mt-1">{currentUser.worldPhoneNumber}</p>
        <div className="flex space-x-4 mt-2">
            <button onClick={() => onOpenFollowsList('followers')} className="text-center hover:bg-brand-surface-light p-2 rounded-md transition-colors">
                <p className="font-bold">{currentUser.followers.toLocaleString()}</p>
                <p className="text-sm text-brand-text-secondary">Followers</p>
            </button>
            <button onClick={() => onOpenFollowsList('following')} className="text-center hover:bg-brand-surface-light p-2 rounded-md transition-colors">
                <p className="font-bold">{followingCount.toLocaleString()}</p>
                <p className="text-sm text-brand-text-secondary">Following</p>
            </button>
        </div>
      </div>
      <div className="mt-6 space-y-2">
        <h3 className="text-xl font-semibold border-b border-brand-surface-light pb-2">About</h3>
        <div className="flex justify-between items-center text-sm pt-2">
          <span className="text-brand-text-secondary">Gender:</span>
          <span className="font-semibold">{currentUser.gender}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-brand-text-secondary">Country:</span>
          <span className="font-semibold">{currentUser.country}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-brand-text-secondary">Ethnicity:</span>
          <span className="font-semibold">{currentUser.ethnicity}</span>
        </div>
      </div>
      <div className="mt-8 space-y-4">
        <h3 className="text-xl font-semibold border-b border-brand-surface-light pb-2">Profile Stats</h3>
        <div className="flex justify-between items-center">
          <span className="text-brand-text-secondary">Total Views:</span>
          <span className="font-bold text-lg">{currentUser.totalViews.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-brand-text-secondary">Total Watch Time:</span>
          <span className="font-bold text-lg">{formatTime(currentUser.totalWatchTime)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-brand-text-secondary">Total Earnings:</span>
          <span className="font-bold text-lg text-green-400">${currentUser.usdBalance.toFixed(2)}</span>
        </div>
      </div>
      <div className="mt-8">
          <h3 className="text-xl font-semibold border-b border-brand-surface-light pb-2 mb-3">Follower Settings</h3>
          <p className="text-sm text-brand-text-secondary mb-3">Choose how to approve new followers.</p>
          <div className="flex space-x-2 bg-brand-surface-light p-1 rounded-lg">
              <button 
                  onClick={() => onSetFollowerApprovalMode('automatic')}
                  className={`flex-1 py-2 px-3 text-sm font-semibold rounded-md transition-colors ${currentUser.followerApprovalMode === 'automatic' ? 'bg-brand-primary text-white' : 'hover:bg-brand-bg'}`}
              >
                  Automatic
              </button>
              <button 
                  onClick={() => onSetFollowerApprovalMode('manual')}
                  className={`flex-1 py-2 px-3 text-sm font-semibold rounded-md transition-colors ${currentUser.followerApprovalMode === 'manual' ? 'bg-brand-primary text-white' : 'hover:bg-brand-bg'}`}
              >
                  Manual
              </button>
          </div>
      </div>
      <FollowerCampaign currentUser={currentUser} onStartCampaign={onStartCampaign} />
      {/* <AboutApp /> */}
      {currentUser.followerApprovalMode === 'manual' && (
        <div className="mt-8">
            <h3 className="text-xl font-semibold border-b border-brand-surface-light pb-2">Follow Requests</h3>
            <div className="mt-4 space-y-3 max-h-48 overflow-y-auto">
                {pendingFollowRequests.length > 0 ? pendingFollowRequests.map(req => (
                    <div key={req.id} className="bg-brand-surface-light p-3 rounded-md">
                        <p className="text-sm">
                            <span className="font-bold text-brand-secondary">{req.fromUser.firstName} {req.fromUser.lastName}</span> wants to follow you.
                            {req.fromCampaign && <span className="text-xs italic text-brand-text-secondary block"> (From your follower campaign)</span>}
                        </p>
                        <div className="mt-2 flex justify-end space-x-2">
                            <button 
                                onClick={() => onRespondToFollowRequest(req.id, 'reject')}
                                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-1 px-3 rounded-full"
                            >
                                Reject
                            </button>
                            <button 
                                onClick={() => onRespondToFollowRequest(req.id, 'accept')}
                                className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-1 px-3 rounded-full"
                            >
                                Accept
                            </button>
                        </div>
                    </div>
                )) : <p className="text-sm text-brand-text-secondary text-center py-4">No pending follow requests.</p>}
            </div>
        </div>
      )}
      <div className="mt-8">
          <h3 className="text-xl font-semibold border-b border-brand-surface-light pb-2">Follow Negotiations</h3>
          <div className="mt-4 space-y-3 max-h-48 overflow-y-auto">
              {pendingNegotiations.length > 0 ? pendingNegotiations.map(neg => (
                  <div key={neg.id} className="bg-brand-surface-light p-3 rounded-md">
                      <p className="text-sm">
                          <span className="font-bold text-brand-secondary">{neg.fromUser.firstName} {neg.fromUser.lastName}</span> wants to follow you for <span className="font-bold">M{neg.offerAmount}</span>.
                      </p>
                      <div className="mt-2 flex justify-end space-x-2">
                          <button 
                              onClick={() => onRespondToNegotiation(neg.id, 'reject')}
                              className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-1 px-3 rounded-full"
                          >
                              Reject
                          </button>
                          <button 
                              onClick={() => onRespondToNegotiation(neg.id, 'accept')}
                              className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-1 px-3 rounded-full"
                          >
                              Accept
                          </button>
                      </div>
                  </div>
              )) : <p className="text-sm text-brand-text-secondary text-center py-4">No pending negotiations.</p>}
          </div>
      </div>
    </aside>
  );
};

export default ProfileSidebar;
