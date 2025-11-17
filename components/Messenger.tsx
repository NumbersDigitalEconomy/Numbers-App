

import React, { useState, useMemo } from 'react';
import { User, ChatMessage, GroupConversation } from '../types';
import ChatList from './ChatList';
import ActiveChat from './ActiveChat';

interface MessengerProps {
    currentUser: User;
    followers: User[];
    chatHistories: Record<string, ChatMessage[]>;
    groupConversations: Record<string, GroupConversation>;
    onSendMessage: (message: ChatMessage) => void;
    onInitiateCall: (user: User, type: 'video' | 'audio') => void;
    onOpenStartGroupCall: () => void;
}

const Messenger: React.FC<MessengerProps> = ({ 
    currentUser, 
    followers, 
    chatHistories, 
    groupConversations, 
    onSendMessage, 
    onInitiateCall, 
    onOpenStartGroupCall 
}) => {
    const [activeConversation, setActiveConversation] = useState<{ type: 'dm' | 'group', id: string } | null>(null);

    const activeConversationData = useMemo(() => {
        if (!activeConversation) return null;
        
        if (activeConversation.type === 'dm') {
            const partner = followers.find(f => f.id === activeConversation.id);
            if (!partner) return null;
            return {
                id: partner.id,
                type: 'dm' as const,
                name: `${partner.firstName} ${partner.lastName}`,
                participants: [partner],
                history: chatHistories[partner.id] || [],
            };
        } else { // type === 'group'
            const group = groupConversations[activeConversation.id];
            if (!group) return null;
            return {
                id: group.id,
                type: 'group' as const,
                name: group.name,
                participants: group.participants,
                history: group.messages || [],
            };
        }
    }, [activeConversation, followers, chatHistories, groupConversations]);

    const handleInitiateGroupCall = (participants: User[], type: 'video' | 'audio') => {
        // This is a placeholder as the logic is in App.tsx
        // In a real app with a state manager, this would dispatch an action
        console.log(`Starting group ${type} call with`, participants);
    };

    return (
        <div className="flex h-[calc(100vh-120px)] bg-brand-surface rounded-lg shadow-xl overflow-hidden">
            <ChatList
                followers={followers}
                chatHistories={chatHistories}
                groupConversations={Object.values(groupConversations)}
                activeConversationId={activeConversation?.id}
                onSelectConversation={setActiveConversation}
                onNewGroup={onOpenStartGroupCall}
            />
            {activeConversationData ? (
                <ActiveChat
                    currentUser={currentUser}
                    conversation={activeConversationData}
                    onSendMessage={onSendMessage}
                    onInitiateCall={onInitiateCall}
                    onInitiateGroupCall={handleInitiateGroupCall} // Placeholder
                />
            ) : (
                <div className="flex-1 flex justify-center items-center text-center">
                    <div>
                        <h2 className="text-2xl font-bold text-brand-text-primary">Welcome to Messenger</h2>
                        <p className="text-brand-text-secondary mt-2">Select a conversation or start a new one.</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Messenger;