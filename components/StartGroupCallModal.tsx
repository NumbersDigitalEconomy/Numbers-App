
import React, { useState, useMemo } from 'react';
import { User } from '../types';
import { CloseIcon, SearchIcon, VideoIcon, PhoneIcon, MessengerIcon } from './icons';

interface StartGroupCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  followers: User[];
  onStart: (participants: User[], type: 'video' | 'audio' | 'chat') => void;
  currentUser: User;
}

const StartGroupCallModal: React.FC<StartGroupCallModalProps> = ({ isOpen, onClose, followers, onStart, currentUser }) => {
  const [selectedFollowers, setSelectedFollowers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const handleToggleFollower = (follower: User) => {
    setSelectedFollowers(prev => {
      const isSelected = prev.some(f => f.id === follower.id);
      if (isSelected) {
        return prev.filter(f => f.id !== follower.id);
      } else {
        if (prev.length < 50) {
          return [...prev, follower];
        }
        return prev;
      }
    });
  };

  const filteredFollowers = useMemo(() => {
    return followers.filter(f =>
      `${f.firstName} ${f.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [followers, searchTerm]);
  
  const handleStart = (type: 'video' | 'audio' | 'chat') => {
    if (selectedFollowers.length > 0) {
      onStart(selectedFollowers, type);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-[60]">
      <div className="bg-brand-surface p-6 rounded-lg shadow-2xl w-full max-w-lg relative flex flex-col h-[80vh]">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-brand-secondary">Start a Group Conversation</h2>
            <button onClick={onClose} className="text-brand-text-secondary hover:text-white"><CloseIcon className="w-6 h-6" /></button>
        </div>
        
        <div className="relative mb-4">
            <input
                type="text"
                placeholder="Search followers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-brand-bg p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-primary pl-10 text-sm"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon className="h-5 w-5 text-gray-400" />
            </div>
        </div>

        <div className="flex-1 overflow-y-auto mb-4 border-y border-brand-surface-light py-2">
            {filteredFollowers.map(follower => {
                const isSelected = selectedFollowers.some(f => f.id === follower.id);
                return (
                    <div
                        key={follower.id}
                        onClick={() => handleToggleFollower(follower)}
                        className="flex items-center p-2 cursor-pointer rounded-md hover:bg-brand-surface-light"
                    >
                        <input
                            type="checkbox"
                            checked={isSelected}
                            readOnly
                            className="w-5 h-5 rounded text-brand-primary bg-brand-surface-light border-brand-text-secondary focus:ring-brand-primary"
                        />
                        <img src={follower.avatar} alt={follower.firstName} className="w-10 h-10 rounded-full object-cover mx-3" />
                        <span className="font-semibold">{follower.firstName} {follower.lastName}</span>
                    </div>
                );
            })}
        </div>

        <div className="flex justify-between items-center">
            <p className="text-sm text-brand-text-secondary">{selectedFollowers.length}/50 selected</p>
            <div className="flex items-center space-x-2">
                <button
                    onClick={() => handleStart('chat')}
                    disabled={selectedFollowers.length === 0}
                    className="flex items-center space-x-2 bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                   <MessengerIcon className="w-5 h-5" /> <span>Chat</span>
                </button>
                 <button
                    onClick={() => handleStart('audio')}
                    disabled={selectedFollowers.length === 0}
                    className="flex items-center space-x-2 bg-brand-secondary hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                   <PhoneIcon className="w-5 h-5" /> <span>Audio Call</span>
                </button>
                 <button
                    onClick={() => handleStart('video')}
                    disabled={selectedFollowers.length === 0}
                    className="flex items-center space-x-2 bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                   <VideoIcon className="w-5 h-5" /> <span>Video Call</span>
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default StartGroupCallModal;
