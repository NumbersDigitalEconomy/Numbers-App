

import React, { useState, useRef, useEffect } from 'react';
import { User, ChatMessage, ChatMessageType, GroupConversation } from '../types';
import { PaperclipIcon, ImageIcon, DocumentIcon, SendIcon, DollarSignIcon, PhoneIcon, VideoIcon, UsersIcon } from './icons';
import SendFundsModal from './SendFundsModal';

interface ActiveChatProps {
    currentUser: User;
    conversation: {
        id: string; // partnerId or groupId
        type: 'dm' | 'group';
        name: string; // partner name or group name
        participants: User[];
        history: ChatMessage[];
    };
    onSendMessage: (message: ChatMessage) => void;
    onInitiateCall: (user: User, type: 'video' | 'audio') => void; // For DMs
    onInitiateGroupCall: (participants: User[], type: 'video' | 'audio') => void; // For Groups
}

const ActiveChat: React.FC<ActiveChatProps> = ({ currentUser, conversation, onSendMessage, onInitiateCall, onInitiateGroupCall }) => {
    const [inputText, setInputText] = useState('');
    const [isAttachmentMenuOpen, setIsAttachmentMenuOpen] = useState(false);
    const [isFundsModalOpen, setIsFundsModalOpen] = useState(false);
    const attachmentMenuRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(scrollToBottom, [conversation.history]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (attachmentMenuRef.current && !attachmentMenuRef.current.contains(event.target as Node)) {
                setIsAttachmentMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSendText = () => {
        if (inputText.trim() === '') return;
        const cost = inputText.length * 1;

        const message: ChatMessage = {
            id: `msg_${Date.now()}`,
            senderId: currentUser.id,
            receiverId: conversation.type === 'dm' ? conversation.id : '',
            groupId: conversation.type === 'group' ? conversation.id : undefined,
            type: ChatMessageType.TEXT,
            content: inputText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            cost,
        };
        onSendMessage(message);
        setInputText('');
    };
    
    const handleSendFunds = (amount: number) => {
        if (conversation.type === 'group') {
            alert("Sending funds is only supported in one-on-one chats for now.");
            return;
        }
        const message: ChatMessage = {
            id: `funds_${Date.now()}`,
            senderId: currentUser.id,
            receiverId: conversation.id,
            type: ChatMessageType.FUNDS_TRANSFER,
            content: `You sent M${amount.toLocaleString()}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            cost: amount,
            amount: amount,
        };
        onSendMessage(message);
    };

    const handleCall = (type: 'video' | 'audio') => {
        if (conversation.type === 'dm') {
            onInitiateCall(conversation.participants[0], type);
        } else {
            onInitiateGroupCall(conversation.participants, type);
        }
    };


    const renderMessageContent = (msg: ChatMessage) => {
        const sender = conversation.participants.find(p => p.id === msg.senderId);
        const isSender = msg.senderId === currentUser.id;

        switch (msg.type) {
            case ChatMessageType.FUNDS_TRANSFER:
                const text = isSender ? `You sent M${msg.amount?.toLocaleString()}` : `${sender?.firstName} sent you M${msg.amount?.toLocaleString()}`;
                return (
                    <div className={`font-semibold flex items-center space-x-2 ${isSender ? 'text-indigo-200' : 'text-green-300'}`}>
                        <DollarSignIcon className="w-5 h-5" /> <span>{text}</span>
                    </div>
                );
            case ChatMessageType.VIDEO_CALL_INFO:
            case ChatMessageType.AUDIO_CALL_INFO:
            case ChatMessageType.GROUP_CALL_INFO:
                 return <div className="italic text-brand-text-secondary text-xs flex items-center justify-center space-x-2"><PhoneIcon className="w-3 h-3" /> <span>{msg.content}</span></div>;
            default:
                return msg.content;
        }
    };

    const getSender = (senderId: string) => {
        if (senderId === currentUser.id) return currentUser;
        return conversation.participants.find(p => p.id === senderId);
    }

    return (
        <div className="flex-1 flex flex-col bg-brand-bg">
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-brand-surface-light">
                <div className="flex items-center space-x-3">
                    {conversation.type === 'dm' ? (
                        <img src={conversation.participants[0].avatar} alt={conversation.name} className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-brand-surface-light flex items-center justify-center">
                            <UsersIcon className="w-6 h-6 text-brand-secondary" />
                        </div>
                    )}
                    <span className="font-bold">{conversation.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                    <button onClick={() => handleCall('audio')} className="p-2 rounded-full hover:bg-brand-surface-light transition-colors" aria-label="Start audio call">
                        <PhoneIcon className="w-6 h-6"/>
                    </button>
                    <button onClick={() => handleCall('video')} className="p-2 rounded-full hover:bg-brand-surface-light transition-colors" aria-label="Start video call">
                        <VideoIcon className="w-6 h-6"/>
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto">
                {conversation.history.map(msg => {
                    const sender = getSender(msg.senderId);
                    if ([ChatMessageType.AUDIO_CALL_INFO, ChatMessageType.VIDEO_CALL_INFO, ChatMessageType.GROUP_CALL_INFO].includes(msg.type)) {
                        return <div key={msg.id} className="w-full text-center my-2">{renderMessageContent(msg)}</div>
                    }
                    const isCurrentUser = msg.senderId === currentUser.id;
                    return (
                        <div key={msg.id} className={`flex items-end mb-3 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
                           {!isCurrentUser && conversation.type === 'group' && sender && (
                               <img src={sender.avatar} alt={sender.firstName} className="w-6 h-6 rounded-full object-cover mr-2 mb-1" />
                           )}
                           <div className="flex flex-col" style={{maxWidth: '70%'}}>
                                {!isCurrentUser && conversation.type === 'group' && sender && (
                                    <p className="text-xs text-brand-text-secondary ml-3 mb-1">{sender.firstName}</p>
                                )}
                                <div className={`rounded-lg py-2 px-3 ${isCurrentUser ? 'bg-brand-primary text-white' : 'bg-brand-surface-light'}`}>
                                    <p className="text-sm whitespace-pre-wrap">{renderMessageContent(msg)}</p>
                                    <p className={`text-xs mt-1 text-right ${isCurrentUser ? 'text-indigo-200' : 'text-brand-text-secondary'}`}>{msg.timestamp}</p>
                                </div>
                           </div>
                        </div>
                    )
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-brand-surface-light">
                <div className="flex items-center space-x-2 bg-brand-surface-light rounded-full p-2">
                    {conversation.type === 'dm' && (
                         <button onClick={() => setIsFundsModalOpen(true)} className="text-brand-text-secondary hover:text-brand-primary p-2">
                            <DollarSignIcon />
                        </button>
                    )}
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendText()}
                        placeholder="Type a message..."
                        className="flex-1 bg-transparent focus:outline-none text-sm px-2"
                    />
                    <button onClick={handleSendText} className="bg-brand-primary text-white p-2 rounded-full hover:bg-indigo-700 transition-colors">
                        <SendIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
            {conversation.type === 'dm' && (
                <SendFundsModal
                    isOpen={isFundsModalOpen}
                    onClose={() => setIsFundsModalOpen(false)}
                    recipient={conversation.participants[0]}
                    currentUser={currentUser}
                    onSend={handleSendFunds}
                />
            )}
        </div>
    );
};

export default ActiveChat;