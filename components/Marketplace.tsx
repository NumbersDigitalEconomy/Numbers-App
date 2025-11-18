

import React, { useState, useMemo } from 'react';
import { Product, User, ProductCategory, Comment } from '../types';
import ProductCard from './ProductCard';
import { SearchIcon } from './icons';

interface ShoppingMallProps {
    products: Product[];
    currentUser: User;
    onBuyProduct: (product: Product) => void;
    onAddProductClick: () => void;
    onLikeProduct: (productId: string) => void;
    onShareProduct: (productId: string) => void;
    onSendProductDm: (recipientId: string, productId: string, message: string, cost: number) => boolean;
    onReportProduct: (productId: string) => void;
    onReportSeller: (userId: string) => void;
    onAddComment: (productId: string, commentText: string) => void;
    onProductVideoWatch: (sellerId: string, watchTime: number, productId: string) => void;
    onCommentInteraction: (productId: string, commentId: string, interactionType: 'like' | 'reply', replyText?: string) => void;
}

const ShoppingMall: React.FC<ShoppingMallProps> = ({ 
    products, 
    currentUser, 
    onBuyProduct, 
    onAddProductClick,
    onLikeProduct,
    onShareProduct,
    onSendProductDm,
    onReportProduct,
    onReportSeller,
    onAddComment,
    onProductVideoWatch,
    onCommentInteraction
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState<'all' | 'mine'>('all');

    const filteredProducts = useMemo(() => {
        const lowerSearch = searchTerm.toLowerCase();
        let productsToFilter = products;

        if (viewMode === 'mine') {
            productsToFilter = products.filter(p => p.seller.id === currentUser.id);
        }

        if (!lowerSearch) {
            return productsToFilter;
        }

        return productsToFilter.filter(p =>
            p.name.toLowerCase().includes(lowerSearch) ||
            p.description.toLowerCase().includes(lowerSearch) ||
            p.seller.firstName.toLowerCase().includes(lowerSearch) ||
            p.seller.lastName.toLowerCase().includes(lowerSearch)
        );
    }, [products, searchTerm, viewMode, currentUser.id]);

    const categorizedProducts = useMemo(() => {
        return filteredProducts.reduce((acc, product) => {
            const category = product.category;
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(product);
            return acc;
        }, {} as Record<ProductCategory, Product[]>);
    }, [filteredProducts]);

    const categories = Object.values(ProductCategory);

    return (
        <div className="animate-fade-in">
            <div className="bg-brand-surface p-4 rounded-lg mb-6 sticky top-20 z-40">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <h1 className="text-3xl font-bold text-brand-secondary">Shopping Mall</h1>
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="relative flex-grow">
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-brand-bg p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-primary pl-10 text-sm"
                            />
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <SearchIcon className="h-5 w-5 text-gray-400" />
                            </div>
                        </div>
                        <div className="flex bg-brand-surface-light p-1 rounded-full">
                            <button
                                onClick={() => setViewMode('all')}
                                className={`px-4 py-1 text-sm font-semibold rounded-full ${viewMode === 'all' ? 'bg-brand-primary text-white' : 'text-brand-text-secondary'}`}
                            >
                                All Products
                            </button>
                            <button
                                onClick={() => setViewMode('mine')}
                                className={`px-4 py-1 text-sm font-semibold rounded-full ${viewMode === 'mine' ? 'bg-brand-primary text-white' : 'text-brand-text-secondary'}`}
                            >
                                My Products
                            </button>
                        </div>
                        <button
                            onClick={onAddProductClick}
                            className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                        >
                            Add Product
                        </button>
                    </div>
                </div>
            </div>

            {Object.keys(categorizedProducts).length > 0 ? (
                 <div className="space-y-8">
                    {categories.map(category => (
                        categorizedProducts[category] && (
                            <section key={category}>
                                <h2 className="text-2xl font-bold border-b-2 border-brand-surface-light pb-2 mb-4">{category}</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                                    {categorizedProducts[category].map(product => (
                                        <ProductCard 
                                            key={product.id} 
                                            product={product} 
                                            currentUser={currentUser} 
                                            onBuy={onBuyProduct}
                                            onLike={onLikeProduct}
                                            onShare={onShareProduct}
                                            onSendDm={onSendProductDm}
                                            onReportProduct={onReportProduct}
                                            onReportSeller={onReportSeller}
                                            onAddComment={onAddComment}
                                            onVideoWatch={onProductVideoWatch}
                                            onCommentInteraction={onCommentInteraction}
                                        />
                                    ))}
                                </div>
                            </section>
                        )
                    ))}
                </div>
            ) : (
                 <div className="text-center py-16 bg-brand-surface rounded-lg">
                    <h3 className="text-xl font-semibold">No Products Found</h3>
                    <p className="text-brand-text-secondary mt-2">
                        {viewMode === 'mine' ? "You haven't listed any products yet." : "Try adjusting your search filters or check back later."}
                    </p>
                </div>
            )}
        </div>
    );
};

export default ShoppingMall;
