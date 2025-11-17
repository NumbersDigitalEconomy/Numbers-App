
import React from 'react';
import { User } from '../types';

interface StatusUpdatesProps {
    currentUser: User;
    followingUsersWithStatuses: User[];
    onViewStatus: (userId: string) => void;
}

const StatusUpdates: React.FC<StatusUpdatesProps> = ({ currentUser, followingUsersWithStatuses, onViewStatus }) => {
    const handleAddStatusClick = () => {
        // In a real app, this would open a camera/file picker to create a status
        alert("Adding a new status is not yet implemented. This would open your camera.");
    };

    const hasUnviewedStatus = (user: User): boolean => {
        if (!user.statuses) return false;
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        return user.statuses.some(s => s.createdAt > twentyFourHoursAgo && !s.viewedBy.includes(currentUser.id));
    };
    
    const hasActiveStatus = (user: User): boolean => {
        if (!user.statuses) return false;
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        return user.statuses.some(s => s.createdAt > twentyFourHoursAgo);
    }
    
    const currentUserHasStatus = hasActiveStatus(currentUser);

    return (
        <div className="bg-brand-surface p-4 rounded-lg mb-6 shadow-lg">
            <div className="flex items-center space-x-4 overflow-x-auto pb-2 -mb-2">
                {/* Current User Status */}
                <div 
                    onClick={currentUserHasStatus ? () => onViewStatus(currentUser.id) : handleAddStatusClick}
                    className="flex-shrink-0 flex flex-col items-center space-y-1 cursor-pointer group"
                    role="button"
                >
                    <div className="relative">
                        <div className={`p-1 rounded-full ${currentUserHasStatus ? 'bg-gradient-to-tr from-gray-500 to-gray-700' : ''}`}>
                            <img src={currentUser.avatar} alt="Your Status" className="w-16 h-16 rounded-full object-cover border-2 border-brand-surface" />
                        </div>
                        {!currentUserHasStatus && (
                            <div className="absolute bottom-0 right-0 bg-brand-primary rounded-full p-1 border-2 border-brand-surface group-hover:scale-110 transition-transform">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" fill="none" viewBox="0 0 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                                </svg>
                            </div>
                        )}
                    </div>
                    <p className="text-xs text-brand-text-secondary">Your Status</p>
                </div>

                {/* Followers with statuses */}
                {followingUsersWithStatuses.map(user => {
                    const hasUnviewed = hasUnviewedStatus(user);
                    return (
                        <div 
                            key={user.id} 
                            onClick={() => onViewStatus(user.id)} 
                            className="flex-shrink-0 flex flex-col items-center space-y-1 cursor-pointer group"
                            role="button"
                        >
                            <div className={`p-1 rounded-full group-hover:scale-105 transition-transform duration-300 ${hasUnviewed ? 'bg-gradient-to-tr from-brand-secondary to-purple-400' : 'bg-gradient-to-tr from-gray-500 to-gray-700'}`}>
                                <img src={user.avatar} alt={`${user.firstName} ${user.lastName}`} className="w-16 h-16 rounded-full object-cover border-2 border-brand-surface" />
                            </div>
                            <p className="text-xs text-brand-text-primary max-w-[70px] truncate">{user.firstName}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default StatusUpdates;
