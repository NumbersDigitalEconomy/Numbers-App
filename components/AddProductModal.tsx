

import React, { useState, useEffect, useRef } from 'react';
import { Product, ProductCategory } from '../types';
import { CloseIcon } from './icons';

interface AddProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    // FIX: Corrected the type of productData to omit properties that are initialized by the parent component, resolving a type mismatch.
    onAddProduct: (productData: Omit<Product, 'id' | 'seller' | 'likes' | 'shares' | 'dms' | 'comments' | 'reports' | 'views' | 'watchTime' | 'fundsGenerated'>) => void;
}

const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose, onAddProduct }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [priceM, setPriceM] = useState(100000);
    const [category, setCategory] = useState<ProductCategory>(ProductCategory.ELECTRONICS);
    const [stock, setStock] = useState(1);
    const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setName('');
            setDescription('');
            setPriceM(100000);
            setCategory(ProductCategory.ELECTRONICS);
            setStock(1);
            setMediaPreviewUrl(null);
            if(fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    }, [isOpen]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('video/')) {
                alert("Unsupported file type. Please select a video file.");
                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
                setMediaPreviewUrl(null);
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setMediaPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !description.trim() || priceM <= 0 || stock <= 0 || !mediaPreviewUrl) {
            alert("Please fill all fields and upload a product video.");
            return;
        }
        onAddProduct({ name, description, priceM, category, stock, mediaUrl: mediaPreviewUrl });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-start z-[102] pt-10 overflow-y-auto">
            <div className="bg-brand-surface p-8 rounded-lg shadow-2xl w-full max-w-2xl relative animate-fade-in my-auto">
                <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white">
                    <CloseIcon className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-bold mb-6 text-center text-brand-secondary">List a New Product</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="product-name" className="block text-sm font-medium text-brand-text-secondary mb-1">Product Name</label>
                        <input id="product-name" type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary" required />
                    </div>
                    <div>
                        <label htmlFor="product-desc" className="block text-sm font-medium text-brand-text-secondary mb-1">Description</label>
                        <textarea id="product-desc" value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary" rows={4} required />
                    </div>
                     <div>
                        <label htmlFor="product-media" className="block text-sm font-medium text-brand-text-secondary mb-1">Product Video</label>
                        <div className="bg-brand-surface-light p-4 rounded-lg border-dashed border-2 border-brand-text-secondary">
                             <input id="product-media" type="file" ref={fileInputRef} onChange={handleFileChange} accept="video/*" className="w-full text-sm text-brand-text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-primary file:text-white hover:file:bg-indigo-700 cursor-pointer" required />
                             <div className="text-xs text-brand-text-secondary mt-3 space-y-1">
                                <p className="font-bold">Video Requirements:</p>
                                <ul className="list-disc list-inside">
                                    <li>You must clearly show your face in the video.</li>
                                    <li>You must clearly show the quantity of items you are listing.</li>
                                    <li>This helps build trust and protects buyers.</li>
                                </ul>
                            </div>
                        </div>
                         {mediaPreviewUrl && (
                            <div className="mt-4 p-2 bg-brand-surface-light rounded-lg">
                                <video src={mediaPreviewUrl} controls className="max-h-48 rounded-md mx-auto" />
                            </div>
                        )}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <label htmlFor="product-price" className="block text-sm font-medium text-brand-text-secondary mb-1">Price (in M-points)</label>
                            <input id="product-price" type="number" min="1" value={priceM} onChange={e => setPriceM(Number(e.target.value))} className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary" required />
                        </div>
                        <div className="flex-1">
                            <label htmlFor="product-stock" className="block text-sm font-medium text-brand-text-secondary mb-1">Quantity available (as shown in video)</label>
                            <input id="product-stock" type="number" min="1" value={stock} onChange={e => setStock(Number(e.target.value))} className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary" required />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="product-category" className="block text-sm font-medium text-brand-text-secondary mb-1">Category</label>
                        <select id="product-category" value={category} onChange={e => setCategory(e.target.value as ProductCategory)} className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary" required>
                            {Object.values(ProductCategory).map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                    <div className="pt-4 flex justify-end">
                        <button type="submit" className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-lg transition duration-300">
                            List Product
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProductModal;