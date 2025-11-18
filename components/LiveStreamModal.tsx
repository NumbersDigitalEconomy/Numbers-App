
import React, { useEffect, useRef, useState } from 'react';
import { Post, User, Comment } from '../types';
import { MIcon, ViewersIcon, GiftIcon, SendIcon } from './icons';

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
    <div className="bg-brand-secondary/80 backdrop-blur-sm text-white p-3 rounded-lg shadow-lg flex items-center space-x-3 animate-fade-in-slide-up">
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


  useEffect(() => {
    if (isOpen) {
      const startStream = async () => {
        try {
          // Use ideal constraints to prevent "Could not start video source" errors
          // caused by the browser attempting to use unsupported high resolutions.
          const constraints = {
            video: { 
                width: { ideal: 640 }, 
                height: { ideal: 480 },
                facingMode: "user"
            },
            audio: true
          };
          const stream = await navigator.mediaDevices.getUserMedia(constraints);
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          // Start recording
          mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'video/webm' });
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
    <div className="fixed inset-0 bg-black bg-opacity-90 flex flex-col justify-center items-center z-[100]" role="dialog" aria-modal="true" aria-labelledby="live-stream-title">
      <div className="relative w-full max-w-4xl aspect-video bg-black rounded-lg overflow-hidden shadow-2xl">
        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" aria-label="Live video stream"></video>
        
        {/* Header Info */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/60 to-transparent">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-4">
              <span className="bg-red-600 text-white font-bold py-1 px-3 rounded-md animate-pulse" id="live-stream-title">LIVE</span>
              {livePost?.isConcert && <span className="bg-purple-600 text-white font-bold py-1 px-3 rounded-md">CONCERT</span>}
              <span className="bg-black bg-opacity-50 text-white font-mono py-1 px-3 rounded-md">{formatTime(duration)}</span>
            </div>
            <div className="flex items-center space-x-4">
               <div className="bg-black bg-opacity-50 text-white py-1 px-3 rounded-md flex items-center space-x-2">
                    <ViewersIcon className="w-5 h-5" />
                    <span className="font-bold" aria-label="Current viewers">{livePost?.views.toLocaleString() || 0}</span>
               </div>
            </div>
          </div>
        </div>

        {/* Donation Notifications */}
        <div className="absolute top-20 left-4 w-64 space-y-2">
            {donationNotifs.map(notif => (
                <DonationToast key={notif.id} from={notif.from} amount={notif.amount} />
            ))}
        </div>
        
        <div className="absolute bottom-20 left-4 w-full max-w-sm h-1/2 flex flex-col">
            {/* Comments Display */}
            <div ref={commentsContainerRef} className="flex-1 overflow-y-auto p-2 space-y-2 no-scrollbar">
                {livePost?.comments.map((comment: Comment) => {
                    const isFeatured = livePost.isConcert && livePost.featuredSingerId === comment.author.id;
                    return (
                         <div key={comment.id} className={`bg-black/40 backdrop-blur-sm p-2 rounded-lg text-sm animate-fade-in transition-all border-2 ${isFeatured ? 'border-green-400 shadow-lg' : 'border-transparent'}`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <span className="font-bold text-brand-secondary">{comment.author.firstName}: </span>
                                    <span className="text-white">{comment.content}</span>
                                </div>
                                {livePost.isConcert && livePost.author.id === currentUser.id && (
                                    <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                                        <MicVolumeIcon volume={isFeatured ? 'high' : 'low'} />
                                        <button 
                                            onClick={() => onSetFeaturedSinger(livePost.id, isFeatured ? null : comment.author.id)}
                                            className={`text-xs font-bold py-1 px-2 rounded-full transition-colors ${isFeatured ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-gray-500 hover:bg-gray-600 text-white'}`}
                                        >
                                            {isFeatured ? 'Featured' : 'Feature'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

             {/* Comment Input */}
            <div className="p-2 flex items-center space-x-2">
                <input 
                    type="text" 
                    value={commentText} 
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendComment()}
                    placeholder="Say something..."
                    className="flex-1 bg-black/50 text-white p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm"
                />
                <button 
                    onClick={() => livePost && onOpenGiftModal({ type: 'live', postId: livePost.id, recipientName: `${livePost.author.firstName} ${livePost.author.lastName}`})}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white p-2.5 rounded-full transition-colors"
                    aria-label="Send gift"
                >
                    <GiftIcon className="w-5 h-5"/>
                </button>
                <button 
                    onClick={handleSendComment}
                    className="bg-brand-primary hover:bg-indigo-700 text-white p-2.5 rounded-full transition-colors"
                    aria-label="Send comment"
                >
                    <SendIcon className="w-5 h-5"/>
                </button>
            </div>
        </div>

        {/* Analytics & Concert Panel */}
        <div className="absolute bottom-20 left-4 right-4 sm:left-auto sm:right-4 sm:w-72 bg-black/50 backdrop-blur-sm p-4 rounded-lg space-y-3 flex flex-col">
            <div>
              <h3 className="font-bold text-lg border-b border-white/20 pb-2">Live Analytics</h3>
              <div className="flex justify-between items-center text-sm mt-3">
                <span className="text-gray-300">Total M Earned:</span>
                <span className="font-bold flex items-center"><MIcon className="w-4 h-4 mr-1 text-brand-secondary"/> {earnedM.toLocaleString()}</span>
              </div>
               <div className="flex justify-between items-center text-sm">
                <span className="text-gray-300">Total Donations:</span>
                <span className="font-bold flex items-center"><GiftIcon className="w-4 h-4 mr-1 text-yellow-300"/> {livePost?.liveStreamAnalytics?.totalDonations.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-300">Peak Viewers:</span>
                <span className="font-bold">{livePost?.liveStreamAnalytics?.peakViewers.toLocaleString() || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-300">New Followers:</span>
                <span className="font-bold text-green-400">+{livePost?.liveStreamAnalytics?.newFollowers.toLocaleString() || 0}</span>
              </div>
            </div>

             {livePost?.isConcert && livePost.author.id === currentUser.id && (
                <div className="flex-1 flex flex-col min-h-0">
                    <h3 className="font-bold text-lg border-b border-white/20 pb-2 mt-2">Concert Guests ({viewers.length})</h3>
                    <div className="overflow-y-auto space-y-2 pt-2 no-scrollbar">
                        {viewers.map(viewer => {
                            const isFeatured = livePost.featuredSingerId === viewer.id;
                            return (
                                <div key={viewer.id} className={`flex items-center justify-between p-2 rounded-md transition-all ${isFeatured ? 'bg-green-500/20' : ''}`}>
                                    <div className="flex items-center space-x-2 overflow-hidden">
                                        <img src={viewer.avatar} alt={viewer.firstName} className="w-8 h-8 rounded-full flex-shrink-0"/>
                                        <p className="text-sm truncate">{viewer.firstName} {viewer.lastName}</p>
                                    </div>
                                    <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                                        <MicVolumeIcon volume={isFeatured ? 'high' : 'low'} />
                                        <button 
                                            onClick={() => onSetFeaturedSinger(livePost.id, isFeatured ? null : viewer.id)}
                                            className={`text-xs font-bold py-1 px-2 rounded-full transition-colors ${isFeatured ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-gray-500 hover:bg-gray-600 text-white'}`}
                                        >
                                            {isFeatured ? 'Featured' : 'Feature'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>

        {/* End Button */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
            <button 
                onClick={handleEndStream}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-full transition duration-300 text-lg shadow-lg focus:outline-none focus:ring-4 focus:ring-red-400"
                aria-label="End live stream"
            >
                End Live
            </button>
        </div>
      </div>
      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
    </div>
  );
};

export default LiveStreamModal;
