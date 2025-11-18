import React, { useState } from 'react';
import { User } from '../types';

interface GiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientName: string;
  currentUser: User;
  onSend: (amount: number) => void;
}

const GiftModal: React.FC<GiftModalProps> = ({ isOpen, onClose, recipientName, currentUser, onSend }) => {
  const [amount, setAmount] = useState(100);

  if (!isOpen) return null;

  const handleSend = () => {
    if (amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }
    if (currentUser.mBalance < amount) {
        alert("Insufficient M Balance.");
        return;
    }
    onSend(amount);
  };
  
  const hasEnoughBalance = currentUser.mBalance >= amount;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-[60]">
      <div className="bg-brand-surface p-8 rounded-lg shadow-2xl w-full max-w-sm relative animate-fade-in">
        <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white text-2xl font-bold">&times;</button>
        <h2 className="text-2xl font-bold mb-4 text-center">
          Send Gift to <span className="text-brand-secondary">{recipientName}</span>
        </h2>
        
        <div className="my-6">
            <label htmlFor="gift-amount" className="block text-sm font-medium text-brand-text-primary mb-2 text-center">Amount (in M-points)</label>
            <input
                type="number"
                id="gift-amount"
                min="1"
                step="1"
                value={amount}
                onChange={e => setAmount(parseInt(e.target.value, 10) || 0)}
                className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-center text-lg font-bold"
            />
        </div>

        <div className="text-center text-sm mb-6">
            <p className={`font-semibold ${!hasEnoughBalance ? 'text-red-500' : 'text-brand-text-secondary'}`}>
                Your Balance: M{currentUser.mBalance.toLocaleString()}
            </p>
            {!hasEnoughBalance && <p className="text-red-500 text-xs mt-1">Insufficient balance for this transaction.</p>}
        </div>

        <div className="mt-6 flex justify-end space-x-2">
             <button onClick={onClose} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">
                Cancel
            </button>
            <button 
                onClick={handleSend}
                disabled={amount <= 0 || !hasEnoughBalance}
                className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
                Send Gift
            </button>
        </div>

      </div>
    </div>
  );
};

export default GiftModal;
