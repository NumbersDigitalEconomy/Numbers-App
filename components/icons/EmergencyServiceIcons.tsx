import React from 'react';
import { EmergencyServiceType } from '../../types';

export const PoliceIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-3zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12.99H5V6.3l7-3.11v10.8z"/>
    </svg>
);

export const DoctorIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 8h-1V6h-2v2h-2v2h2v2h2v-2h1V8zM5 19h14v-2H5v2zm-2-4h18v-2H3v2zm4-6H5v3c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4V9h-2v3h-2V9h-2v3H9V9H7v3z"/>
    </svg>
);

export const NurseIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 3L1 9l4 2.18v6.32L12 21l7-3.5V11.18L23 9l-3-1.68V5h-2v2.18L12 3zm-1 6h2v2h-2V9zm0 4h2v5h-2v-5z"/>
    </svg>
);

export const FirefighterIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.25c-5.12 3.6-8 7.3-8 10.36C4 20 11 22 12 22s8-2 8-9.39c0-3.06-2.88-6.76-8-10.36zm0 17.14c-1.85-.4-3.5-1.42-3.5-3.03 0-.6.2-1.15.54-1.6.35-.45.83-.8 1.46-1.05.63-.25 1.3-.25 1.93 0 .63.25 1.11.6 1.46 1.05.34.45.54 1 .54 1.6 0 1.61-1.65 2.63-3.5 3.03z"/>
    </svg>
);

export const AmbulanceIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 8h-3V6c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h1v-2.13c-.69-.34-1.13-1.02-1-1.87.16-1.01.99-1.84 2-2h12c1.01.16 1.84.99 2 2 .13.85-.31 1.53-1 1.87V20h1c1.1 0 2-.9 2-2v-8c0-1.1-.9-2-2-2zM8.5 16c-.83 0-1.5-.67-1.5-1.5S7.67 13 8.5 13s1.5.67 1.5 1.5S9.33 16 8.5 16zm7 0c-.83 0-1.5-.67-1.5-1.5S14.67 13 15.5 13s1.5.67 1.5 1.5S16.33 16 15.5 16zM9 6h6v2H9V6zm4 5h-2v2h-2v-2H7v-2h2V9h2v2h2v2z"/>
    </svg>
);

export const LawyerIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/>
    </svg>
);

export const CivilDefenseIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5L12 1zm0 0"/>
    </svg>
);

export const ServiceIcon: React.FC<{ type: EmergencyServiceType, className?: string }> = ({ type, className }) => {
    switch (type) {
        case EmergencyServiceType.POLICE: return <PoliceIcon className={className} />;
        case EmergencyServiceType.DOCTOR: return <DoctorIcon className={className} />;
        case EmergencyServiceType.NURSE: return <NurseIcon className={className} />;
        case EmergencyServiceType.FIREFIGHTER: return <FirefighterIcon className={className} />;
        case EmergencyServiceType.AMBULANCE: return <AmbulanceIcon className={className} />;
        case EmergencyServiceType.LAWYER: return <LawyerIcon className={className} />;
        case EmergencyServiceType.CIVIL_DEFENSE: return <CivilDefenseIcon className={className} />;
        default: return null;
    }
};