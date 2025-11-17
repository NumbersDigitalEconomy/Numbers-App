
import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import { MoreOptionsIcon } from './icons';

interface UserProfileCardProps {
    user: User;
    onReportUser: (userId: string) => void;
    onBlockUser: (userId: string) => void;
}

const UserProfileCard: React.FC<UserProfileCardProps> = ({ user, onReportUser, onBlockUser }) => {
    const [isOptionsOpen, setIsOptionsOpen] = useState(false);
    const optionsRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (optionsRef.current && !optionsRef.current.contains(event.target as Node)) {
                setIsOptionsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [optionsRef]);

    if (user.isSuspended) {
        return (
            <div className="bg-brand-surface rounded-lg shadow-lg overflow-hidden flex flex-col text-center p-5">
                <div className="relative mb-3 flex-grow flex flex-col items-center justify-center">
                    <img src={user.avatar} alt={`${user.firstName} ${user.lastName}`} className="w-24 h-24 rounded-full border-4 border-brand-surface-light object-cover filter grayscale" />
                    <h3 className="font-bold text-lg mt-3 text-brand-text-secondary">{user.firstName} {user.lastName}</h3>
                    <p className="text-sm text-red-500 mt-2">Account Suspended</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-brand-surface rounded-lg shadow-lg overflow-hidden flex flex-col text-center transition-transform transform hover:-translate-y-1 relative">
            <div className="absolute top-2 right-2 z-10">
                <div ref={optionsRef} className="relative">
                    <button 
                        onClick={() => setIsOptionsOpen(!isOptionsOpen)} 
                        className="text-brand-text-secondary hover:text-white p-1 rounded-full bg-brand-surface/50 hover:bg-brand-surface"
                        aria-label="More options"
                    >
                        <MoreOptionsIcon className="w-5 h-5" />
                    </button>
                    {isOptionsOpen && (
                        <div className="absolute right-0 mt-2 w-40 bg-brand-surface-light rounded-md shadow-lg text-left">
                            <button
                                onClick={() => { onReportUser(user.id); setIsOptionsOpen(false); }}
                                className="block w-full text-left px-4 py-2 text-sm text-brand-text-primary hover:bg-brand-surface"
                            >
                                Report User
                            </button>
                            <button
                                onClick={() => { onBlockUser(user.id); setIsOptionsOpen(false); }}
                                className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-brand-surface"
                            >
                                Block User
                            </button>
                        </div>
                    )}
                </div>
            </div>
            <div className="p-5 pt-8 flex flex-col items-center flex-grow">
                <div className="relative mb-3">
                    <img src={user.avatar} alt={`${user.firstName} ${user.lastName}`} className="w-24 h-24 rounded-full border-4 border-brand-surface-light object-cover" />
                    {user.isOnline && (
                        <span className="absolute bottom-1 right-1 block h-4 w-4 rounded-full bg-green-400 ring-2 ring-brand-surface" title="Online"></span>
                    )}
                </div>
                <h3 className="font-bold text-lg">{user.firstName} {user.lastName}</h3>
                <p className="text-sm text-brand-text-secondary">{user.age}, {user.gender}</p>
                <p className="text-sm text-brand-text-secondary">{user.address.city}, {user.country}</p>
            </div>
             <div className="p-4 bg-brand-surface-light">
                <button className="w-full bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-full transition duration-300 text-sm">
                    View Profile
                </button>
            </div>
        </div>
    );
};

export default UserProfileCard;
