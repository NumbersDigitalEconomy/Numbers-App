import React from 'react';
import { ServiceOffering } from '../types';
import { CloseIcon, MessengerIcon } from './icons';

interface ServiceViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: ServiceOffering | null;
}

const ServiceViewerModal: React.FC<ServiceViewerModalProps> = ({ isOpen, onClose, service }) => {
  if (!isOpen || !service) return null;

  const handleContact = () => {
    alert(`This would open a conversation with ${service.user.firstName}. Navigation to messenger is not implemented in this modal.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-start z-[102] pt-10 overflow-y-auto">
      <div className="bg-brand-surface p-8 rounded-lg shadow-2xl w-full max-w-2xl relative animate-fade-in my-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-brand-text-secondary hover:text-white">
          <CloseIcon className="w-6 h-6" />
        </button>
        
        <div className="flex items-center mb-6">
            <img src={service.user.avatar} alt={service.user.firstName} className="w-16 h-16 rounded-full object-cover mr-4 border-2 border-brand-secondary"/>
            <div>
                <h2 className="text-2xl font-bold text-brand-text-primary">{service.title}</h2>
                <p className="text-md text-brand-text-secondary">Offered by {service.user.firstName} {service.user.lastName}</p>
            </div>
        </div>

        <div>
            <h3 className="text-lg font-semibold text-brand-secondary border-b border-brand-surface-light pb-2 mb-3">Service Details</h3>
            <p className="text-brand-text-primary whitespace-pre-wrap bg-brand-surface-light p-4 rounded-md max-h-60 overflow-y-auto">{service.description}</p>
        </div>

        <div className="mt-6">
            <h3 className="text-lg font-semibold text-brand-secondary border-b border-brand-surface-light pb-2 mb-3">Rate</h3>
            <p className="text-2xl font-bold text-brand-text-primary">M{service.rate.toLocaleString()} <span className="text-base font-normal text-brand-text-secondary">/ project or engagement</span></p>
        </div>
        
        <div className="mt-8 flex justify-end">
            <button
                onClick={handleContact}
                className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 flex items-center space-x-2"
            >
                <MessengerIcon className="w-5 h-5"/>
                <span>Contact {service.user.firstName}</span>
            </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceViewerModal;