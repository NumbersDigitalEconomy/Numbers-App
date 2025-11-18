import React, { useState } from 'react';

const ChevronDownIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
);

const AboutApp: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="mt-8">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center text-left text-xl font-semibold border-b border-brand-surface-light pb-2 mb-4"
                aria-expanded={isOpen}
                aria-controls="about-app-content"
            >
                <span>How 'N' Works</span>
                <ChevronDownIcon className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div id="about-app-content" className="space-y-4 text-sm text-brand-text-secondary animate-fade-in">
                    <div>
                        <h4 className="font-bold text-brand-text-primary mb-1">Welcome to N - The Numbers App!</h4>
                        <p>N is a social media platform built on a simple idea: every interaction has value. Here, your content and engagement can generate real earnings through our digital economy.</p>
                    </div>

                    <div>
                        <h4 className="font-bold text-brand-text-primary mb-1">The 'N' Economy: M-Points & USD</h4>
                        <ul className="list-disc list-inside space-y-2">
                            <li>
                                <strong>M-Points:</strong> This is the platform's currency for all activities. You can deposit USD to get M-points in your Wallet. <span className="font-semibold text-brand-secondary">1.00 USD converts to M50,000</span> when depositing.
                            </li>
                            <li>
                                <strong>USD Earnings:</strong> M-points you earn are instantly converted to USD. The conversion rate is tiered to reward larger earnings!
                                <ul className="list-['-_'] list-inside ml-4 mt-1 space-y-1">
                                    <li><strong>Standard Rate:</strong> Transactions below M200,000 convert at a rate of <span className="font-semibold text-brand-secondary">M100,000 to $0.50 USD</span>.</li>
                                    <li><strong>Premium Rate:</strong> For transactions of M200,000 or more, you get a better rate of <span className="font-semibold text-brand-primary">M100,000 to $0.60 USD</span>!</li>
                                    <li><strong>Gifts/Donations:</strong> M-points received as gifts are always converted at the standard rate, regardless of the amount.</li>
                                </ul>
                            </li>
                            <li>
                                <strong>Platform Share:</strong> Users get <span className="font-semibold text-brand-primary">50%</span> of all earned M-points, except for Gifts and products purchased from the Shopping Mall which have their own M-points share rates.
                            </li>
                            <li>
                                <strong>Convert USD to M:</strong> You can manually convert your earned USD back into M-points at any time in your Wallet, giving you more to spend on platform activities.
                            </li>
                            <li>
                                <strong>Content Costs:</strong> Uploading content costs M-points. Videos over 1 gigabyte cost M100 to upload.
                            </li>
                             <li>
                                <strong>Self-Interaction:</strong> To provide flexibility, you can interact with your own posts or stream your own videos. Doing so will deduct M-points from your balance and add the corresponding value to your USD balance.
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-bold text-brand-text-primary mb-1">The World Phone</h4>
                        <ul className="list-disc list-inside space-y-2">
                            <li>
                                <strong>Your Unique Number:</strong> Upon signing up, you are assigned a unique <span className="font-semibold text-brand-secondary">World Phone number</span>. It's a fully functional direct number, formatted just like a real phone number with a country code and random digits. No two users have the same number.
                            </li>
                            <li>
                                <strong>Your Notification Hub:</strong> Your World Phone is your central point for all notifications: deposits, withdrawals, new posts by users you follow, likes, comments, DMs, gifted M-points, and even SMS and emails sent via the World Phone feature.
                            </li>
                             <li>
                                <strong>Verification:</strong> For security, your World Phone is verified using your real, direct phone number. You can update your verification number anytime, as long as you can receive the verification code sent to it.
                            </li>
                             <li>
                                <strong>Calling:</strong> You can call other World Phone numbers at extremely cheap rates: just <span className="font-semibold text-brand-secondary">M100 for a ten-minute call</span>.
                            </li>
                        </ul>
                    </div>
                    
                    <div>
                        <h4 className="font-bold text-brand-text-primary mb-1">How to Earn</h4>
                        <ul className="list-disc list-inside space-y-2">
                            <li>
                                <strong>As a Creator:</strong> Post content or go live. You'll earn USD from every interaction and from the total watch time on your videos.
                            </li>
                            <li>
                                <strong>By Sharing Content:</strong> Share another user's post for a small M-point fee. You'll receive a <span className="font-semibold text-brand-primary">40% commission</span> on all earnings your followers generate on that post.
                            </li>
                             <li>
                                <strong>From Followers:</strong> Users can offer you M-points to accept their follow request. You can also run "Follower Growth" campaigns to attract new followers by offering them M-points.
                            </li>
                        </ul>
                    </div>
                     <div>
                        <h4 className="font-bold text-brand-text-primary mb-1">Community Safety</h4>
                        <p>You can report inappropriate content or behavior by clicking the <span className="font-semibold text-brand-primary">three-dots icon</span> on any post, comment, or user profile. You can also <span className="font-semibold text-red-400">block</span> users to stop seeing their content immediately.</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AboutApp;