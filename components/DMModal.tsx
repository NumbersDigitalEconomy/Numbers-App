
import React, { useState, useMemo } from 'react';
import { User } from '../types';

interface DMModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipient: User;
  currentUser: User;
  onSend: (message: string, cost: number) => void;
}

const DMModal: React.FC<DMModalProps> = ({ isOpen, onClose, recipient, currentUser, onSend }) => {
  const [message, setMessage] = useState('');

  const baseCost = 60;
  const costPerChar = 1;
  const totalCost = useMemo(() => baseCost + message.length * costPerChar, [message.length]);
  const hasEnoughMBalance = currentUser.mBalance >= totalCost;

  if (!isOpen) return null;

  const handleSend = () => {
    if (!hasEnoughMBalance) {
        alert("Insufficient M Balance to send this message.");
        return;
    }
    onSend(message, totalCost);
    setMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className="bg-brand-surface p-8 rounded-lg shadow-2xl w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white text-2xl font-bold">&times;</button>
        <h2 className="text-2xl font-bold mb-4 text-center">
          Message <span className="text-brand-secondary">{recipient.firstName} {recipient.lastName}</span>
        </h2>
        
        <textarea
          className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary resize-none"
          rows={5}
          placeholder="Write your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={1000}
        ></textarea>
        <p className="text-right text-sm text-brand-text-secondary mt-1">{message.length}/1000</p>

        <div className="mt-4">
            <div className={`text-sm ${hasEnoughMBalance ? 'text-brand-text-primary' : 'text-red-500'}`}>
                Cost: <span className="font-bold">M{baseCost} (base) + M{message.length} (chars) = M{totalCost.toLocaleString()}</span>
                {!hasEnoughMBalance && " (Insufficient Balance)"}
            </div>
            <p className="text-xs text-brand-text-secondary mt-1">Your M Balance: M{currentUser.mBalance.toLocaleString()}</p>
        </div>

        <div className="mt-6 flex justify-end">
            <button 
                onClick={handleSend}
                disabled={!hasEnoughMBalance || message.trim().length === 0}
                className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
                Send
            </button>
        </div>

      </div>
    </div>
  );
};

export default DMModal;
