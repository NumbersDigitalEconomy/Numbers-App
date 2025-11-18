
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { CloseIcon } from './icons';

interface OfferServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onCreate: (details: { title: string; description: string; rate: number; viewOffer: number }) => void;
}

const OfferServiceModal: React.FC<OfferServiceModalProps> = ({ isOpen, onClose, currentUser, onCreate }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [rate, setRate] = useState(10000);
  const [viewOffer, setViewOffer] = useState(500);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDescription('');
      setRate(10000);
      setViewOffer(500);
    }
  }, [isOpen]);

  const hasEnoughBalance = currentUser.mBalance >= viewOffer;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || rate <= 0 || viewOffer <= 0) {
      alert("Please fill out all fields with valid values.");
      return;
    }
    if (!hasEnoughBalance) {
      alert("Insufficient M Balance to post this service offer.");
      return;
    }
    onCreate({ title, description, rate, viewOffer });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-start z-[102] pt-10 overflow-y-auto">
      <div className="bg-brand-surface p-8 rounded-lg shadow-2xl w-full max-w-2xl relative animate-fade-in mb-10">
        <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white">
          <CloseIcon className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold mb-6 text-center text-brand-secondary">Offer a Service or Apply for a Job</h2>
        <p className="text-sm text-center text-brand-text-secondary mb-6">
          List your skills or service. You can offer M-points to incentivize others to view your application.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="service-title" className="block text-sm font-medium text-brand-text-secondary mb-1">Service / Job Title</label>
            <input
              id="service-title"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g., Senior Frontend Developer, Graphic Designer"
              className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
              required
            />
          </div>
          <div>
            <label htmlFor="service-description" className="block text-sm font-medium text-brand-text-secondary mb-1">Description / Your Skills</label>
            <textarea
              id="service-description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe the service you're offering or list your key skills and experience..."
              className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
              rows={5}
              required
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="service-rate" className="block text-sm font-medium text-brand-text-secondary mb-1">Your Rate (in M-points)</label>
              <input
                id="service-rate"
                type="number"
                min="0"
                step="100"
                value={rate}
                onChange={e => setRate(Number(e.target.value))}
                className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                required
              />
               <p className="text-xs text-brand-text-secondary mt-1">Fee per project or engagement.</p>
            </div>
            <div className="flex-1">
              <label htmlFor="service-view-offer" className="block text-sm font-medium text-brand-text-secondary mb-1">Offer to Viewers (in M-points)</label>
              <input
                id="service-view-offer"
                type="number"
                min="0"
                step="10"
                value={viewOffer}
                onChange={e => setViewOffer(Number(e.target.value))}
                className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                required
              />
              <p className="text-xs text-brand-text-secondary mt-1">This amount will be deducted from your balance and paid to users who view your application.</p>
            </div>
          </div>

          <div className="text-center mt-4 text-sm">
              <p className={!hasEnoughBalance ? 'text-red-500' : 'text-brand-text-secondary'}>
                  Your Balance: M{currentUser.mBalance.toLocaleString()}
              </p>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={!hasEnoughBalance}
              className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-lg transition duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
              Post Service Offer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OfferServiceModal;
