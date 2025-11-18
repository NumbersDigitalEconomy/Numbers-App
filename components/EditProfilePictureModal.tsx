
import React, { useState, useRef, useEffect } from 'react';
import { CameraIcon, CloseIcon } from './icons';

interface EditProfilePictureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (avatarDataUrl: string) => void;
  currentAvatar: string;
}

const EditProfilePictureModal: React.FC<EditProfilePictureModalProps> = ({ isOpen, onClose, onSave, currentAvatar }) => {
  const [newAvatar, setNewAvatar] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    // Reset state when modal opens or closes
    if (!isOpen) {
      setNewAvatar(null);
      setShowCamera(false);
      // Stop camera stream if it's running
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }
  }, [isOpen]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setNewAvatar(reader.result);
          setShowCamera(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      let stream: MediaStream;
      try {
        // Try ideal constraints first to get a good aspect ratio/resolution
        const constraints = {
            video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" }
        };
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err) {
        console.warn("Preferred camera constraints failed, retrying with defaults...", err);
        // Fallback to basic constraints which are much less likely to fail on varied hardware
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowCamera(true);
      setNewAvatar(null);
    } catch (err) {
      console.error("Error accessing camera:", err instanceof Error ? err.message : err);
      alert("Could not access your camera. Please check permissions and ensure no other app is using it. Error: " + (err instanceof Error ? err.message : String(err)));
    }
  };
  
  const handleCapture = () => {
    if (videoRef.current) {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/png');
            setNewAvatar(dataUrl);
            setShowCamera(false);
            // Stop the stream after capture
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
        }
    }
  };
  
  const handleSave = () => {
    if (newAvatar) {
        onSave(newAvatar);
    }
  };
  
  const handleRemove = () => {
      if(window.confirm("Are you sure you want to remove your profile picture?")) {
        // Mock a default avatar URL
        onSave(`https://picsum.photos/id/1005/200/200`);
      }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className="bg-brand-surface p-6 rounded-lg shadow-2xl w-full max-w-lg relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white">
          <CloseIcon className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold mb-4">Edit Profile Picture</h2>
        
        <div className="flex justify-center items-center mb-4 min-h-[200px]">
          {showCamera ? (
            <video ref={videoRef} autoPlay playsInline className="w-full h-auto rounded-lg" />
          ) : (
            <img src={newAvatar || currentAvatar} alt="Profile preview" className="w-48 h-48 rounded-full object-cover border-4 border-brand-secondary" />
          )}
        </div>
        
        {showCamera ? (
          <div className="flex justify-center">
            <button onClick={handleCapture} className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full">
              Capture Photo
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <button onClick={() => fileInputRef.current?.click()} className="w-full bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-2 px-4 rounded-lg">
              Upload a Photo
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            <button onClick={startCamera} className="w-full bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center space-x-2">
              <CameraIcon className="w-5 h-5" />
              <span>Use Camera</span>
            </button>
            <button onClick={handleRemove} className="w-full bg-red-600/20 hover:bg-red-600/40 text-red-400 font-bold py-2 px-4 rounded-lg">
              Remove Current Photo
            </button>
          </div>
        )}

        <div className="mt-6 flex justify-end space-x-2">
          <button onClick={onClose} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-full">
            Cancel
          </button>
          <button onClick={handleSave} disabled={!newAvatar} className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-full disabled:bg-gray-500 disabled:cursor-not-allowed">
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProfilePictureModal;
