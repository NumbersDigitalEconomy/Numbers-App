
import React from 'react';
import { User } from '../types';

interface FollowerStatusProps {
    followersWithUpdates: User[];
    currentUser: User;
    onStatusClick: (userId: string) => void;
}

const FollowerStatus: React.FC<FollowerStatusProps> = ({ followersWithUpdates, currentUser, onStatusClick }) => {
    // A simple alert for the "Your Story" button as the functionality is not implemented
    const handleAddStoryClick = () => {
        alert("This would open the post creation flow.");
    };

    return (
        <div className="bg-brand-surface p-4 rounded-lg mb-6 shadow-lg">
            <div className="flex items-center space-x-4 overflow-x-auto pb-2 -mb-2">
                {/* Current User "Add story" */}
                <div 
                    onClick={handleAddStoryClick}
                    className="flex-shrink-0 flex flex-col items-center space-y-1 cursor-pointer group"
                    aria-label="Create a new post"
                    role="button"
                >
                    <div className="relative">
                        <img src={currentUser.avatar} alt="Your Story" className="w-16 h-16 rounded-full object-cover border-2 border-dashed border-brand-text-secondary group-hover:border-brand-primary transition-colors" />
                        <div className="absolute bottom-0 right-0 bg-brand-primary rounded-full p-1 border-2 border-brand-surface group-hover:scale-110 transition-transform">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-xs text-brand-text-secondary">Your Story</p>
                </div>

                {/* Followers with updates */}
                {followersWithUpdates.map(user => (
                    <div 
                        key={user.id} 
                        onClick={() => onStatusClick(user.id)} 
                        className="flex-shrink-0 flex flex-col items-center space-y-1 cursor-pointer group"
                        aria-label={`View new posts from ${user.firstName} ${user.lastName}`}
                        role="button"
                    >
                        <div className="p-1 rounded-full bg-gradient-to-tr from-brand-secondary to-purple-400 group-hover:scale-105 transition-transform duration-300">
                            <img src={user.avatar} alt={`${user.firstName} ${user.lastName}`} className="w-14 h-14 rounded-full object-cover border-2 border-brand-surface" />
                        </div>
                        <p className="text-xs text-brand-text-primary max-w-[64px] truncate">{user.firstName}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FollowerStatus;
