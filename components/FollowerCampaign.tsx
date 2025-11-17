import React, { useState } from 'react';
import { User } from '../types';

interface FollowerCampaignProps {
    currentUser: User;
    onStartCampaign: (target: number) => boolean;
}

const FollowerCampaign: React.FC<FollowerCampaignProps> = ({ currentUser, onStartCampaign }) => {
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [targetFollowers, setTargetFollowers] = useState(10);
    const cost = targetFollowers * 100;
    const hasEnoughMBalance = currentUser.mBalance >= cost;

    const handleStart = () => {
        if (hasEnoughMBalance && targetFollowers >= 10) {
           if(onStartCampaign(targetFollowers)) {
               setIsFormVisible(false);
               setTargetFollowers(10);
           }
        }
    };
    
    if (currentUser.seekingFollowers.active) {
        const progress = (currentUser.seekingFollowers.gained / currentUser.seekingFollowers.target) * 100;
        return (
            <div className="mt-8">
                <h3 className="text-xl font-semibold border-b border-brand-surface-light pb-2 mb-4">Follower Growth</h3>
                <p className="text-sm text-brand-text-secondary mb-2">Campaign in progress...</p>
                <div className="w-full bg-brand-surface-light rounded-full h-2.5 mb-2">
                    <div className="bg-brand-secondary h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="text-right text-sm font-medium">
                    {currentUser.seekingFollowers.gained.toLocaleString()} / {currentUser.seekingFollowers.target.toLocaleString()} Followers
                </div>
                <p className="text-xs text-brand-text-secondary mt-4 text-center">Cancelling campaigns is not available in this demo.</p>
            </div>
        );
    }

    return (
        <div className="mt-8">
            <h3 className="text-xl font-semibold border-b border-brand-surface-light pb-2 mb-4">Follower Growth</h3>
            {!isFormVisible ? (
                <button onClick={() => setIsFormVisible(true)} className="w-full bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
                    Boost Followers
                </button>
            ) : (
                <div className="bg-brand-surface-light p-4 rounded-lg">
                    <label htmlFor="followers-target" className="block text-sm font-medium text-brand-text-secondary">How many followers?</label>
                    <input
                        type="number"
                        id="followers-target"
                        min="10"
                        step="10"
                        value={targetFollowers}
                        onChange={(e) => setTargetFollowers(parseInt(e.target.value, 10) || 0)}
                        className="mt-1 w-full bg-brand-bg p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                    <div className={`mt-3 text-sm ${hasEnoughMBalance ? 'text-brand-text-primary' : 'text-red-500'}`}>
                        Cost: <span className="font-bold">M{cost.toLocaleString()}</span>
                        {!hasEnoughMBalance && " (Insufficient Balance)"}
                    </div>
                    <div className="mt-4 flex justify-end space-x-2">
                         <button onClick={() => setIsFormVisible(false)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-full transition duration-300 text-sm">
                            Cancel
                        </button>
                        <button 
                            onClick={handleStart}
                            disabled={!hasEnoughMBalance || targetFollowers < 10}
                            className="bg-brand-primary hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-full transition duration-300 text-sm disabled:bg-gray-500 disabled:cursor-not-allowed"
                        >
                            Start Campaign
                        </button>
                    </div>
                </div>
            )}
             <p className="text-xs text-brand-text-secondary mt-4">
                Offer M100 per follow. Followers must refund M100 to unfollow. To receive rewards, you must be active for 1hr+ daily.
            </p>
        </div>
    );
};

export default FollowerCampaign;
