
import React from 'react';
import { User, Notification } from '../types';
import { WalletIcon, SearchIcon, LogoutIcon, PhoneIcon, MessengerIcon, BriefcaseIcon, StoreIcon } from './icons';
import NotificationBell from './NotificationBell';

interface HeaderProps {
  currentUser: User;
  onWalletClick: () => void;
  onNavigate: (view: 'feed' | 'search' | 'messenger' | 'shoppingmall') => void;
  onLogout: () => void;
  onPhoneClick: () => void;
  onEmploymentClick: () => void;
  notifications: Notification[];
  onMarkAllAsRead: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onWalletClick, onNavigate, onLogout, onPhoneClick, onEmploymentClick, notifications, onMarkAllAsRead }) => {
  return (
    <header className="bg-brand-surface sticky top-0 z-50 shadow-md py-3 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto flex justify-between items-center">
        <h1 
            className="text-3xl font-bold text-brand-secondary cursor-pointer"
            onClick={() => onNavigate('feed')}
        >
            N
        </h1>
        <div className="flex items-center space-x-4">
          <div className="text-center">
            <p className="text-sm text-brand-text-secondary">M Balance</p>
            <p className="font-semibold text-lg">{currentUser.mBalance.toLocaleString()}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-brand-text-secondary">USD Balance</p>
            <p className="font-semibold text-lg text-green-400">${currentUser.usdBalance.toFixed(2)}</p>
          </div>
           <button 
            onClick={onEmploymentClick}
            className="flex items-center space-x-2 bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
            aria-label="Employment Services"
          >
            <BriefcaseIcon />
            <span>Employment</span>
          </button>
          <button 
            onClick={() => onNavigate('search')}
            className="flex items-center space-x-2 bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
            aria-label="Search users"
          >
            <SearchIcon />
          </button>
           <button 
            onClick={() => onNavigate('shoppingmall')}
            className="flex items-center space-x-2 bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
            aria-label="Open Shopping Mall"
          >
            <StoreIcon />
          </button>
           <button 
            onClick={() => onNavigate('messenger')}
            className="flex items-center space-x-2 bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
            aria-label="Open Messenger"
          >
            <MessengerIcon />
          </button>
           <button 
            onClick={onPhoneClick}
            className="flex items-center space-x-2 bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
            aria-label="Make a phone call"
          >
            <PhoneIcon />
          </button>
          <button 
            onClick={onWalletClick}
            className="flex items-center space-x-2 bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
          >
            <WalletIcon />
          </button>
          <NotificationBell notifications={notifications} onMarkAllAsRead={onMarkAllAsRead} />
          <button
            onClick={onLogout}
            className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
            aria-label="Log out"
          >
              <LogoutIcon className="w-5 h-5" />
          </button>
          <img src={currentUser.avatar} alt={`${currentUser.firstName} ${currentUser.lastName}`} className="w-12 h-12 rounded-full border-2 border-brand-primary object-cover" />
        </div>
      </div>
    </header>
  );
};

export default Header;
