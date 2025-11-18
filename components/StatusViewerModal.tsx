
import React, { useState, useEffect, useRef } from 'react';
import { User, Status, StatusType } from '../types';
import { CloseIcon } from './icons';

interface StatusViewerModalProps {
  allUsers: User[];
  currentUser: User;
  viewingUserId: string;
  followingUsersWithStatuses: User[];
  onClose: () => void;
  onNavigate: (nextUserId: string) => void;
}

const StatusViewerModal: React.FC<StatusViewerModalProps> = ({ allUsers, currentUser, viewingUserId, followingUsersWithStatuses, onClose, onNavigate }) => {
  const [currentStatusIndex, setCurrentStatusIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timeoutRef = useRef<number | null>(null);

  const viewingUser = allUsers.find(u => u.id === viewingUserId);
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const activeStatuses = viewingUser?.statuses?.filter(s => s.createdAt > twentyFourHoursAgo) || [];
  const currentStatus = activeStatuses[currentStatusIndex];

  const findNextUser = () => {
    // This logic determines the order: current user's unread, then followed users' unread
    const unreadFollowing = followingUsersWithStatuses.filter(user => 
        user.statuses?.some(s => s.createdAt > twentyFourHoursAgo && !s.viewedBy.includes(currentUser.id))
    );
    const order = [currentUser, ...unreadFollowing];
    const currentUserIdx = order.findIndex(u => u.id === viewingUserId);
    return order[currentUserIdx + 1];
  };

  const goToNextStatus = () => {
    if (isPaused) return;
    if (currentStatusIndex < activeStatuses.length - 1) {
      setCurrentStatusIndex(prev => prev + 1);
    } else {
      const nextUser = findNextUser();
      if (nextUser) {
        onNavigate(nextUser.id);
      } else {
        onClose();
      }
    }
  };

  useEffect(() => {
    setCurrentStatusIndex(0);
  }, [viewingUserId]);
  
  useEffect(() => {
    if (!currentStatus || isPaused) {
        if (videoRef.current) videoRef.current.pause();
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        return;
    };

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (currentStatus.type === StatusType.IMAGE) {
      timeoutRef.current = window.setTimeout(goToNextStatus, 5000);
    } else if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(e => console.error("Video play failed", e instanceof Error ? e.message : e));
    }
    
    return () => {
        if(timeoutRef.current) clearTimeout(timeoutRef.current);
    }
  }, [currentStatus, isPaused, currentStatusIndex]);

  if (!viewingUser || !currentStatus) {
    onClose(); // Close if user or status becomes invalid
    return null;
  }
  
  const handleMouseDown = () => setIsPaused(true);
  const handleMouseUp = () => setIsPaused(false);
  
  const timeSince = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  }

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-95 flex justify-center items-center z-[100] animate-fade-in"
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
    >
      <div className="relative w-full max-w-md h-full max-h-[95vh] bg-brand-bg rounded-lg overflow-hidden flex flex-col">
        {/* Progress Bars */}
        <div className="absolute top-2 left-2 right-2 flex items-center gap-1 z-20">
            {activeStatuses.map((_, index) => (
                <div key={index} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                    <div 
                        className={`h-full bg-white`}
                        style={{
                            animationName: (index === currentStatusIndex && !isPaused) ? 'progress' : 'none',
                            animationDuration: currentStatus.type === StatusType.IMAGE ? '5s' : `${videoRef.current?.duration || 5}s`,
                            animationTimingFunction: 'linear',
                            animationFillMode: 'forwards',
                            width: index < currentStatusIndex ? '100%' : '0%'
                        }}
                    ></div>
                </div>
            ))}
        </div>

        {/* Header */}
        <div className="absolute top-5 left-2 right-2 flex justify-between items-center z-20">
            <div className="flex items-center gap-2">
                <img src={viewingUser.avatar} alt={viewingUser.firstName} className="w-10 h-10 rounded-full object-cover"/>
                <div>
                    <p className="font-bold text-white text-sm">{viewingUser.firstName} {viewingUser.lastName}</p>
                    <p className="text-xs text-gray-300">{timeSince(currentStatus.createdAt)}</p>
                </div>
            </div>
            <button onClick={onClose} className="text-white p-2">
                <CloseIcon className="w-6 h-6" />
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 w-full h-full flex items-center justify-center">
            {currentStatus.type === StatusType.IMAGE ? (
                <img src={currentStatus.content} alt="Status update" className="max-w-full max-h-full object-contain"/>
            ) : (
                <video ref={videoRef} src={currentStatus.content} onEnded={goToNextStatus} className="max-w-full max-h-full object-contain" playsInline />
            )}
        </div>
        <style>{`
            @keyframes progress {
                from { width: 0%; }
                to { width: 100%; }
            }
        `}</style>
      </div>
    </div>
  );
};

export default StatusViewerModal;