

import React, { useState, useRef, useEffect } from 'react';
import { Product, User } from '../types';
import { MIcon, LikeIcon, CommentIcon, ShareIcon, DmIcon, MoreOptionsIcon } from './icons';
import CommentSection from './CommentSection';
import DMModal from './DMModal';

interface ProductCardProps {
    product: Product;
    currentUser: User;
    onBuy: (product: Product) => void;
    onLike: (productId: string) => void;
    onShare: (productId: string) => void;
    onSendDm: (recipientId: string, productId: string, message: string, cost: number) => boolean;
    onReportProduct: (productId: string) => void;
    onReportSeller: (userId: string) => void;
    onAddComment: (productId: string, commentText: string) => void;
    onVideoWatch: (sellerId: string, watchTime: number, productId: string) => void;
    onCommentInteraction: (productId: string, commentId: string, interactionType: 'like' | 'reply', replyText?: string) => void;
}

const WarningIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);

const ProductCard: React.FC<ProductCardProps> = ({ 
    product, 
    currentUser, 
    onBuy,
    onLike,
    onShare,
    onSendDm,
    onReportProduct,
    onReportSeller,
    onAddComment,
    onVideoWatch,
    onCommentInteraction
}) => {
    const [showComments, setShowComments] = useState(false);
    const [isDmModalOpen, setIsDmModalOpen] = useState(false);
    const [isOptionsOpen, setIsOptionsOpen] = useState(false);
    const optionsRef = useRef<HTMLDivElement>(null);

    const isOwner = product.seller.id === currentUser.id;
    const canAfford = currentUser.mBalance >= product.priceM;
    const isOutOfStock = product.stock <= 0;
    
    useEffect(() => {
        const intervalId = setInterval(() => {
            onVideoWatch(product.seller.id, 1, product.id);
        }, 1000);

        return () => clearInterval(intervalId);
    }, [product.id, product.seller.id, onVideoWatch]);
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (optionsRef.current && !optionsRef.current.contains(event.target as Node)) {
                setIsOptionsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [optionsRef]);

    const handleSendDm = (message: string, cost: number) => {
        if (onSendDm(product.seller.id, product.id, message, cost)) {
            alert(`Message sent to ${product.seller.firstName}!`);
        }
    };
    
    const handleLikeComment = (commentId: string) => {
        onCommentInteraction(product.id, commentId, 'like');
    };

    const handleReplyComment = (commentId: string, replyText: string) => {
        onCommentInteraction(product.id, commentId, 'reply', replyText);
    };

    return (
        <div className="bg-brand-surface rounded-lg shadow-lg overflow-hidden flex flex-col transition-transform transform hover:-translate-y-1">
            <div className="p-3 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <img src={product.seller.avatar} alt={product.seller.firstName} className="w-8 h-8 rounded-full object-cover" />
                    <div>
                        <p className="font-bold text-sm">{product.seller.firstName} {product.seller.lastName}</p>
                        <p className="text-xs text-brand-text-secondary">Seller</p>
                    </div>
                </div>
                 <div ref={optionsRef} className="relative">
                    <button onClick={() => setIsOptionsOpen(!isOptionsOpen)} className="text-brand-text-secondary hover:text-white p-2 rounded-full hover:bg-brand-surface-light">
                        <MoreOptionsIcon className="w-5 h-5" />
                    </button>
                    {isOptionsOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-brand-surface-light rounded-md shadow-lg z-10">
                            <button
                                onClick={() => { onReportProduct(product.id); setIsOptionsOpen(false); }}
                                className="block w-full text-left px-4 py-2 text-sm text-brand-text-primary hover:bg-brand-surface"
                            >
                                Report Product
                            </button>
                            {!isOwner && (
                                <button
                                     onClick={() => { onReportSeller(product.seller.id); setIsOptionsOpen(false); }}
                                     className="block w-full text-left px-4 py-2 text-sm text-brand-text-primary hover:bg-brand-surface"
                                 >
                                     Report Seller
                                 </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="relative w-full h-48 bg-black">
                <video src={product.mediaUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                {isOutOfStock && (
                    <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                        <span className="text-white font-bold text-lg">Out of Stock</span>
                    </div>
                )}
            </div>
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-bold text-md text-brand-text-primary flex-grow">{product.name}</h3>
                 <div className="flex justify-between items-center text-xs text-brand-text-secondary mt-2">
                    <span>{product.views.toLocaleString()} Views</span>
                    {isOwner && <span>Funds: <span className="text-green-400">${product.fundsGenerated.toFixed(4)}</span></span>}
                </div>
                <div className="flex items-center justify-between mt-2">
                    <p className="text-sm text-brand-text-secondary">Category: {product.category}</p>
                    <p className="text-xs text-brand-text-secondary">Quantity: {product.stock}</p>
                </div>
                <div className="flex items-center mt-3 text-lg font-bold text-brand-secondary">
                    <MIcon className="w-5 h-5 mr-1" />
                    <span>{product.priceM.toLocaleString()}</span>
                </div>
            </div>

             <div className="border-t border-b border-brand-surface-light flex justify-around p-2 text-sm">
                <button onClick={() => onLike(product.id)} className="flex items-center space-x-2 hover:bg-brand-surface-light p-2 rounded-md transition-colors w-full justify-center">
                    <LikeIcon /> <span>{product.likes}</span>
                </button>
                <button onClick={() => setShowComments(!showComments)} className="flex items-center space-x-2 hover:bg-brand-surface-light p-2 rounded-md transition-colors w-full justify-center">
                    <CommentIcon /> <span>{product.comments.length}</span>
                </button>
                <button onClick={() => onShare(product.id)} className="flex items-center space-x-2 hover:bg-brand-surface-light p-2 rounded-md transition-colors w-full justify-center">
                    <ShareIcon /> <span>{product.shares}</span>
                </button>
                <button onClick={() => setIsDmModalOpen(true)} className="flex items-center space-x-2 hover:bg-brand-surface-light p-2 rounded-md transition-colors w-full justify-center">
                    <DmIcon /> <span>{product.dms}</span>
                </button>
            </div>

             {showComments && (
                <div className="p-4 max-h-96 overflow-y-auto">
                    <CommentSection
                        postId={product.id}
                        comments={product.comments}
                        currentUser={currentUser}
                        onInteraction={() => true} // This is for posts, so provide a dummy function.
                        onReportComment={() => alert("Comment reporting not implemented for products yet.")}
                        onReportUser={onReportSeller}
                        onUpdateComment={() => alert("Comment updating not implemented for products yet.")}
                        onBlockUser={() => alert("Blocking not implemented here.")}
                        onAddComment={(commentText) => onAddComment(product.id, commentText)}
                        onOpenGiftModal={() => alert("Gifting on product comments is not supported.")}
                        onLikeComment={handleLikeComment}
                        onReplyComment={handleReplyComment}
                    />
                </div>
            )}

            <div className="px-4 py-3">
              <div className="bg-yellow-900/30 border border-yellow-700 text-yellow-300 text-xs rounded-lg p-2 space-y-1">
                  <h4 className="font-bold flex items-center"><WarningIcon className="w-4 h-4 mr-1"/>Buyer Safety Notice</h4>
                  <ul className="list-disc list-inside pl-2 text-yellow-400">
                      <li>Verify the item's quantity is shown in the video.</li>
                      <li>Verify the seller's face is shown in the video.</li>
                      <li>Verify the seller in the video matches this profile.</li>
                  </ul>
                  <p className="pt-1 text-yellow-500">Purchases are made at your own risk.</p>
              </div>
            </div>

            <div className="p-3 bg-brand-surface-light mt-auto">
                <button
                    onClick={() => onBuy(product)}
                    disabled={isOwner || !canAfford || isOutOfStock}
                    className="w-full bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-full transition duration-300 text-sm disabled:bg-gray-600 disabled:cursor-not-allowed"
                >
                    {isOwner ? "Your Product" : isOutOfStock ? "Out of Stock" : !canAfford ? "Insufficient M" : "Buy Now"}
                </button>
            </div>
            
            <DMModal
                isOpen={isDmModalOpen}
                onClose={() => setIsDmModalOpen(false)}
                recipient={product.seller}
                currentUser={currentUser}
                onSend={handleSendDm}
            />
        </div>
    );
};

export default ProductCard;
