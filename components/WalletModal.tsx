import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { CreditCardIcon, PayPalIcon, CoinbaseIcon, BankIcon, CashAppIcon, ZelleIcon, PaystackIcon, BitcoinIcon, EthereumIcon } from './icons';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onConvertUsdToM: (amountUsd: number) => boolean;
}

const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose, currentUser, onConvertUsdToM }) => {
  const [depositAmount, setDepositAmount] = useState('10');
  const [withdrawAmount, setWithdrawAmount] = useState('10.00');
  const [depositAccountFirstName, setDepositAccountFirstName] = useState('');
  const [depositAccountLastName, setDepositAccountLastName] = useState('');
  const [withdrawAccountFirstName, setWithdrawAccountFirstName] = useState('');
  const [withdrawAccountLastName, setWithdrawAccountLastName] = useState('');
  const [convertAmount, setConvertAmount] = useState('1.00');


  useEffect(() => {
    if (isOpen) {
        setDepositAccountFirstName('');
        setDepositAccountLastName('');
        setWithdrawAccountFirstName('');
        setWithdrawAccountLastName('');
        setConvertAmount('1.00');
    }
  }, [isOpen]);

  if (!isOpen) return null;
  
  const { usdBalance } = currentUser;
  const serviceFee = 1.00;
  const minWithdrawal = 2.00; // $1 service charge + $1 minimum
  
  const handleDeposit = (method: string) => {
      const amount = parseFloat(depositAmount);
      if (isNaN(amount) || amount < 1) {
          alert("Please enter a valid deposit amount of at least $1.00.");
          return;
      }
      if (!depositAccountFirstName || !depositAccountLastName) {
          alert("Please enter the first and last name on the account.");
          return;
      }
      if (depositAccountFirstName.trim().toLowerCase() !== currentUser.firstName.toLowerCase() || 
          depositAccountLastName.trim().toLowerCase() !== currentUser.lastName.toLowerCase()) {
          alert("Transaction failed. The name on the account must match your profile name.");
          return;
      }
      alert(`Initiating a deposit of $${amount.toFixed(2)} via ${method}. This is a demo.`);
      onClose();
  };

  const handleWithdraw = (method: string) => {
      const amount = parseFloat(withdrawAmount);
       if (isNaN(amount) || amount < minWithdrawal) {
          alert(`Please enter a valid withdrawal amount of at least $${minWithdrawal.toFixed(2)}.`);
          return;
      }
      if (amount > usdBalance) {
          alert("Withdrawal amount cannot exceed your available balance.");
          return;
      }
       if (!withdrawAccountFirstName || !withdrawAccountLastName) {
          alert("Please enter the first and last name on the account.");
          return;
      }
      if (withdrawAccountFirstName.trim().toLowerCase() !== currentUser.firstName.toLowerCase() || 
          withdrawAccountLastName.trim().toLowerCase() !== currentUser.lastName.toLowerCase()) {
          alert("Transaction failed. The name on the account must match your profile name.");
          return;
      }
      alert(`Processing withdrawal of $${(amount - serviceFee).toFixed(2)} to your ${method} account. This is a demo.`);
      onClose();
  };
  
  const thirdPartyButtonStyles = "bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-3 px-4 rounded-md transition duration-300 flex items-center justify-center space-x-2 w-full";
  const nameInputStyles = "flex-1 w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 overflow-y-auto p-4">
      <div className="bg-brand-surface p-8 rounded-lg shadow-2xl w-full max-w-2xl relative my-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white">&times;</button>
        <h2 className="text-2xl font-bold mb-6 text-center text-brand-secondary">Wallet</h2>

        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-3">Deposit Funds</h3>
          <p className="text-sm text-brand-text-secondary mb-3">Deposit USD to get M-points, the currency for all interactions. The standard rate is $1.00 USD for M100,000.</p>
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-xl">$</span>
            <input 
              type="number"
              min="1"
              step="1"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              className="flex-1 bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
          </div>
          <p className="text-sm text-brand-text-primary mb-4">You will get: <span className="font-bold text-brand-secondary">M{(parseFloat(depositAmount) * 100000 || 0).toLocaleString()}</span></p>
          
          <div className="flex gap-3 mb-4">
            <input type="text" placeholder="First Name on Account" value={depositAccountFirstName} onChange={(e) => setDepositAccountFirstName(e.target.value)} className={nameInputStyles} />
            <input type="text" placeholder="Last Name on Account" value={depositAccountLastName} onChange={(e) => setDepositAccountLastName(e.target.value)} className={nameInputStyles} />
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button onClick={() => handleDeposit('Credit Card')} className={thirdPartyButtonStyles}>
              <CreditCardIcon /> <span>Card</span>
            </button>
            <button onClick={() => handleDeposit('PayPal')} className={thirdPartyButtonStyles}>
              <PayPalIcon /> <span>PayPal</span>
            </button>
            <button onClick={() => handleDeposit('Bitcoin')} className={thirdPartyButtonStyles}>
              <BitcoinIcon /> <span>Bitcoin</span>
            </button>
            <button onClick={() => handleDeposit('Ethereum')} className={thirdPartyButtonStyles}>
              <EthereumIcon /> <span>Ethereum</span>
            </button>
            <button onClick={() => handleDeposit('Coinbase')} className={thirdPartyButtonStyles}>
              <CoinbaseIcon /> <span>Coinbase</span>
            </button>
            <button onClick={() => handleDeposit('Cash App')} className={thirdPartyButtonStyles}>
              <CashAppIcon /> <span>Cash App</span>
            </button>
            <button onClick={() => handleDeposit('Zelle')} className={thirdPartyButtonStyles}>
              <ZelleIcon /> <span>Zelle</span>
            </button>
            <button onClick={() => handleDeposit('Paystack')} className={thirdPartyButtonStyles}>
              <PaystackIcon /> <span>Paystack</span>
            </button>
          </div>
        </div>
        
        <hr className="border-brand-surface-light my-6"/>

        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-3">Withdraw Earnings</h3>
          <p className="text-sm text-brand-text-secondary mb-3">You earn real USD when others watch your videos. Withdraw your earnings to your preferred account.</p>
          <p className="text-sm text-brand-text-secondary mb-3">Available to withdraw: <span className="font-bold text-green-400">${usdBalance.toFixed(2)}</span>.</p>
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-xl">$</span>
            <input 
              type="number"
              min={minWithdrawal}
              step="0.01"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="flex-1 bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
              placeholder="Amount to withdraw"
            />
          </div>
           <p className="text-xs text-brand-text-secondary mb-4">
            A ${serviceFee.toFixed(2)} service fee applies. Minimum withdrawal amount is ${minWithdrawal.toFixed(2)}.
          </p>
           <div className="flex gap-3 mb-4">
            <input type="text" placeholder="First Name on Account" value={withdrawAccountFirstName} onChange={(e) => setWithdrawAccountFirstName(e.target.value)} className={nameInputStyles} />
            <input type="text" placeholder="Last Name on Account" value={withdrawAccountLastName} onChange={(e) => setWithdrawAccountLastName(e.target.value)} className={nameInputStyles} />
          </div>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
             <button 
                onClick={() => handleWithdraw('PayPal')}
                disabled={usdBalance < minWithdrawal || parseFloat(withdrawAmount) > usdBalance}
                className={`${thirdPartyButtonStyles} disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-400`}
            >
              <PayPalIcon /> <span>PayPal</span>
            </button>
             <button 
                onClick={() => handleWithdraw('US Bank Account')}
                disabled={usdBalance < minWithdrawal || parseFloat(withdrawAmount) > usdBalance}
                className={`${thirdPartyButtonStyles} disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-400`}
            >
              <BankIcon /> <span>US Bank</span>
            </button>
            <button
                onClick={() => handleWithdraw('Bitcoin')}
                disabled={usdBalance < minWithdrawal || parseFloat(withdrawAmount) > usdBalance}
                className={`${thirdPartyButtonStyles} disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-400`}
            >
                <BitcoinIcon /> <span>Bitcoin</span>
            </button>
            <button
                onClick={() => handleWithdraw('Ethereum')}
                disabled={usdBalance < minWithdrawal || parseFloat(withdrawAmount) > usdBalance}
                className={`${thirdPartyButtonStyles} disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-400`}
            >
                <EthereumIcon /> <span>Ethereum</span>
            </button>
            <button 
                onClick={() => handleWithdraw('Cash App')}
                disabled={usdBalance < minWithdrawal || parseFloat(withdrawAmount) > usdBalance}
                className={`${thirdPartyButtonStyles} disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-400`}
            >
              <CashAppIcon /> <span>Cash App</span>
            </button>
            <button 
                onClick={() => handleWithdraw('Zelle')}
                disabled={usdBalance < minWithdrawal || parseFloat(withdrawAmount) > usdBalance}
                className={`${thirdPartyButtonStyles} disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-400`}
            >
              <ZelleIcon /> <span>Zelle</span>
            </button>
            <button 
                onClick={() => handleWithdraw('Paystack')}
                disabled={usdBalance < minWithdrawal || parseFloat(withdrawAmount) > usdBalance}
                className={`${thirdPartyButtonStyles} disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-400`}
            >
              <PaystackIcon /> <span>Paystack</span>
            </button>
            <button 
                onClick={() => handleWithdraw('Local Bank Account')}
                disabled={usdBalance < minWithdrawal || parseFloat(withdrawAmount) > usdBalance}
                className={`${thirdPartyButtonStyles} disabled:bg-gray-700 disabled:cursor-not-allowed disabled:text-gray-400`}
            >
              <BankIcon /> <span>Local Bank</span>
            </button>
          </div>
        </div>

        <hr className="border-brand-surface-light my-6"/>

        <div>
          <h3 className="text-lg font-semibold mb-3">Convert USD to M-Points</h3>
          <p className="text-sm text-brand-text-secondary mb-3">Convert your earned USD back into M-points to use for platform activities.</p>
          <p className="text-sm text-brand-text-secondary mb-3">Your USD Balance: <span className="font-bold text-green-400">${currentUser.usdBalance.toFixed(2)}</span></p>
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-xl">$</span>
            <input 
              type="number"
              min="0.01"
              step="0.01"
              value={convertAmount}
              onChange={(e) => setConvertAmount(e.target.value)}
              className="flex-1 bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
              placeholder="USD to convert"
            />
          </div>
          <p className="text-sm text-brand-text-primary mb-4">You will get: <span className="font-bold text-brand-secondary">M{(parseFloat(convertAmount) * 100000 || 0).toLocaleString()}</span></p>
          <button 
            onClick={() => {
                if (onConvertUsdToM(parseFloat(convertAmount))) {
                    onClose();
                }
            }}
            disabled={currentUser.usdBalance < parseFloat(convertAmount) || parseFloat(convertAmount) <= 0}
            className="w-full bg-brand-secondary hover:bg-purple-500 text-white font-bold py-3 px-4 rounded-lg transition duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            Convert
          </button>
        </div>
      </div>
    </div>
  );
};

export default WalletModal;