
import React, { useEffect, useRef, useState } from 'react';
import { User } from '../types';
import { PhoneIcon, MicIcon, VideoIcon, CloseIcon } from './icons';

interface VideoCallModalProps {
  isOpen: boolean;
  onClose: (duration: number) => void;
  partner: User;
  type: 'video' | 'audio';
}

const VideoCallModal: React.FC<VideoCallModalProps> = ({ isOpen, onClose, partner, type }) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(type === 'audio');
  const [callStatus, setCallStatus] = useState<'connecting' | 'active'>('connecting');
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCallStatus('connecting');
      setDuration(0);

      const startStream = async () => {
        try {
          let stream: MediaStream;
          try {
              // Use ideal constraints to prevent "Could not start video source" errors if possible
              const constraints = {
                video: type === 'video' ? { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" } : false,
                audio: true
              };
              stream = await navigator.mediaDevices.getUserMedia(constraints);
          } catch (err) {
             console.warn("Preferred call constraints failed, retrying with defaults...", err);
             // Fallback to basic constraints
             stream = await navigator.mediaDevices.getUserMedia({
                video: type === 'video',
                audio: true
             });
          }

          streamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
          // Simulate peer connection
          setTimeout(() => {
              setCallStatus('active');
              if (remoteVideoRef.current && type === 'video') {
                  // In a real app, this would be the remote stream. 
                  // For demo, we just reuse the local stream to show something.
                  remoteVideoRef.current.srcObject = stream;
              }
          }, 2000);
        } catch (err) {
          console.error("Error accessing camera/mic:", err instanceof Error ? err.message : err);
          alert("Could not access camera/mic. Please check permissions and ensure no other app is using it. Error: " + (err instanceof Error ? err.message : String(err)));
          onClose(0);
        }
      };
      startStream();
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, type, onClose]);

  useEffect(() => {
      if (callStatus !== 'active') return;
      const timer = setInterval(() => {
          setDuration(prev => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
  }, [callStatus]);
  
  const handleToggleMute = () => setIsMuted(!isMuted);
  const handleToggleVideo = () => setIsVideoOff(!isVideoOff);

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex flex-col justify-center items-center z-[100]" role="dialog" aria-modal="true">
      <div className="relative w-full h-full flex flex-col items-center justify-center">
        {/* Remote Video / Audio Info */}
        <div className="relative w-full h-full">
            {type === 'video' && !isVideoOff ? (
                <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
            ) : (
                <div className="w-full h-full bg-brand-bg flex flex-col justify-center items-center">
                    <img src={partner.avatar} alt={partner.firstName} className="w-40 h-40 rounded-full border-4 border-brand-secondary mb-4" />
                    <h2 className="text-3xl font-bold">{partner.firstName} {partner.lastName}</h2>
                </div>
            )}
            <div className="absolute top-4 left-4 bg-black/50 p-2 rounded-lg">
                <p className="font-mono">{formatTime(duration)}</p>
                <p className="text-sm">{callStatus === 'connecting' ? 'Connecting...' : `Connected to ${partner.firstName}`}</p>
            </div>
        </div>

        {/* Local Video Preview */}
        {type === 'video' && !isVideoOff && (
            <div className="absolute bottom-24 right-4 w-48 h-auto aspect-video bg-black rounded-lg overflow-hidden shadow-2xl border-2 border-brand-surface">
                <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
            </div>
        )}

        {/* Controls */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center space-x-4 bg-black/40 backdrop-blur-sm p-3 rounded-full">
             <button onClick={handleToggleMute} className={`p-3 rounded-full transition-colors ${isMuted ? 'bg-red-600' : 'bg-brand-surface-light hover:bg-brand-surface-light/80'}`}>
                <MicIcon />
            </button>
             {type === 'video' && (
                <button onClick={handleToggleVideo} className={`p-3 rounded-full transition-colors ${isVideoOff ? 'bg-red-600' : 'bg-brand-surface-light hover:bg-brand-surface-light/80'}`}>
                    <VideoIcon />
                </button>
             )}
            <button onClick={() => onClose(duration)} className="p-3 rounded-full bg-red-600 hover:bg-red-700 transition-colors">
                <PhoneIcon className="transform -rotate-90" />
            </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCallModal;
