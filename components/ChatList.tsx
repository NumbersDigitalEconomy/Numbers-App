

import React, { useState, useMemo } from 'react';
import { User, ChatMessage, GroupConversation } from '../types';
import { SearchIcon, UsersIcon } from './icons';

interface ChatListProps {
    followers: User[];
    activeConversationId?: string;
    onSelectConversation: (conversation: { type: 'dm' | 'group', id: string }) => void;
    chatHistories: Record<string, ChatMessage[]>;
    groupConversations: GroupConversation[];
    onNewGroup: () => void;
}

const ChatList: React.FC<ChatListProps> = ({ followers, activeConversationId, onSelectConversation, chatHistories, groupConversations, onNewGroup }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredConversations = useMemo(() => {
        const lowerSearch = searchTerm.toLowerCase();

        const groups = groupConversations.filter(g => 
            g.name.toLowerCase().includes(lowerSearch) ||
            g.participants.some(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(lowerSearch))
        ).map(g => ({
            type: 'group' as const,
            id: g.id,
            name: g.name,
            lastMessage: g.messages[g.messages.length - 1],
            avatar: g.participants.find(p => p.id !== 'currentUser')?.avatar // Mock avatar
        }));

        const dms = followers.filter(f => 
            `${f.firstName} ${f.lastName}`.toLowerCase().includes(lowerSearch)
        ).map(f => ({
            type: 'dm' as const,
            id: f.id,
            name: `${f.firstName} ${f.lastName}`,
            lastMessage: chatHistories[f.id]?.[chatHistories[f.id].length - 1],
            avatar: f.avatar
        }));

        if (searchTerm.trim() === '') {
            return [...groups, ...dms];
        }
        return [...groups, ...dms];

    }, [followers, searchTerm, chatHistories, groupConversations]);


    return (
        <div className="w-1/3 border-r border-brand-surface-light flex flex-col">
            <div className="p-4 border-b border-brand-surface-light">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold">Chats</h2>
                    <button onClick={onNewGroup} className="p-2 rounded-full hover:bg-brand-surface" title="New Group Chat">
                        <UsersIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="relative mt-4">
                    <input
                        type="text"
                        placeholder="Search chats..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-brand-bg p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-primary pl-10 text-sm"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="h-5 w-5 text-gray-400" />
                    </div>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto">
                {filteredConversations.map(convo => (
                    <div
                        key={`${convo.type}-${convo.id}`}
                        onClick={() => onSelectConversation({ type: convo.type, id: convo.id })}
                        className={`flex items-center p-3 cursor-pointer transition-colors ${activeConversationId === convo.id ? 'bg-brand-primary/20' : 'hover:bg-brand-surface-light'}`}
                    >
                        {convo.type === 'group' ? (
                            <div className="w-12 h-12 rounded-full bg-brand-surface-light flex items-center justify-center mr-4">
                                <UsersIcon className="w-7 h-7 text-brand-secondary" />
                            </div>
                        ) : (
                             <img src={convo.avatar} alt={convo.name} className="w-12 h-12 rounded-full object-cover mr-4" />
                        )}
                        <div className="flex-1 overflow-hidden">
                            <div className="flex justify-between items-center">
                                <p className="font-semibold truncate">{convo.name}</p>
                                <p className="text-xs text-brand-text-secondary flex-shrink-0 ml-2">{convo.lastMessage?.timestamp || ''}</p>
                            </div>
                            <p className="text-sm text-brand-text-secondary truncate">{convo.lastMessage?.content || 'No messages yet'}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ChatList;