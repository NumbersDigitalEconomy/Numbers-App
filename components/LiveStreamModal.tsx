import React, { useEffect, useRef, useState } from 'react';
import { Post } from '../types';
import { MIcon, ViewersIcon, GiftIcon } from './icons';

interface LiveStreamModalProps {
  isOpen: boolean;
  onEnd: (recordedVideoUrl: string) => void;
  livePost: Post | null;
  earnedM: number;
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


const LiveStreamModal: React.FC<LiveStreamModalProps> = ({ isOpen, onEnd, livePost, earnedM }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [duration, setDuration] = useState(0);

  const [donationNotifs, setDonationNotifs] = useState<Array<{ id: number, from: string, amount: number }>>([]);
  const prevDonationsLength = useRef(0);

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
          const constraints = {
            video: {
              width: { ideal: 3840 },
              height: { ideal: 2160 },
              frameRate: { ideal: 30 }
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
          console.error("Error accessing camera/mic:", err);
          alert("Could not access camera/mic. Please check permissions and try again.");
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
        
        {/* Analytics Panel */}
        <div className="absolute bottom-20 left-4 right-4 sm:left-auto sm:right-4 sm:w-72 bg-black/50 backdrop-blur-sm p-4 rounded-lg space-y-3">
          <h3 className="font-bold text-lg border-b border-white/20 pb-2">Live Analytics</h3>
          <div className="flex justify-between items-center text-sm">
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
    </div>
  );
};

export default LiveStreamModal;