
import React, { useState, useEffect, useRef } from 'react';
import { Post, PostType, User } from '../types';
import { LikeIcon, CommentIcon, ShareIcon, DmIcon, MoreOptionsIcon, GiftIcon } from './icons';
import CommentSection from './CommentSection';
import DMModal from './DMModal';

interface PostCardProps {
  post: Post;
  currentUser: User;
  isFollowing: boolean;
  onInteraction: (authorId: string, cost: number, postId: string) => boolean;
  onVideoWatch: (authorId: string, watchTime: number, postId: string) => void;
  onPaidFollow: (authorId: string) => void;
  onShare: (postId: string, authorId: string) => void;
  onSendDm: (authorId: string, postId: string, cost: number) => boolean;
  onNegotiate: (author: User) => void;
  onReportPost: (postId: string) => void;
  onReportComment: (postId: string, commentId: string) => void;
  onReportUser: (userId: string) => void;
  onUpdatePost: (postId: string, newContentOrCaption: string) => void;
  onUpdateComment: (postId: string, commentId: string, newContent: string) => void;
  onBlockUser: (userId: string) => void;
  onOpenGiftModal: (target: { type: 'post' | 'comment'; postId: string; commentId?: string; recipientName: string; }) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, currentUser, isFollowing, onInteraction, onVideoWatch, onPaidFollow, onShare, onSendDm, onNegotiate, onReportPost, onReportComment, onReportUser, onUpdatePost, onUpdateComment, onBlockUser, onOpenGiftModal }) => {
  const [showComments, setShowComments] = useState(false);
  const [isDmModalOpen, setIsDmModalOpen] = useState(false);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(
    post.type === PostType.TEXT ? post.content : post.caption || ''
  );
  const optionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // FIX: Changed NodeJS.Timeout to number as setInterval in the browser returns a number.
    let interval: number | undefined;
    if (post.type === PostType.VIDEO && !post.author.isSuspended) {
      interval = setInterval(() => {
        onVideoWatch(post.author.id, 1, post.id);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.type, post.author.id, post.id, onVideoWatch, post.author.isSuspended]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (optionsRef.current && !optionsRef.current.contains(event.target as Node)) {
            setIsOptionsOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [optionsRef]);

  useEffect(() => {
    if (!isEditing) {
        setEditedContent(post.type === PostType.TEXT ? post.content : post.caption || '');
    }
  }, [isEditing, post.content, post.caption, post.type]);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleInteraction = (cost: number) => {
    return onInteraction(post.author.id, cost, post.id);
  };
  
  const handleGenericInteraction = () => {
    handleInteraction(60)
  };
  
  const handleShareClick = () => {
      onShare(post.id, post.author.id);
  }

  const handleSendDm = (message: string, cost: number) => {
    if (onSendDm(post.author.id, post.id, cost)) {
        alert(`Message sent to ${post.author.firstName} ${post.author.lastName}!`);
    }
  };

  const handleSavePost = () => {
    onUpdatePost(post.id, editedContent);
    setIsEditing(false);
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
  }

  if (post.author.isSuspended) {
    return (
      <div id={`post-${post.id}`}>
        <div className="bg-brand-surface rounded-lg shadow-lg mb-6 p-5 text-center">
          <p className="text-brand-text-secondary">This content is unavailable.</p>
          <p className="text-sm text-gray-500">The account that created this post has been temporarily suspended.</p>
        </div>
      </div>
    );
  }

  if (post.type === PostType.LIVE) {
    return (
        <div id={`post-${post.id}`} className="bg-brand-surface rounded-lg shadow-lg mb-6 overflow-hidden border-2 border-red-500">
            <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                        <div className="relative mr-4">
                            <img src={post.author.avatar} alt={`${post.author.firstName} ${post.author.lastName}`} className="w-12 h-12 rounded-full object-cover" />
                            <span className="absolute bottom-0 right-0 block h-3.5 w-3.5 rounded-full bg-red-500 border-2 border-brand-surface"></span>
                        </div>
                        <div>
                            <p className="font-bold">{post.author.firstName} ${post.author.lastName}</p>
                            <p className="text-sm text-brand-text-secondary">{post.timestamp}</p>
                        </div>
                    </div>
                    <div className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        LIVE
                    </div>
                </div>
                <div className="text-center py-8 bg-brand-surface-light rounded-lg animate-pulse">
                    <p className="text-lg font-semibold">{post.author.firstName} {post.author.lastName} is currently live!</p>
                    <p className="text-brand-text-secondary mt-2">Share this stream to earn 40% of the M-points generated from your followers!</p>
                    <p className="mt-4 font-bold text-lg">{post.views.toLocaleString()} watching now</p>
                </div>
            </div>
            <div className="border-t border-brand-surface-light flex justify-around p-2">
                <button disabled className="flex items-center space-x-2 p-2 rounded-md w-full justify-center text-gray-500 cursor-not-allowed" aria-label="Like is disabled for live streams">
                    <LikeIcon /> <span>{post.likes}</span>
                </button>
                <button disabled className="flex items-center space-x-2 p-2 rounded-md w-full justify-center text-gray-500 cursor-not-allowed" aria-label="Comments are disabled for live streams">
                    <CommentIcon /> <span>{post.comments.length}</span>
                </button>
                <button onClick={handleShareClick} className="flex items-center space-x-2 hover:bg-brand-surface-light p-2 rounded-md transition-colors w-full justify-center" aria-label="Share this live stream">
                    <ShareIcon /> <span>{post.shares}</span>
                </button>
                <button disabled className="flex items-center space-x-2 p-2 rounded-md w-full justify-center text-gray-500 cursor-not-allowed" aria-label="DM is disabled for live streams">
                    <DmIcon /> <span>{post.dms}</span>
                </button>
            </div>
        </div>
    );
  }

  return (
    <div id={`post-${post.id}`}>
      <div className="bg-brand-surface rounded-lg shadow-lg mb-6 overflow-hidden">
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                  <img src={post.author.avatar} alt={`${post.author.firstName} ${post.author.lastName}`} className="w-12 h-12 rounded-full mr-4 object-cover" />
                  <div>
                      <p className="font-bold">{post.author.firstName} {post.author.lastName}</p>
                      <p className="text-sm text-brand-text-secondary">{post.timestamp}</p>
                  </div>
              </div>
              <div className="flex items-center space-x-2">
                {post.author.id !== currentUser.id && (
                  isFollowing ? (
                      <button disabled className="bg-brand-surface-light text-brand-text-secondary font-bold py-2 px-4 rounded-full text-sm cursor-not-allowed">
                          Following
                      </button>
                  ) : (
                      <button onClick={() => onNegotiate(post.author)} className="bg-brand-secondary hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-full transition duration-300 text-sm">
                          Offer M to Follow
                      </button>
                  )
                )}
                <div ref={optionsRef} className="relative">
                    <button onClick={() => setIsOptionsOpen(!isOptionsOpen)} className="text-brand-text-secondary hover:text-white p-2 rounded-full hover:bg-brand-surface-light">
                        <MoreOptionsIcon className="w-5 h-5" />
                    </button>
                    {isOptionsOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-brand-surface-light rounded-md shadow-lg z-10">
                            {post.author.id === currentUser.id && (
                                <button
                                    onClick={() => { setIsEditing(true); setIsOptionsOpen(false); }}
                                    className="block w-full text-left px-4 py-2 text-sm text-brand-text-primary hover:bg-brand-surface"
                                >
                                    Edit Post
                                </button>
                            )}
                            <button
                                onClick={() => { onReportPost(post.id); setIsOptionsOpen(false); }}
                                className="block w-full text-left px-4 py-2 text-sm text-brand-text-primary hover:bg-brand-surface"
                            >
                                Report Post
                            </button>
                            {post.author.id !== currentUser.id && (
                                <>
                                <button
                                     onClick={() => { onReportUser(post.author.id); setIsOptionsOpen(false); }}
                                     className="block w-full text-left px-4 py-2 text-sm text-brand-text-primary hover:bg-brand-surface"
                                 >
                                     Report @{post.author.firstName}
                                 </button>
                                 <button
                                     onClick={() => { onBlockUser(post.author.id); setIsOptionsOpen(false); }}
                                     className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-brand-surface"
                                 >
                                     Block @{post.author.firstName}
                                 </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
              </div>
          </div>
          
          {isEditing ? (
            <div className="mb-4">
                <textarea
                    value={editedContent}
                    onChange={(e) => setEditedContent(e.target.value)}
                    className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary resize-y"
                    rows={post.type === PostType.TEXT ? 5 : 3}
                    aria-label={post.type === PostType.TEXT ? "Edit post content" : "Edit post caption"}
                />
                <div className="mt-2 flex justify-end space-x-2">
                    <button onClick={handleCancelEdit} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-full transition duration-300 text-sm">Cancel</button>
                    <button onClick={handleSavePost} className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-full transition duration-300 text-sm">Save</button>
                </div>
            </div>
          ) : (
             <>
                {post.type === PostType.TEXT && <p className="text-brand-text-primary mb-4 whitespace-pre-wrap">{post.content}</p>}
                {post.type === PostType.IMAGE && <img src={post.content} alt="Post content" className="rounded-lg w-full object-cover max-h-96" />}
                {post.type === PostType.VIDEO && <video src={post.content} controls className="rounded-lg w-full"></video>}
                {(post.type === PostType.IMAGE || post.type === PostType.VIDEO) && post.caption && (
                    <p className="text-brand-text-primary my-4 whitespace-pre-wrap">{post.caption}</p>
                )}
             </>
          )}

          <div className="flex justify-between items-center text-sm text-brand-text-secondary mt-4">
            <div>{post.views.toLocaleString()} Views</div>
            {post.type === PostType.VIDEO && post.author.id === currentUser.id && <div>Watch Time: {formatTime(post.watchTime)}</div>}
            {post.author.id === currentUser.id && (
              <div>Funds: <span className="text-green-400">${post.fundsGenerated.toFixed(2)}</span></div>
            )}
          </div>
        </div>

        <div className="border-t border-brand-surface-light flex justify-around p-2">
          <button onClick={handleGenericInteraction} className="flex items-center space-x-2 hover:bg-brand-surface-light p-2 rounded-md transition-colors w-full justify-center">
            <LikeIcon /> <span>{post.likes}</span>
          </button>
          <button onClick={() => setShowComments(!showComments)} className="flex items-center space-x-2 hover:bg-brand-surface-light p-2 rounded-md transition-colors w-full justify-center">
            <CommentIcon /> <span>{post.comments.length}</span>
          </button>
          <button onClick={handleShareClick} className="flex items-center space-x-2 hover:bg-brand-surface-light p-2 rounded-md transition-colors w-full justify-center">
            <ShareIcon /> <span>{post.shares}</span>
          </button>
          <button onClick={() => onOpenGiftModal({type: 'post', postId: post.id, recipientName: `${post.author.firstName} ${post.author.lastName}`})} className="flex items-center space-x-2 hover:bg-brand-surface-light p-2 rounded-md transition-colors w-full justify-center">
            <GiftIcon /> <span>{post.gifts?.length || 0}</span>
          </button>
          <button onClick={() => setIsDmModalOpen(true)} className="flex items-center space-x-2 hover:bg-brand-surface-light p-2 rounded-md transition-colors w-full justify-center">
            <DmIcon /> <span>{post.dms}</span>
          </button>
        </div>

        {showComments && <div className="p-5"><CommentSection postId={post.id} comments={post.comments} currentUser={currentUser} onInteraction={(cost) => handleInteraction(cost)} onReportComment={onReportComment} onReportUser={onReportUser} onUpdateComment={onUpdateComment} onBlockUser={onBlockUser} onOpenGiftModal={onOpenGiftModal} /></div>}
      </div>
      <DMModal
        isOpen={isDmModalOpen}
        onClose={() => setIsDmModalOpen(false)}
        recipient={post.author}
        currentUser={currentUser}
        onSend={handleSendDm}
      />
    </div>
  );
};

export default PostCard;
