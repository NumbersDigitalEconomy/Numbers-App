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
      const constraints = {
        video: {
          width: { ideal: 3840 },
          height: { ideal: 2160 }
        }
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowCamera(true);
      setNewAvatar(null);
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access your camera. Please check permissions.");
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
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-start z-50 pt-20">
      <div className="bg-brand-surface p-8 rounded-lg shadow-2xl w-full max-w-lg relative animate-fade-in">
        <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white">
          <CloseIcon className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold mb-6 text-center text-brand-secondary">Edit Profile Picture</h2>
        
        <div className="flex flex-col items-center">
            {showCamera ? (
                <div className="w-full bg-black rounded-md overflow-hidden">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-auto" />
                </div>
            ) : (
                <img src={newAvatar || currentAvatar} alt="Profile Avatar" className="w-48 h-48 rounded-full object-cover border-4 border-brand-secondary" />
            )}
        </div>

        {showCamera ? (
            <div className="mt-6 flex justify-center space-x-4">
                <button onClick={handleCapture} className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">Capture</button>
                <button onClick={() => setShowCamera(false)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">Cancel</button>
            </div>
        ) : (
            <>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button onClick={() => fileInputRef.current?.click()} className="w-full bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-3 px-4 rounded-md transition duration-300">Upload Picture</button>
                    <button onClick={startCamera} className="w-full bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-3 px-4 rounded-md transition duration-300 flex items-center justify-center space-x-2">
                        <CameraIcon className="w-5 h-5" />
                        <span>Take Photo</span>
                    </button>
                </div>
                <div className="mt-4">
                     <button onClick={handleRemove} className="w-full bg-red-600/20 hover:bg-red-600/40 text-red-400 font-bold py-3 px-4 rounded-md transition duration-300">Remove Picture</button>
                </div>
                {newAvatar && (
                    <div className="mt-8 flex justify-end space-x-4">
                         <button onClick={() => setNewAvatar(null)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">Cancel</button>
                         <button onClick={handleSave} className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">Save</button>
                    </div>
                )}
            </>
        )}

        <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/png, image/jpeg, image/gif"
        />
      </div>
    </div>
  );
};

export default EditProfilePictureModal;
