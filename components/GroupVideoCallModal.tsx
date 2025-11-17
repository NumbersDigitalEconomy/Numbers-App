
import React, { useEffect, useState } from 'react';
import { User, ActiveGroupCall } from '../types';
import { PhoneIcon, MicIcon, VideoIcon, ExpandIcon } from './icons';

interface GroupVideoCallModalProps {
  isOpen: boolean;
  onClose: (duration: number) => void;
  call: ActiveGroupCall;
  currentUser: User;
}

const ParticipantView: React.FC<{ user: User, isMagnified: boolean, onMagnify: () => void, type: 'video' | 'audio' }> = ({ user, isMagnified, onMagnify, type }) => {
    // Mock video for demonstration. In a real app, this would use WebRTC streams.
    const mockVideoSrc = `https://picsum.photos/seed/${user.id}/400/300.mp4`; 
    
    const baseClasses = "relative bg-black rounded-lg overflow-hidden transition-all duration-300 shadow-lg border-2 border-transparent";
    const magnifiedClasses = "col-span-3 row-span-2";
    const gridClasses = "";

    return (
        <div className={`${baseClasses} ${isMagnified ? magnifiedClasses : gridClasses}`}>
             {type === 'video' ? (
                 <video src={mockVideoSrc} autoPlay loop muted playsInline className="w-full h-full object-cover" />
             ) : (
                <div className="w-full h-full bg-brand-surface flex flex-col justify-center items-center">
                    <img src={user.avatar} alt={user.firstName} className={`rounded-full border-4 border-brand-secondary ${isMagnified ? 'w-40 h-40' : 'w-20 h-20'}`} />
                </div>
             )}
            <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent">
                <span className="text-white text-sm font-semibold">{user.firstName} {user.lastName}</span>
            </div>
            {!isMagnified && (
                 <button onClick={onMagnify} className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full hover:bg-black/80 transition-colors">
                    <ExpandIcon className="w-4 h-4 text-white" />
                </button>
            )}
        </div>
    );
};

const GroupVideoCallModal: React.FC<GroupVideoCallModalProps> = ({ isOpen, onClose, call, currentUser }) => {
  const [magnifiedParticipantId, setMagnifiedParticipantId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(call.type === 'audio');
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setDuration(0);
    const timer = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  const handleToggleMute = () => setIsMuted(!isMuted);
  const handleToggleVideo = () => setIsVideoOff(!isVideoOff);
  const handleMagnify = (userId: string) => {
    if (magnifiedParticipantId === userId) {
        setMagnifiedParticipantId(null); // Unmagnify
    } else {
        setMagnifiedParticipantId(userId);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;
  
  const participants = call.participants;
  const magnifiedParticipant = participants.find(p => p.id === magnifiedParticipantId);
  const otherParticipants = participants.filter(p => p.id !== magnifiedParticipantId);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-95 flex flex-col z-[100] p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 text-white">
        <h2 className="text-xl font-bold">Group {call.type === 'video' ? 'Video' : 'Audio'} Call</h2>
        <div className="bg-white/10 p-2 rounded-lg font-mono text-lg">{formatTime(duration)}</div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex gap-4">
        {/* Main View (Magnified user or grid) */}
        <main className="flex-1 grid grid-cols-3 grid-rows-2 gap-4">
            {magnifiedParticipant ? (
                <ParticipantView
                    user={magnifiedParticipant}
                    isMagnified={true}
                    onMagnify={() => handleMagnify(magnifiedParticipant.id)}
                    type={call.type === 'video' && !isVideoOff ? 'video' : 'audio'}
                />
            ) : (
                otherParticipants.map(user => (
                    <ParticipantView
                        key={user.id}
                        user={user}
                        isMagnified={false}
                        onMagnify={() => handleMagnify(user.id)}
                        type={call.type === 'video' && !isVideoOff ? 'video' : 'audio'}
                    />
                ))
            )}
        </main>
        
        {/* Filmstrip (Other users when one is magnified) */}
        {magnifiedParticipant && (
            <aside className="w-48 flex flex-col gap-2 overflow-y-auto">
                {otherParticipants.map(user => (
                     <ParticipantView
                        key={user.id}
                        user={user}
                        isMagnified={false}
                        onMagnify={() => handleMagnify(user.id)}
                        type={call.type === 'video' && !isVideoOff ? 'video' : 'audio'}
                    />
                ))}
            </aside>
        )}
      </div>

      {/* Controls */}
      <div className="mt-4 flex items-center justify-center">
        <div className="flex items-center space-x-4 bg-black/40 backdrop-blur-sm p-3 rounded-full">
            <button onClick={handleToggleMute} className={`p-3 rounded-full transition-colors ${isMuted ? 'bg-red-600' : 'bg-brand-surface-light hover:bg-brand-surface-light/80'}`}>
                <MicIcon className="w-6 h-6 text-white"/>
            </button>
            {call.type === 'video' && (
                <button onClick={handleToggleVideo} className={`p-3 rounded-full transition-colors ${isVideoOff ? 'bg-red-600' : 'bg-brand-surface-light hover:bg-brand-surface-light/80'}`}>
                    <VideoIcon className="w-6 h-6 text-white"/>
                </button>
            )}
            <button onClick={() => onClose(duration)} className="p-3 rounded-full bg-red-600 hover:bg-red-700 transition-colors">
                <PhoneIcon className="w-6 h-6 text-white transform -rotate-90"/>
            </button>
        </div>
      </div>
    </div>
  );
};

export default GroupVideoCallModal;
