

import React, { useState, useRef, useEffect } from 'react';
import { Comment, CommentType, User } from '../types';
import { LikeIcon, VideoIcon, MicIcon, MoreOptionsIcon, SendIcon, GiftIcon } from './icons';

interface CommentSectionProps {
  postId: string;
  comments: Comment[];
  currentUser: User;
  onInteraction: (cost: number) => boolean;
  onReportComment: (postId: string, commentId: string) => void;
  onReportUser: (userId: string) => void;
  onUpdateComment: (postId: string, commentId: string, newContent: string) => void;
  onBlockUser: (userId: string) => void;
  onAddComment?: (commentText: string) => void;
  onOpenGiftModal: (target: { type: 'comment'; postId: string; commentId: string; recipientName: string; }) => void;
  onLikeComment?: (commentId: string) => void;
  onReplyComment?: (commentId: string, replyText: string) => void;
}

const CommentDisplay: React.FC<{ 
  postId: string;
  comment: Comment;
  currentUser: User; 
  onInteraction: (cost: number) => boolean; 
  level: number,
  onReportComment: (postId: string, commentId: string) => void;
  onReportUser: (userId: string) => void;
  onUpdateComment: (postId: string, commentId: string, newContent: string) => void;
  onBlockUser: (userId: string) => void;
  onOpenGiftModal: (target: { type: 'comment'; postId: string; commentId: string; recipientName: string; }) => void;
  onLikeComment?: (commentId: string) => void;
  onReplyComment?: (commentId: string, replyText: string) => void;
}> = ({ postId, comment, currentUser, onInteraction, level, onReportComment, onReportUser, onUpdateComment, onBlockUser, onOpenGiftModal, onLikeComment, onReplyComment }) => {
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState('');
  const optionsRef = useRef<HTMLDivElement>(null);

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
        setEditedContent(comment.content);
    }
  }, [isEditing, comment.content]);

  const handleLikeComment = () => {
    if (onLikeComment) {
        onLikeComment(comment.id);
    } else {
        if (onInteraction(60)) {
            // In a real app, you'd update state here.
            console.log("Comment liked!");
        }
    }
  };
  
  const handleSaveComment = () => {
    onUpdateComment(postId, comment.id, editedContent);
    setIsEditing(false);
  };
  
  const handleSendReply = () => {
    if (onReplyComment && replyText.trim()) {
        onReplyComment(comment.id, replyText.trim());
        setReplyText('');
        setIsReplying(false);
    }
  };

  const renderContent = () => {
    switch(comment.type) {
      case CommentType.VIDEO:
        return (
          <video src={comment.content} controls className="rounded-lg w-full max-w-xs mt-2" />
        );
      case CommentType.VOICE_NOTE:
        return (
          <audio src={comment.content} controls className="w-full mt-2" />
        );
      case CommentType.TEXT:
      default:
        return (
          <p className="text-brand-text-primary text-sm whitespace-pre-wrap">{comment.content}</p>
        );
    }
  };
  
  const blockedUserIds = currentUser.blockedUserIds || [];
  const visibleReplies = comment.replies.filter(reply => !blockedUserIds.includes(reply.author.id));

  return (
    <div className={`flex items-start space-x-3 ${level > 0 ? 'ml-8' : ''} mt-4`}>
      <img src={comment.author.avatar} alt={`${comment.author.firstName} ${comment.author.lastName}`} className="w-9 h-9 rounded-full object-cover" />
      <div className="flex-1">
        <div className="bg-brand-surface-light rounded-lg p-3">
          <p className="font-semibold text-sm">{comment.author.firstName} {comment.author.lastName}</p>
          {isEditing ? (
             <div className="mt-2">
                <textarea
                    value={editedContent}
                    onChange={(e) => setEditedContent(e.target.value)}
                    className="w-full bg-brand-bg p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary resize-y text-sm"
                    rows={3}
                />
                <div className="mt-1 flex justify-end space-x-2">
                    <button onClick={() => setIsEditing(false)} className="text-xs font-semibold text-brand-text-secondary hover:underline">Cancel</button>
                    <button onClick={handleSaveComment} className="text-xs font-semibold text-brand-primary hover:underline">Save</button>
                </div>
            </div>
          ) : (
            renderContent()
          )}
        </div>
        <div className="flex items-center space-x-4 text-xs text-brand-text-secondary mt-1">
          <button className="hover:underline" onClick={handleLikeComment}>Like</button>
          <button className="hover:underline" onClick={() => setIsReplying(!isReplying)}>Reply</button>
          <button className="hover:underline flex items-center" onClick={() => onOpenGiftModal({type: 'comment', postId, commentId: comment.id, recipientName: `${comment.author.firstName} ${comment.author.lastName}`})}>
              <GiftIcon className="w-3 h-3 mr-1" /> Gift
          </button>
          <div className="flex items-center space-x-1">
            <LikeIcon className="w-3 h-3 text-red-500" />
            <span>{comment.likes}</span>
          </div>
          <div ref={optionsRef} className="relative">
              <button onClick={() => setIsOptionsOpen(!isOptionsOpen)} className="p-1 rounded-full hover:bg-brand-surface-light">
                  <MoreOptionsIcon className="w-4 h-4" />
              </button>
              {isOptionsOpen && (
                  <div className="absolute left-0 bottom-full mb-2 w-48 bg-brand-surface rounded-md shadow-lg z-10">
                      {comment.author.id === currentUser.id && comment.type === CommentType.TEXT && (
                        <button
                            onClick={() => { setIsEditing(true); setIsOptionsOpen(false); }}
                            className="block w-full text-left px-4 py-2 text-sm text-brand-text-primary hover:bg-brand-surface-light"
                        >
                            Edit Comment
                        </button>
                      )}
                      <button
                          onClick={() => { onReportComment(postId, comment.id); setIsOptionsOpen(false); }}
                          className="block w-full text-left px-4 py-2 text-sm text-brand-text-primary hover:bg-brand-surface-light"
                      >
                          Report Comment
                      </button>
                      {comment.author.id !== currentUser.id && (
                        <>
                        <button
                            onClick={() => { onReportUser(comment.author.id); setIsOptionsOpen(false); }}
                            className="block w-full text-left px-4 py-2 text-sm text-brand-text-primary hover:bg-brand-surface-light"
                        >
                            Report @{comment.author.firstName}
                        </button>
                        <button
                            onClick={() => { onBlockUser(comment.author.id); setIsOptionsOpen(false); }}
                            className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-brand-surface-light"
                        >
                            Block @{comment.author.firstName}
                        </button>
                        </>
                      )}
                  </div>
              )}
          </div>
        </div>
        {isReplying && onReplyComment && (
            <div className="mt-2 flex items-center space-x-2">
                 <input 
                    type="text"
                    placeholder={`Reply to ${comment.author.firstName}...`}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyPress={(e) => { if (e.key === 'Enter') handleSendReply(); }}
                    className="w-full bg-brand-surface-light p-2 rounded-full focus:outline-none text-sm pl-4 pr-10"
                />
                 <button onClick={handleSendReply} className="text-brand-secondary hover:text-brand-primary p-1 rounded-full disabled:text-gray-500" disabled={!replyText.trim()} aria-label="Send reply">
                    <SendIcon className="w-5 h-5" />
                </button>
            </div>
        )}
        {visibleReplies.map(reply => (
          <CommentDisplay key={reply.id} postId={postId} comment={reply} currentUser={currentUser} onInteraction={onInteraction} level={level + 1} onReportComment={onReportComment} onReportUser={onReportUser} onUpdateComment={onUpdateComment} onBlockUser={onBlockUser} onOpenGiftModal={onOpenGiftModal} onLikeComment={onLikeComment} onReplyComment={onReplyComment}/>
        ))}
      </div>
    </div>
  );
};

const CommentSection: React.FC<CommentSectionProps> = ({ postId, comments, currentUser, onInteraction, onReportComment, onReportUser, onUpdateComment, onBlockUser, onAddComment, onOpenGiftModal, onLikeComment, onReplyComment }) => {
  const [newCommentText, setNewCommentText] = useState('');
  
  const handleRecordVideo = () => {
    alert("Video comment recording is not yet implemented. This would open your camera.");
  };

  const handleRecordVoice = () => {
    alert("Voice note recording is not yet implemented. This would open your microphone.");
  };
  
  const handleAddComment = () => {
    if (onAddComment && newCommentText.trim()) {
      onAddComment(newCommentText.trim());
      setNewCommentText('');
    }
  };

  const blockedUserIds = currentUser.blockedUserIds || [];
  const visibleComments = comments.filter(comment => !blockedUserIds.includes(comment.author.id));

  return (
    <div className="mt-4 pt-4 border-t border-brand-surface-light">
      <h4 className="font-semibold mb-2">Comments ({visibleComments.length})</h4>
      {visibleComments.map(comment => (
        <CommentDisplay key={comment.id} postId={postId} comment={comment} currentUser={currentUser} onInteraction={onInteraction} level={0} onReportComment={onReportComment} onReportUser={onReportUser} onUpdateComment={onUpdateComment} onBlockUser={onBlockUser} onOpenGiftModal={onOpenGiftModal} onLikeComment={onLikeComment} onReplyComment={onReplyComment}/>
      ))}
      {onAddComment && (
        <div className="mt-4 flex items-center space-x-3">
            <img src={currentUser.avatar} alt="current user" className="w-9 h-9 rounded-full object-cover"/>
            <div className="relative w-full flex items-center bg-brand-surface-light rounded-full">
                <input 
                    type="text"
                    placeholder="Write a comment..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    onKeyPress={(e) => { if (e.key === 'Enter') handleAddComment(); }}
                    className="w-full bg-transparent p-2 focus:outline-none text-sm pl-4 pr-28"
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-2 space-x-1">
                    <button onClick={handleRecordVideo} className="text-brand-text-secondary hover:text-brand-primary p-1 rounded-full" aria-label="Record video comment">
                        <VideoIcon className="w-5 h-5" />
                    </button>
                    <button onClick={handleRecordVoice} className="text-brand-text-secondary hover:text-brand-primary p-1 rounded-full" aria-label="Record voice note">
                        <MicIcon className="w-5 h-5" />
                    </button>
                     <button onClick={handleAddComment} className="text-brand-secondary hover:text-brand-primary p-1 rounded-full disabled:text-gray-500" disabled={!newCommentText.trim()} aria-label="Send comment">
                        <SendIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default CommentSection;
