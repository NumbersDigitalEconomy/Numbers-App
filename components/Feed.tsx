import React, { useEffect, useRef } from 'react';
import { Post, User } from '../types';
import PostCard from './PostCard';
import CreatePost from './CreatePost';
import StatusUpdates from './StatusUpdates';

interface FeedProps {
  posts: Post[];
  currentUser: User;
  followingIds: Set<string>;
  onInteraction: (authorId: string, cost: number, postId: string) => boolean;
  onVideoWatch: (authorId: string, watchTime: number, postId: string) => void;
  onPaidFollow: (authorId: string) => void;
  onShare: (postId: string, authorId: string) => void;
  onSendDm: (authorId: string, postId: string, cost: number) => boolean;
  onGoLive: (isConcert: boolean) => void;
  onNegotiate: (author: User) => void;
  onReportPost: (postId: string) => void;
  onReportComment: (postId: string, commentId: string) => void;
  onReportUser: (userId: string) => void;
  onUpdatePost: (postId: string, newContentOrCaption: string) => void;
  onUpdateComment: (postId: string, commentId: string, newContent: string) => void;
  loadMorePosts: () => void;
  isLoadingMore: boolean;
  hasMorePosts: boolean;
  onBlockUser: (userId: string) => void;
  followingUsersWithStatuses: User[];
  onViewStatus: (userId: string) => void;
  onOpenGiftModal: (target: { type: 'post' | 'comment'; postId: string; commentId?: string; recipientName: string; }) => void;
}

const Feed: React.FC<FeedProps> = ({ 
    posts, 
    currentUser, 
    followingIds, 
    onInteraction, 
    onVideoWatch, 
    onPaidFollow, 
    onShare, 
    onSendDm, 
    onGoLive, 
    onNegotiate, 
    onReportPost, 
    onReportComment, 
    onReportUser, 
    onUpdatePost, 
    onUpdateComment,
    loadMorePosts,
    isLoadingMore,
    hasMorePosts,
    onBlockUser,
    followingUsersWithStatuses,
    onViewStatus,
    onOpenGiftModal
}) => {
  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
        (entries) => {
            const firstEntry = entries[0];
            if (firstEntry.isIntersecting && hasMorePosts && !isLoadingMore) {
                loadMorePosts();
            }
        },
        { rootMargin: "200px" } // Trigger loading 200px before the element is visible
    );

    const currentLoader = loaderRef.current;
    if (currentLoader) {
        observer.observe(currentLoader);
    }

    return () => {
        if (currentLoader) {
            observer.unobserve(currentLoader);
        }
    };
  }, [hasMorePosts, isLoadingMore, loadMorePosts]);

  return (
    <main className="flex-1 max-w-2xl mx-auto">
      <StatusUpdates 
        currentUser={currentUser}
        followingUsersWithStatuses={followingUsersWithStatuses}
        onViewStatus={onViewStatus}
      />
      <CreatePost onGoLive={onGoLive} />
      {posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          currentUser={currentUser}
          isFollowing={followingIds.has(post.author.id)}
          onInteraction={onInteraction}
          onVideoWatch={onVideoWatch}
          onPaidFollow={onPaidFollow}
          onShare={onShare}
          onSendDm={onSendDm}
          onNegotiate={onNegotiate}
          onReportPost={onReportPost}
          onReportComment={onReportComment}
          onReportUser={onReportUser}
          onUpdatePost={onUpdatePost}
          onUpdateComment={onUpdateComment}
          onBlockUser={onBlockUser}
          onOpenGiftModal={onOpenGiftModal}
        />
      ))}
      <div ref={loaderRef} className="h-10" />
      {isLoadingMore && (
          <div className="text-center p-6">
              <p className="text-brand-text-secondary animate-pulse">Loading more posts...</p>
          </div>
      )}
      {!hasMorePosts && posts.length > 0 && (
          <div className="text-center p-6">
              <p className="text-brand-text-secondary">You've reached the end!</p>
          </div>
      )}
    </main>
  );
};

export default Feed;