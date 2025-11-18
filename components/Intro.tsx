import React, { useEffect, useRef, useState } from 'react';

interface IntroProps {
  onFinish: () => void;
}

const Intro: React.FC<IntroProps> = ({ onFinish }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [interactionNeeded, setInteractionNeeded] = useState(false);

  useEffect(() => {
    // Start fading out before the end of the intro
    const timer = setTimeout(() => {
      if (containerRef.current) {
        containerRef.current.classList.remove('animate-fade-in');
        containerRef.current.classList.add('animate-fade-out');
      }
      // Wait for the fade-out animation (500ms) to complete before finishing
      setTimeout(onFinish, 500);
    }, 4500); // Start fade-out at 4.5s

    const playMedia = async () => {
      // Muted video should autoplay in most browsers
      try {
        await videoRef.current?.play();
      } catch (e) {
        const error = e as DOMException;
        // Handle cases where even muted video autoplay is blocked
        if (error.name === 'NotAllowedError') {
          setInteractionNeeded(true);
        } else if (error.name !== 'AbortError') {
          console.error("Video autoplay failed:", e instanceof Error ? e.message : e);
        }
      }

      // Audio requires user interaction in most browsers
      try {
        await audioRef.current?.play();
      } catch (e) {
        const error = e as DOMException;
        // This is an expected error if the browser blocks autoplay
        if (error.name === 'NotAllowedError') {
          setInteractionNeeded(true);
        } else if (error.name !== 'AbortError') {
          // Log other unexpected errors
          console.error("Audio autoplay failed:", e instanceof Error ? e.message : e);
        }
      }
    };

    playMedia();
    
    const videoEl = videoRef.current;
    const audioEl = audioRef.current;

    return () => {
      clearTimeout(timer);
      // Clean up media elements on unmount to prevent errors
      if (videoEl) {
        videoEl.pause();
      }
      if (audioEl) {
        audioEl.pause();
      }
    };
  }, [onFinish]);

  const handleUserInteraction = () => {
    if (interactionNeeded) {
      // Once the user clicks, we can try playing both again.
      const playPromiseVideo = videoRef.current?.play();
      const playPromiseAudio = audioRef.current?.play();

      if (playPromiseVideo !== undefined) {
        playPromiseVideo.catch(e => {
            if ((e as DOMException).name !== 'AbortError') {
                console.error("Video play failed after interaction:", e instanceof Error ? e.message : e)
            }
        });
      }
      if (playPromiseAudio !== undefined) {
        playPromiseAudio.catch(e => {
             if ((e as DOMException).name !== 'AbortError') {
                console.error("Audio play failed after interaction:", e instanceof Error ? e.message : e)
            }
        });
      }
      setInteractionNeeded(false);
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={handleUserInteraction}
      className="fixed inset-0 bg-black flex justify-center items-center z-[200] animate-fade-in cursor-pointer"
    >
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        className="w-full h-full object-cover"
        aria-label="Application intro video"
      >
        <source src="https://cdn.pixabay.com/video/2023/10/10/183344-873233824_large.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      <audio
        ref={audioRef}
      >
        <source src="https://cdn.pixabay.com/audio/2022/10/20/audio_82823b19b6.mp3" type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>
      {interactionNeeded && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <p className="text-white text-xl font-semibold animate-pulse">Click to begin</p>
        </div>
      )}
    </div>
  );
};

export default Intro;