
import React, { useState, useEffect } from 'react';
import { User, Profession } from '../types';
import { CloseIcon, PhoneIcon, BriefcaseIcon } from './icons';
import { ServiceIcon } from './icons/EmergencyServiceIcons';

interface EmploymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  allUsers: User[];
  onInitiateCall: (phoneNumber: string) => boolean;
  onOfferService: () => void;
}

const EmploymentModal: React.FC<EmploymentModalProps> = ({ isOpen, onClose, currentUser, allUsers, onInitiateCall, onOfferService }) => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [nearbyServices, setNearbyServices] = useState<User[]>([]);
  const [professionFilter, setProfessionFilter] = useState<string>('all');

  // Haversine formula to calculate distance between two points in km
  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  };

  useEffect(() => {
    if (isOpen) {
      setStatus('loading');
      setErrorMessage('');
      setProfessionFilter('all');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const location = { lat: latitude, lng: longitude };
          setUserLocation(location);

          const serviceProfessionals = allUsers.filter(u => u.profession && u.coordinates && u.id !== currentUser.id);
          
          const nearby = serviceProfessionals.filter(prof => {
            if (prof.coordinates) {
              const distance = getDistance(location.lat, location.lng, prof.coordinates.lat, prof.coordinates.lng);
              return distance <= 5; // Within 5 kilometers
            }
            return false;
          });

          setNearbyServices(nearby);
          setStatus('success');
        },
        (error: GeolocationPositionError) => {
          console.error("Geolocation error:", error.message);
          let userMessage = "An unknown error occurred.";
          switch(error.code) {
            case error.PERMISSION_DENIED:
              userMessage = "Location permission denied. Please enable it in your browser settings.";
              break;
            case error.POSITION_UNAVAILABLE:
              userMessage = "Location information is unavailable at the moment.";
              break;
            case error.TIMEOUT:
              userMessage = "The request to get your location timed out.";
              break;
          }
          setErrorMessage(userMessage);
          setStatus('error');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  }, [isOpen, allUsers, currentUser.id]);

  const filteredServices = professionFilter === 'all' 
    ? nearbyServices 
    : nearbyServices.filter(u => u.profession === professionFilter);

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return <p className="text-center animate-pulse">Finding nearby services...</p>;
      case 'error':
        return (
            <div className="text-center">
                <p className="text-red-400 font-semibold">Could not get your location.</p>
                <p className="text-sm mt-1">{errorMessage}</p>
            </div>
        );
      case 'success':
        return (
          <>
            <div className="mb-4">
              <label htmlFor="profession-filter" className="block text-sm font-medium text-brand-text-secondary mb-1">Filter by Profession</label>
              <select 
                id="profession-filter"
                value={professionFilter}
                onChange={e => setProfessionFilter(e.target.value)}
                className="w-full bg-brand-surface-light p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
              >
                <option value="all">All Available Services</option>
                {Object.values(Profession).map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            {filteredServices.length === 0 ? (
                <p className="text-center py-4">
                  {professionFilter === 'all' 
                    ? "No services found within 5km of your location." 
                    : `No ${professionFilter}s found within 5km.`}
                </p>
            ) : (
              <div className="space-y-3">
                {filteredServices.map(user => (
                  <div key={user.id} className="bg-brand-surface-light p-3 rounded-lg flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="text-brand-secondary">
                        {user.emergencyContactInfo ? <ServiceIcon type={user.emergencyContactInfo!.serviceType} /> : <div className="w-8 h-8"></div>}
                      </div>
                      <div>
                        <p className="font-bold">{user.firstName} {user.lastName} <span className="text-sm font-normal text-brand-text-secondary">({user.profession})</span></p>
                        <p className="text-sm text-brand-text-secondary">{user.emergencyContactInfo?.stationName || `${user.address.city}, ${user.address.state}`}</p>
                        <p className="text-sm font-mono mt-1">{user.worldPhoneNumber}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => onInitiateCall(user.worldPhoneNumber)}
                      className="bg-green-600 hover:bg-green-700 text-white font-bold p-3 rounded-full transition-colors"
                      aria-label={`Call ${user.firstName} ${user.lastName}`}
                    >
                      <PhoneIcon className="w-6 h-6" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        );
      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-start z-[102] p-4 pt-10">
      <div className="bg-brand-surface rounded-lg shadow-2xl w-full max-w-lg relative flex flex-col h-auto max-h-[85vh]">
        <div className="p-4 border-b border-brand-surface-light flex justify-between items-center">
          <h2 className="text-2xl font-bold text-brand-secondary">Employment</h2>
          <button onClick={onClose} className="text-brand-text-secondary hover:text-white">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
           <div className="mb-6">
             <button 
                onClick={onOfferService}
                className="w-full flex items-center justify-center space-x-2 bg-brand-primary hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 shadow-md"
             >
                <BriefcaseIcon className="w-5 h-5" />
                <span>Post a Job / Offer Service</span>
             </button>
             <p className="text-xs text-center text-brand-text-secondary mt-2">Looking for work? Post your service here.</p>
          </div>
          <h3 className="text-lg font-bold mb-4 text-brand-text-primary">Nearby Professionals</h3>
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default EmploymentModal;
