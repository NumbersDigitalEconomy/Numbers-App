import React from 'react';
import { ServiceOffering } from '../types';

interface AvailableServicesProps {
  services: ServiceOffering[];
  onViewService: (service: ServiceOffering) => void;
}

const AvailableServices: React.FC<AvailableServicesProps> = ({ services, onViewService }) => {
  return (
    <aside className="w-80 p-6 bg-brand-surface rounded-lg">
      <h3 className="text-xl font-bold border-b border-brand-surface-light pb-2 mb-4 text-brand-secondary">
        🤝 Available Services
      </h3>
      <div className="space-y-4 max-h-[calc(100vh - 500px)] overflow-y-auto">
        {services.length > 0 ? (
          services.map(service => (
            <div
              key={service.id}
              onClick={() => onViewService(service)}
              className="bg-brand-surface-light p-3 rounded-md cursor-pointer hover:bg-brand-surface-light/80 transition-colors"
            >
              <div className="flex items-center space-x-3 mb-2">
                <img src={service.user.avatar} alt={service.user.firstName} className="w-8 h-8 rounded-full object-cover" />
                <p className="font-semibold text-sm truncate">{service.user.firstName} {service.user.lastName}</p>
              </div>
              <p className="font-bold text-brand-text-primary text-sm">{service.title}</p>
              <p className="text-xs text-brand-text-secondary mt-1">Rate: M{service.rate.toLocaleString()} / project</p>
              <div className="inline-flex items-center text-xs mt-2 bg-green-500/20 text-green-300 rounded-full px-2 py-1">
                <span className="font-bold">Earn M{service.viewOffer.toLocaleString()} to view</span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-brand-text-secondary text-center py-4">
            No services being offered right now.
          </p>
        )}
      </div>
    </aside>
  );
};

export default AvailableServices;
