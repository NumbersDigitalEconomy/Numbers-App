
import React, { useEffect, useRef, useState } from 'react';
import { Post, User, Comment } from '../types';
import { MIcon, ViewersIcon, GiftIcon, SendIcon, PaintBrushIcon, MicIcon, UsersIcon, CameraIcon } from './icons';

interface LiveStreamModalProps {
  isOpen: boolean;
  onEnd: (recordedVideoUrl: string) => void;
  livePost: Post | null;
  earnedM: number;
  currentUser: User;
  onSendComment: (livePostId: string, commentText: string) => void;
  onOpenGiftModal: (target: { type: 'live'; postId: string; recipientName: string; }) => void;
  viewers: User[];
  onSetFeaturedSinger: (livePostId: string, userId: string | null) => void;
}

const DonationToast: React.FC<{ from: string, amount: number }> = ({ from, amount }) => (
    <div className="bg-brand-secondary/90 backdrop-blur-md text-white p-3 rounded-lg shadow-xl flex items-center space-x-3 animate-fade-in-slide-up border border-white/10">
        <GiftIcon className="w-8 h-8 text-yellow-300 flex-shrink-0" />
        <div>
            <p className="font-bold text-sm">{from} donated</p>
            <p className="font-bold text-lg flex items-center"><MIcon className="w-5 h-5 mr-1" />{amount.toLocaleString()}</p>
        </div>
    </div>
);

const MicVolumeIcon: React.FC<{ volume: 'low' | 'high' }> = ({ volume }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`w-4 h-4 transition-opacity ${volume === 'low' ? 'opacity-20' : 'opacity-100 text-green-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
    </svg>
);

const LiveStreamModal: React.FC<LiveStreamModalProps> = ({ isOpen, onEnd, livePost, earnedM, currentUser, onSendComment, onOpenGiftModal, viewers, onSetFeaturedSinger }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [duration, setDuration] = useState(0);
  const [commentText, setCommentText] = useState('');
  const commentsContainerRef = useRef<HTMLDivElement>(null);

  const [donationNotifs, setDonationNotifs] = useState<Array<{ id: number, from: string, amount: number }>>([]);
  const prevDonationsLength = useRef(0);
  
  // Concert specific state
  const [ticketSales, setTicketSales] = useState(0);
  const [stageEffects, setStageEffects] = useState(false);
  const [audioEnhanced, setAudioEnhanced] = useState(false);

  useEffect(() => {
    if (commentsContainerRef.current) {
        commentsContainerRef.current.scrollTop = commentsContainerRef.current.scrollHeight;
    }
  }, [livePost?.comments]);

  const handleSendComment = () => {
    if (commentText.trim() && livePost) {
        onSendComment(livePost.id, commentText.trim());
        setCommentText('');
    }
  };

  useEffect(() => {
    const currentDonations = livePost?.donations || [];
    if (currentDonations.length > prevDonationsLength.current) {
        const newDonation = currentDonations[currentDonations.length - 1];
        const notifId = Date.now() + Math.random();
        setDonationNotifs(prev => [...prev, { ...newDonation, id: notifId }]);
        setTimeout(() => {
            setDonationNotifs(prev => prev.filter(n => n.id !== notifId));
        }, 5000); // Notification lasts 5 seconds
    }
    prevDonationsLength.current = currentDonations.length;
  }, [livePost?.donations]);
  
  // Simulate Ticket Sales for Concerts
  useEffect(() => {
      if (isOpen && livePost?.isConcert) {
          const interval = setInterval(() => {
              // Random ticket sale simulation
              if (Math.random() > 0.7) {
                  setTicketSales(prev => prev + 15000); // M15,000 per ticket
              }
          }, 3000);
          return () => clearInterval(interval);
      }
  }, [isOpen, livePost?.isConcert]);


  useEffect(() => {
    if (isOpen) {
      const startStream = async () => {
        try {
          const isConcert = livePost?.isConcert;
          let stream: MediaStream | null = null;
          
          try {
              // Attempt 1: Try preferred constraints (4K for concerts, VGA for standard)
              const constraints = {
                video: isConcert 
                    ? { width: { ideal: 3840 }, height: { ideal: 2160 }, facingMode: "user" } 
                    : { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
                audio: true
              };
              stream = await navigator.mediaDevices.getUserMedia(constraints);
          } catch (constraintErr) {
              console.warn("Preferred constraints failed, falling back to basic constraints:", constraintErr);
              // Attempt 2: Fallback to basic constraints if preferred ones fail (fixes 'Could not start video source' on some devices)
              try {
                 stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
              } catch (basicErr) {
                 console.warn("Basic constraints failed, attempting video only fallback:", basicErr);
                 // Attempt 3: Try video only if audio is causing issues
                 stream = await navigator.mediaDevices.getUserMedia({ video: true });
              }
          }
          
          if (!stream) throw new Error("Failed to acquire media stream.");

          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          
          // Start recording
          const options = { mimeType: 'video/webm;codecs=vp9' };
          const mimeType = MediaRecorder.isTypeSupported(options.mimeType) ? options.mimeType : 'video/webm';
          
          mediaRecorderRef.current = new MediaRecorder(stream, { mimeType });
          mediaRecorderRef.current.ondataavailable = (event) => {
            if (event.data.size > 0) {
              setRecordedChunks(prev => [...prev, event.data]);
            }
          };
          mediaRecorderRef.current.start();

        } catch (err) {
          console.error("Error accessing camera/mic:", err instanceof Error ? err.message : err);
          alert("Could not access camera/mic. Please check permissions and try again. Error: " + (err instanceof Error ? err.message : String(err)));
          onEnd('');
        }
      };
      startStream();
      setDuration(0);
      setRecordedChunks([]);
      setTicketSales(0);
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
       if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.stop();
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleEndStream = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.onstop = () => {
         const blob = new Blob(recordedChunks, { type: 'video/webm' });
         const url = URL.createObjectURL(blob);
         onEnd(url);
      };
      mediaRecorderRef.current.stop();
    } else {
       // Handle case where recording might not have started
       onEnd('');
    }
  };

  useEffect(() => {
      if (!isOpen) return;
      const timer = setInterval(() => {
          setDuration(prev => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
  }, [isOpen]);
  
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-95 flex flex-col justify-center items-center z-[100] animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="live-stream-title">
      <div className={`relative w-full max-w-6xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl ${stageEffects ? 'ring-4 ring-brand-secondary ring-opacity-50' : ''}`}>
        <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline 
            className={`w-full h-full object-cover transition-all duration-500 ${stageEffects ? 'contrast-125 saturate-150' : ''}`} 
            aria-label="Live video stream"
        ></video>
        
        {/* Header Info */}
        <div className="absolute top-0 left-0 right-0 p-6 bg-gradient-to-b from-black/80 via-black/40 to-transparent">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-4">
              <span className="bg-red-600 text-white font-bold py-1.5 px-4 rounded-lg animate-pulse shadow-red-600/50 shadow-lg" id="live-stream-title">LIVE</span>
              {livePost?.isConcert && (
                  <>
                    <span className="bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-1.5 px-4 rounded-lg shadow-lg">CONCERT MODE</span>
                    <span className="border border-white/30 text-white font-mono text-xs py-1.5 px-3 rounded-lg bg-black/30 backdrop-blur-sm">4K UHD</span>
                  </>
              )}
              <span className="bg-black/50 backdrop-blur-sm text-white font-mono py-1.5 px-4 rounded-lg border border-white/10">{formatTime(duration)}</span>
            </div>
            <div className="flex items-center space-x-4">
               <div className="bg-black/50 backdrop-blur-sm text-white py-1.5 px-4 rounded-lg flex items-center space-x-2 border border-white/10">
                    <ViewersIcon className="w-5 h-5 text-brand-primary" />
                    <span className="font-bold" aria-label="Current viewers">{livePost?.views.toLocaleString() || 0}</span>
               </div>
            </div>
          </div>
        </div>

        {/* Donation Notifications */}
        <div className="absolute top-24 left-6 w-80 space-y-3 z-20">
            {donationNotifs.map(notif => (
                <DonationToast key={notif.id} from={notif.from} amount={notif.amount} />
            ))}
        </div>
        
        {/* Interactive Controls Overlay for Concert */}
        {livePost?.isConcert && (
            <div className="absolute right-6 top-24 flex flex-col space-y-4">
                <button 
                    onClick={() => setStageEffects(!stageEffects)}
                    className={`p-3 rounded-full backdrop-blur-md border border-white/20 transition-all duration-300 ${stageEffects ? 'bg-brand-secondary text-white shadow-lg shadow-purple-500/50' : 'bg-black/40 text-gray-300 hover:bg-black/60'}`}
                    title="Toggle Stage FX"
                >
                    <PaintBrushIcon className="w-6 h-6" />
                </button>
                 <button 
                    onClick={() => setAudioEnhanced(!audioEnhanced)}
                    className={`p-3 rounded-full backdrop-blur-md border border-white/20 transition-all duration-300 ${audioEnhanced ? 'bg-green-500 text-white shadow-lg shadow-green-500/50' : 'bg-black/40 text-gray-300 hover:bg-black/60'}`}
                    title="Enhance Audio"
                >
                    <MicIcon className="w-6 h-6" />
                </button>
                <button 
                    className="p-3 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-gray-300 hover:bg-black/60 transition-all"
                    title="Crowd Cam (Mock)"
                >
                    <CameraIcon className="w-6 h-6" />
                </button>
            </div>
        )}
        
        {/* Chat & Interaction Area */}
        <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex items-end p-6 space-x-6">
            
            {/* Chat Stream */}
            <div className="w-1/3 h-full flex flex-col justify-end">
                <div ref={commentsContainerRef} className="overflow-y-auto space-y-2 no-scrollbar max-h-48 mb-3 mask-gradient-to-t">
                    {livePost?.comments.map((comment: Comment) => {
                        const isFeatured = livePost.isConcert && livePost.featuredSingerId === comment.author.id;
                        return (
                            <div key={comment.id} className={`p-2 rounded-lg text-sm animate-fade-in transition-all ${isFeatured ? 'bg-brand-secondary/40 border border-brand-secondary/50' : 'bg-black/40'}`}>
                                <span className="font-bold text-brand-secondary drop-shadow-sm">{comment.author.firstName}: </span>
                                <span className="text-white drop-shadow-sm">{comment.content}</span>
                            </div>
                        )
                    })}
                </div>
                {/* Input */}
                <div className="flex items-center space-x-2 bg-black/40 backdrop-blur-md p-1 rounded-full border border-white/10">
                    <input 
                        type="text" 
                        value={commentText} 
                        onChange={(e) => setCommentText(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendComment()}
                        placeholder="Say something..."
                        className="flex-1 bg-transparent text-white p-2 pl-4 focus:outline-none text-sm placeholder-gray-400"
                    />
                    <button 
                        onClick={() => livePost && onOpenGiftModal({ type: 'live', postId: livePost.id, recipientName: `${livePost.author.firstName} ${livePost.author.lastName}`})}
                        className="bg-yellow-500 hover:bg-yellow-400 text-white p-2 rounded-full transition-colors shadow-lg shadow-yellow-500/30"
                        aria-label="Send gift"
                    >
                        <GiftIcon className="w-4 h-4"/>
                    </button>
                    <button 
                        onClick={handleSendComment}
                        className="bg-brand-primary hover:bg-brand-primary/80 text-white p-2 rounded-full transition-colors shadow-lg"
                        aria-label="Send comment"
                    >
                        <SendIcon className="w-4 h-4"/>
                    </button>
                </div>
            </div>

            {/* Analytics & Core Values Panel */}
            <div className="w-1/3 h-full flex items-end">
                 <div className="w-full bg-black/50 backdrop-blur-md p-4 rounded-xl border border-white/10 space-y-3">
                    <h3 className="font-bold text-lg text-white border-b border-white/10 pb-2">Live Analytics</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-gray-400">Total M Earned</p>
                            <p className="font-bold text-brand-secondary flex items-center text-lg"><MIcon className="w-5 h-5 mr-1"/> {earnedM.toLocaleString()}</p>
                        </div>
                         {livePost?.isConcert && (
                             <div>
                                <p className="text-xs text-gray-400">Ticket Sales</p>
                                <p className="font-bold text-green-400 flex items-center text-lg"><MIcon className="w-5 h-5 mr-1"/> {ticketSales.toLocaleString()}</p>
                            </div>
                         )}
                        <div>
                            <p className="text-xs text-gray-400">Donations</p>
                            <p className="font-bold text-yellow-300 flex items-center"><GiftIcon className="w-4 h-4 mr-1"/> {livePost?.liveStreamAnalytics?.totalDonations.toLocaleString() || 0}</p>
                        </div>
                         <div>
                            <p className="text-xs text-gray-400">New Followers</p>
                            <p className="font-bold text-white">+{livePost?.liveStreamAnalytics?.newFollowers.toLocaleString() || 0}</p>
                        </div>
                    </div>
                 </div>
            </div>

            {/* Stage Management & Controls */}
            <div className="w-1/3 h-full flex flex-col justify-end space-y-4">
                 {livePost?.isConcert && livePost.author.id === currentUser.id && (
                    <div className="flex-1 bg-black/50 backdrop-blur-md p-4 rounded-xl border border-white/10 overflow-hidden flex flex-col">
                        <h3 className="font-bold text-sm text-white border-b border-white/10 pb-2 mb-2 flex items-center">
                            <UsersIcon className="w-4 h-4 mr-2" /> Stage Management
                        </h3>
                        <div className="overflow-y-auto space-y-2 no-scrollbar flex-1">
                            {viewers.map(viewer => {
                                const isFeatured = livePost.featuredSingerId === viewer.id;
                                return (
                                    <div key={viewer.id} className={`flex items-center justify-between p-2 rounded-lg transition-all ${isFeatured ? 'bg-gradient-to-r from-green-900/50 to-transparent border-l-2 border-green-500' : 'hover:bg-white/5'}`}>
                                        <div className="flex items-center space-x-2 overflow-hidden">
                                            <img src={viewer.avatar} alt={viewer.firstName} className="w-8 h-8 rounded-full flex-shrink-0 border border-white/20"/>
                                            <p className="text-sm text-white truncate">{viewer.firstName}</p>
                                        </div>
                                        <button 
                                            onClick={() => onSetFeaturedSinger(livePost.id, isFeatured ? null : viewer.id)}
                                            className={`text-xs font-bold py-1 px-3 rounded-full transition-all shadow-lg ${isFeatured ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-brand-primary hover:bg-indigo-600 text-white'}`}
                                        >
                                            {isFeatured ? 'Remove' : 'Feature'}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
                
                <button 
                    onClick={handleEndStream}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition duration-300 text-lg shadow-lg shadow-red-600/30 border border-red-500/50"
                >
                    End Live
                </button>
            </div>

        </div>

      </div>
      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; } .mask-gradient-to-t { mask-image: linear-gradient(to bottom, transparent, black 10%); }`}</style>
    </div>
  );
};

export default LiveStreamModal;
