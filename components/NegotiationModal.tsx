
import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface NegotiationModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipient: User | null;
  currentUser: User;
  onSendOffer: (recipient: User, amount: number) => void;
}

const NegotiationModal: React.FC<NegotiationModalProps> = ({ isOpen, onClose, recipient, currentUser, onSendOffer }) => {
  const [offerAmount, setOfferAmount] = useState(100);

  useEffect(() => {
    if (isOpen) {
      setOfferAmount(100);
    }
  }, [isOpen]);

  if (!isOpen || !recipient) return null;

  const handleSend = () => {
    if (offerAmount <= 0) {
        alert("Please enter a valid offer amount.");
        return;
    }
    if (currentUser.mBalance < offerAmount) {
        alert("You do not have enough M-points to make this offer.");
        return;
    }
    onSendOffer(recipient, offerAmount);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className="bg-brand-surface p-8 rounded-lg shadow-2xl w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white text-2xl font-bold">&times;</button>
        <h2 className="text-2xl font-bold mb-4 text-center">
          Offer M to Follow <span className="text-brand-secondary">{recipient.firstName} {recipient.lastName}</span>
        </h2>
        
        <p className="text-sm text-center text-brand-text-secondary mb-2">
          Offer an amount of M-points to encourage {recipient.firstName} {recipient.lastName} to accept your follow request. This amount will be transferred from your M Balance upon acceptance.
        </p>

        <p className="text-sm text-center text-brand-text-secondary mb-6">
          Your M Balance: <span className="font-bold text-white">{currentUser.mBalance.toLocaleString()}</span>
        </p>

        <div className="my-6">
            <label htmlFor="offer-amount" className="block text-sm font-medium text-brand-text-primary mb-2 text-center">Your Offer Amount (in M)</label>
            <input
                type="number"
                id="offer-amount"
                min="1"
                step="1"
                value={offerAmount}
                onChange={e => setOfferAmount(parseInt(e.target.value, 10) || 0)}
                className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-center text-lg font-bold"
            />
        </div>

        <div className="mt-6 flex justify-end">
             <button onClick={onClose} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-full transition duration-300 mr-2">
                Cancel
            </button>
            <button 
                onClick={handleSend}
                disabled={offerAmount <= 0 || currentUser.mBalance < offerAmount}
                className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
                Send Offer
            </button>
        </div>

      </div>
    </div>
  );
};

export default NegotiationModal;
