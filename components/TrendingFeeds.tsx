
import React from 'react';
import { Post } from '../types';
import { ViewersIcon } from './icons';

interface TrendingFeedsProps {
  posts: Post[];
  onPostClick: (postId: string) => void;
}

const TrendingFeeds: React.FC<TrendingFeedsProps> = ({ posts, onPostClick }) => {
  return (
    <aside className="w-80 p-6 bg-brand-surface rounded-lg sticky top-24">
      <h3 className="text-xl font-bold border-b border-brand-surface-light pb-2 mb-4 text-brand-secondary">
        🔥 Trending Now
      </h3>
      <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
        {posts.length > 0 ? (
          posts.map(post => (
            <div
              key={post.id}
              onClick={() => onPostClick(post.id)}
              className="bg-brand-surface-light p-3 rounded-md cursor-pointer hover:bg-brand-surface-light/80 transition-colors"
            >
              <div className="flex items-center space-x-3 mb-2">
                <img src={post.author.avatar} alt={`${post.author.firstName} ${post.author.lastName}`} className="w-8 h-8 rounded-full object-cover" />
                <p className="font-semibold text-sm truncate">{post.author.firstName} {post.author.lastName}</p>
              </div>
              <p className="text-xs text-brand-text-secondary overflow-hidden" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                {post.type === 'TEXT' ? post.content : post.caption}
              </p>
              <div className="flex items-center space-x-1 text-xs text-brand-text-secondary mt-2">
                <ViewersIcon className="w-4 h-4 text-brand-primary" />
                <span className="font-bold">{(post.views / 1_000_000).toFixed(1)}M views</span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-brand-text-secondary text-center py-4">
            Nothing is trending right now. Check back later!
          </p>
        )}
      </div>
    </aside>
  );
};

export default TrendingFeeds;
