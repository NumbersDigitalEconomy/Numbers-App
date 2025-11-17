
import React, { useState } from 'react';
import { LiveIcon } from './icons';

interface CreatePostProps {
  onGoLive: () => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ onGoLive }) => {
  const [postText, setPostText] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would dispatch an action to create a post
    alert('Post creation is not implemented in this demo.');
    setPostText('');
    setFile(null);
  };

  return (
    <div className="bg-brand-surface p-4 rounded-lg mb-6 shadow-lg">
      <form onSubmit={handleSubmit}>
        <textarea
          className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary resize-none"
          rows={3}
          placeholder="What's on your mind?"
          value={postText}
          onChange={(e) => setPostText(e.target.value)}
        ></textarea>
        <div className="mt-3 flex justify-between items-center">
          <div>
            <label htmlFor="file-upload" className="cursor-pointer text-brand-secondary hover:text-indigo-400 font-medium">
              Attach Image/Video
            </label>
            <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*,video/*" />
            {file && <span className="ml-3 text-sm text-brand-text-secondary">{file.name}</span>}
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onGoLive}
              className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-full transition duration-300"
            >
              <LiveIcon />
              <span>Go Live</span>
            </button>
            <button type="submit" className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">
              Post
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;