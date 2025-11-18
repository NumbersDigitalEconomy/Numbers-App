
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { User } from '../types';
import { CloseIcon, PhoneIcon, SmsIcon, EmailIcon, PaperclipIcon } from './icons';

interface PhoneCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onInitiateCall: (phoneNumber: string) => boolean;
  onSendSms: (phoneNumber: string, message: string, cost: number) => boolean;
  onSendEmail: (to: string, subject: string, file: { name: string, size: number } | null, cost: number) => boolean;
}

const PhoneCallModal: React.FC<PhoneCallModalProps> = ({ isOpen, onClose, currentUser, onInitiateCall, onSendSms, onSendEmail }) => {
  const [activeTab, setActiveTab] = useState<'call' | 'sms' | 'email'>('call');
  
  // Call State
  const [callPhoneNumber, setCallPhoneNumber] = useState('');
  const [callStatus, setCallStatus] = useState<'idle' | 'dialing' | 'active' | 'ended' | 'error'>('idle');
  const [timer, setTimer] = useState(600);
  
  // SMS State
  const [smsPhoneNumber, setSmsPhoneNumber] = useState('');
  const [smsMessage, setSmsMessage] = useState('');
  const [smsStatus, setSmsStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const smsCost = parseFloat((smsMessage.length * 0.1).toFixed(2));

  // Email State
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [emailFile, setEmailFile] = useState<{ name: string; size: number } | null>(null);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const emailBaseCost = 50;
  const emailFileCost = emailFile ? Math.ceil(emailFile.size / (1024 * 1024)) : 0; // M1 per MB
  const totalEmailCost = emailBaseCost + emailFileCost;
  const fileInputRef = useRef<HTMLInputElement>(null);


  const handleClose = useCallback(() => {
    // Small delay to allow fade-out animation before state reset
    setTimeout(() => {
      // Reset all states
      setCallPhoneNumber('');
      setCallStatus('idle');
      setTimer(600);
      setSmsPhoneNumber('');
      setSmsMessage('');
      setSmsStatus('idle');
      setEmailTo('');
      setEmailSubject('');
      setEmailBody('');
      setEmailFile(null);
      setEmailStatus('idle');
      setActiveTab('call');
    }, 300);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (callStatus !== 'active' || !isOpen) return;

    if (timer <= 0) {
      setCallStatus('ended');
      return;
    }

    const interval = setInterval(() => {
      setTimer(prev => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [callStatus, timer, isOpen]);

  // --- Call Logic ---
  const handleKeyPress = (key: string) => {
    if (callPhoneNumber.length < 20) {
      setCallPhoneNumber(prev => prev + key);
    }
  };

  const handleDelete = () => {
    setCallPhoneNumber(prev => prev.slice(0, -1));
  };

  const handleCall = () => {
    if (callPhoneNumber.trim().length < 5) {
        alert("Please enter a valid phone number.");
        return;
    }
    const success = onInitiateCall(callPhoneNumber);
    if (success) {
      setCallStatus('dialing');
      setTimeout(() => setCallStatus('active'), 2000);
    } else {
      setCallStatus('error');
    }
  };

  const handleHangUp = () => setCallStatus('ended');
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // --- SMS Logic ---
  const handleSendSms = () => {
      if (smsPhoneNumber.trim().length < 5) {
          alert("Please enter a valid recipient phone number.");
          return;
      }
      if (smsMessage.trim().length === 0) {
          alert("Message cannot be empty.");
          return;
      }
      if (currentUser.mBalance < smsCost) {
          setSmsStatus('error');
          return;
      }
      setSmsStatus('sending');
      setTimeout(() => {
          const success = onSendSms(smsPhoneNumber, smsMessage, smsCost);
          if (success) {
              setSmsStatus('sent');
          }
      }, 1000);
  };

  // --- Email Logic ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const maxSize = 100 * 1024 * 1024 * 1024; // 100 GB
      if (file.size > maxSize) {
        alert(`File is too large. The maximum size is 100 GB. Your file is ${(file.size / (1024 * 1024 * 1024)).toFixed(2)} GB.`);
        return;
      }
      setEmailFile({ name: file.name, size: file.size });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  const handleSendEmail = () => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailTo)) {
          alert("Please enter a valid recipient email address.");
          return;
      }
       if (emailSubject.trim().length === 0) {
          alert("Subject cannot be empty.");
          return;
      }
      if (currentUser.mBalance < totalEmailCost) {
          setEmailStatus('error');
          return;
      }
      setEmailStatus('sending');
      setTimeout(() => {
          const success = onSendEmail(emailTo, emailSubject, emailFile, totalEmailCost);
          if (success) {
              setEmailStatus('sent');
          } else {
              // This case should be already handled by the balance check, but as a fallback
              setEmailStatus('error');
          }
      }, 2000);
  }

  if (!isOpen) return null;

  const keypad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  const tabButtonBaseStyles = "flex-1 py-2 px-4 text-sm font-bold flex items-center justify-center space-x-2 focus:outline-none transition-colors duration-300";
  const activeTabStyles = "bg-brand-primary text-white";
  const inactiveTabStyles = "bg-brand-surface-light text-brand-text-secondary hover:bg-brand-surface-light/80";

  const renderCallContent = () => {
    switch(callStatus) {
      case 'active': return (
          <div className="flex flex-col items-center justify-center text-center h-full animate-fade-in">
            <p className="text-lg text-brand-text-secondary">Connected to</p>
            <p className="text-3xl font-bold my-2">{callPhoneNumber}</p>
            <p className="text-6xl font-mono my-8 text-brand-secondary">{formatTime(timer)}</p>
            <button onClick={handleHangUp} className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-full transition duration-300 flex items-center space-x-2 text-lg shadow-lg">
              <span>Hang Up</span>
            </button>
          </div>
      );
      case 'dialing': return (
          <div className="flex flex-col items-center justify-center text-center h-full animate-fade-in">
             <p className="text-2xl animate-pulse">Dialing...</p>
             <p className="text-xl mt-2 text-brand-text-secondary">{callPhoneNumber}</p>
          </div>
      );
      case 'ended': return (
           <div className="flex flex-col items-center justify-center text-center h-full animate-fade-in">
             <p className="text-2xl">Call Ended</p>
             <p className="text-brand-text-secondary mt-2">{timer <= 0 ? "Your 10 minutes are up." : "You ended the call."}</p>
             <button onClick={() => { setCallPhoneNumber(''); setCallStatus('idle'); setTimer(600); }} className="mt-8 bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">New Call</button>
          </div>
      );
       case 'error': return (
           <div className="flex flex-col items-center justify-center text-center h-full animate-fade-in">
             <p className="text-2xl text-red-500">Call Failed</p>
             <p className="text-brand-text-secondary mt-2">Insufficient M Balance.</p>
             <button onClick={() => setCallStatus('idle')} className="mt-8 bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">Try Again</button>
          </div>
      );
      case 'idle':
      default: return (
          <div className="animate-fade-in">
            <div className="bg-brand-surface-light p-3 rounded-md mb-4 h-16 flex items-center justify-center">
                <p className="text-3xl font-mono tracking-widest">{callPhoneNumber || ' '}</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
                {keypad.map(key => (
                    <button key={key} onClick={() => handleKeyPress(key)} className="bg-brand-surface-light hover:bg-brand-bg rounded-lg text-2xl font-bold h-16 transition-colors duration-200">{key}</button>
                ))}
            </div>
            <div className="flex items-center justify-center gap-2 mt-4">
                 <button onClick={handleCall} className="bg-green-600 hover:bg-green-700 text-white rounded-lg h-16 flex-grow flex items-center justify-center transition-colors duration-200" aria-label="Make call"><PhoneIcon className="w-8 h-8" /></button>
                {callPhoneNumber.length > 0 && (
                  <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white rounded-lg h-16 w-24 flex items-center justify-center transition-colors duration-200" aria-label="Delete last digit">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 002.828 0L21 12M3 12l6.414-6.414a2 2 0 012.828 0L21 12" /></svg>
                  </button>
                )}
            </div>
            <div className="text-center mt-4 text-sm text-brand-text-secondary">
                <p>Calls cost <span className="font-bold text-brand-secondary">M100</span> per 10 minutes.</p>
                <p>Your Balance: <span className="font-bold text-white">M{currentUser.mBalance.toLocaleString()}</span></p>
            </div>
          </div>
      );
    }
  };
  
  const renderSmsContent = () => {
      switch(smsStatus) {
        case 'sending': return (
            <div className="flex flex-col items-center justify-center text-center h-full animate-fade-in">
               <p className="text-2xl animate-pulse">Sending SMS...</p>
            </div>
        );
        case 'sent': return (
            <div className="flex flex-col items-center justify-center text-center h-full animate-fade-in">
               <p className="text-2xl text-green-400">Message Sent!</p>
               <p className="text-brand-text-secondary mt-2">M{smsCost.toFixed(2)} was deducted from your balance.</p>
               <button onClick={() => { setSmsMessage(''); setSmsPhoneNumber(''); setSmsStatus('idle'); }} className="mt-8 bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">Send Another</button>
            </div>
        );
        case 'error': return (
            <div className="flex flex-col items-center justify-center text-center h-full animate-fade-in">
               <p className="text-2xl text-red-500">Failed to Send</p>
               <p className="text-brand-text-secondary mt-2">You have insufficient M Balance to send this message.</p>
               <button onClick={() => setSmsStatus('idle')} className="mt-8 bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">Try Again</button>
            </div>
        );
        case 'idle':
        default: return (
          <div className="flex flex-col h-full animate-fade-in">
            <input type="tel" placeholder="Recipient's phone number" value={smsPhoneNumber} onChange={(e) => setSmsPhoneNumber(e.target.value)} className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm mb-3" />
            <textarea placeholder="Your message..." value={smsMessage} onChange={(e) => setSmsMessage(e.target.value)} maxLength={1000} className="w-full flex-grow bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm resize-none" />
            <div className="flex justify-between items-center mt-2 text-xs text-brand-text-secondary">
                <span>{smsMessage.length}/1000 chars</span>
                <span className={currentUser.mBalance < smsCost ? 'text-red-500' : ''}>Cost: M{smsCost.toFixed(2)}</span>
            </div>
             <div className="text-center mt-4 text-sm text-brand-text-secondary">
                <p>Your Balance: <span className="font-bold text-white">M{currentUser.mBalance.toLocaleString()}</span></p>
            </div>
            <button onClick={handleSendSms} disabled={currentUser.mBalance < smsCost || !smsPhoneNumber || !smsMessage} className="mt-4 w-full bg-brand-primary hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed">Send SMS</button>
          </div>
        );
      }
  };

  const renderEmailContent = () => {
    switch(emailStatus) {
      case 'sending': return (
          <div className="flex flex-col items-center justify-center text-center h-full animate-fade-in">
              <p className="text-2xl animate-pulse">Sending Email...</p>
          </div>
      );
      case 'sent': return (
          <div className="flex flex-col items-center justify-center text-center h-full animate-fade-in">
              <p className="text-2xl text-green-400">Email Sent!</p>
              <p className="text-brand-text-secondary mt-2">M{totalEmailCost.toLocaleString()} was deducted from your balance.</p>
              <button onClick={() => { setEmailTo(''); setEmailSubject(''); setEmailBody(''); setEmailFile(null); setEmailStatus('idle'); }} className="mt-8 bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">Send Another</button>
          </div>
      );
      case 'error': return (
          <div className="flex flex-col items-center justify-center text-center h-full animate-fade-in">
              <p className="text-2xl text-red-500">Failed to Send</p>
              <p className="text-brand-text-secondary mt-2">You have insufficient M Balance to send this email.</p>
              <button onClick={() => setEmailStatus('idle')} className="mt-8 bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition duration-300">Try Again</button>
          </div>
      );
      case 'idle':
      default: return (
        <div className="flex flex-col h-full animate-fade-in">
          <input type="email" placeholder="Recipient's email address" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm mb-2" />
          <input type="text" placeholder="Subject" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} className="w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm mb-2" />
          <textarea placeholder="Your message..." value={emailBody} onChange={(e) => setEmailBody(e.target.value)} className="w-full flex-grow bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm resize-none" />
          
          <div className="mt-3">
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
              <button onClick={() => fileInputRef.current?.click()} className="w-full text-sm bg-brand-surface-light hover:bg-brand-bg text-brand-text-secondary font-bold py-2 px-4 rounded-md transition duration-300 flex items-center justify-center space-x-2">
                <PaperclipIcon className="w-4 h-4" />
                <span>{emailFile ? 'Change File' : 'Attach File (Max 100GB)'}</span>
              </button>
              {emailFile && (
                <div className="text-xs text-brand-text-secondary mt-1 text-center truncate">
                  Attached: {emailFile.name} ({formatFileSize(emailFile.size)})
                </div>
              )}
          </div>

          <div className="mt-3 text-center text-sm text-brand-text-secondary space-y-1">
              <p className={currentUser.mBalance < totalEmailCost ? 'text-red-500' : ''}>
                Cost: M{emailBaseCost} (base) + M{emailFileCost.toLocaleString()} (file) = <span className="font-bold">M{totalEmailCost.toLocaleString()}</span>
              </p>
              <p>Your Balance: <span className="font-bold text-white">M{currentUser.mBalance.toLocaleString()}</span></p>
          </div>

          <button onClick={handleSendEmail} disabled={currentUser.mBalance < totalEmailCost || !emailTo || !emailSubject} className="mt-4 w-full bg-brand-primary hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed">Send Email</button>
        </div>
      );
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-start z-50 animate-fade-in pt-10 overflow-y-auto">
      <div className="bg-brand-surface p-6 rounded-lg shadow-2xl w-full max-w-sm relative flex flex-col mb-10" style={{minHeight: '600px'}}>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-brand-secondary">World Phone</h2>
            <button onClick={handleClose} className="text-brand-text-secondary hover:text-white"><CloseIcon className="w-6 h-6" /></button>
        </div>

        <div className="flex rounded-md overflow-hidden bg-brand-surface-light mb-4">
            <button onClick={() => setActiveTab('call')} className={`${tabButtonBaseStyles} ${activeTab === 'call' ? activeTabStyles : inactiveTabStyles}`}><PhoneIcon className="w-4 h-4" /><span>Call</span></button>
            <button onClick={() => setActiveTab('sms')} className={`${tabButtonBaseStyles} ${activeTab === 'sms' ? activeTabStyles : inactiveTabStyles}`}><SmsIcon className="w-4 h-4" /><span>SMS</span></button>
            <button onClick={() => setActiveTab('email')} className={`${tabButtonBaseStyles} ${activeTab === 'email' ? activeTabStyles : inactiveTabStyles}`}><EmailIcon className="w-4 h-4" /><span>Email</span></button>
        </div>

        <div className="flex-grow">
            {activeTab === 'call' && renderCallContent()}
            {activeTab === 'sms' && renderSmsContent()}
            {activeTab === 'email' && renderEmailContent()}
        </div>
      </div>
    </div>
  );
};

export default PhoneCallModal;
