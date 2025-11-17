
import React, { useState, useRef, useEffect } from 'react';
import { Notification } from '../types';
import { NotificationIcon } from './icons';

interface NotificationBellProps {
  notifications: Notification[];
  onMarkAllAsRead: () => void;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ notifications, onMarkAllAsRead }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  const timeSince = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m ago";
    return Math.floor(seconds) + "s ago";
  }

  return (
    <div ref={dropdownRef} className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="relative p-2 rounded-full hover:bg-brand-surface-light transition-colors"
        aria-label={`Notifications (${unreadCount} unread)`}
      >
        <NotificationIcon />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-xs items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          </span>
        )}
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-brand-surface rounded-lg shadow-2xl z-50 animate-fade-in origin-top-right">
          <div className="flex justify-between items-center p-3 border-b border-brand-surface-light">
            <h4 className="font-bold">Notifications</h4>
            {notifications.some(n => !n.read) && (
                <button 
                    onClick={onMarkAllAsRead} 
                    className="text-sm text-brand-secondary hover:underline"
                >
                    Mark all as read
                </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map(notif => (
                <div key={notif.id} className={`p-3 border-b border-brand-surface-light hover:bg-brand-surface-light/50 ${!notif.read ? 'bg-brand-primary/10' : ''}`}>
                  <p className="text-sm text-brand-text-primary">{notif.message}</p>
                  <p className="text-xs text-brand-text-secondary mt-1">{timeSince(notif.timestamp)}</p>
                </div>
              ))
            ) : (
              <p className="p-4 text-center text-sm text-brand-text-secondary">No notifications yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
