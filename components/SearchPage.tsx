

import React, { useState, useMemo } from 'react';
import { User } from '../types';
import UserProfileCard from './UserProfileCard';
import { SearchIcon, CloseIcon } from './icons';

interface SearchPageProps {
  allUsers: User[];
  onReportUser: (userId: string) => void;
  onBlockUser: (userId: string) => void;
  onClose: () => void;
}

const SearchPage: React.FC<SearchPageProps> = ({ allUsers, onReportUser, onBlockUser, onClose }) => {
  const [filters, setFilters] = useState({
    keyword: '',
    country: '',
    city: '',
    state: '',
    minAge: '',
    maxAge: '',
    gender: '',
    maritalStatus: '',
  });

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const filteredUsers = useMemo(() => {
    return allUsers.filter(user => {
      const keywordLower = filters.keyword.toLowerCase();
      
      const keywordMatch = filters.keyword === '' ||
        (user.firstName.toLowerCase() + ' ' + user.lastName.toLowerCase()).includes(keywordLower) ||
        user.email.toLowerCase().includes(keywordLower) ||
        user.phoneNumber.includes(keywordLower) ||
        user.address.street.toLowerCase().includes(keywordLower) ||
        user.address.city.toLowerCase().includes(keywordLower) ||
        user.address.state.toLowerCase().includes(keywordLower) ||
        user.school?.toLowerCase().includes(keywordLower) ||
        user.business?.toLowerCase().includes(keywordLower) ||
        user.hashtags.some(h => h.toLowerCase().includes(keywordLower)) ||
        user.interests.some(i => i.toLowerCase().includes(keywordLower));

      const countryMatch = filters.country === '' || user.country.toLowerCase().includes(filters.country.toLowerCase());
      const cityMatch = filters.city === '' || user.address.city.toLowerCase().includes(filters.city.toLowerCase());
      const stateMatch = filters.state === '' || user.address.state.toLowerCase().includes(filters.state.toLowerCase());
      const minAgeMatch = filters.minAge === '' || user.age >= parseInt(filters.minAge, 10);
      const maxAgeMatch = filters.maxAge === '' || user.age <= parseInt(filters.maxAge, 10);
      const genderMatch = filters.gender === '' || user.gender === filters.gender;
      const maritalStatusMatch = filters.maritalStatus === '' || user.maritalStatus === filters.maritalStatus;

      return keywordMatch && countryMatch && cityMatch && stateMatch && minAgeMatch && maxAgeMatch && genderMatch && maritalStatusMatch;
    });
  }, [allUsers, filters]);

  return (
    <div className="flex flex-col md:flex-row gap-8 animate-fade-in">
      {/* Filters Sidebar */}
      <aside className="w-full md:w-1/4 lg:w-1/5">
        <div className="bg-brand-surface p-6 rounded-lg sticky top-24">
          <h2 className="text-xl font-bold mb-4">Search Filters</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="keyword" className="block text-sm font-medium text-brand-text-secondary">Keyword</label>
              <div className="relative mt-1">
                <input
                  type="text"
                  name="keyword"
                  id="keyword"
                  value={filters.keyword}
                  onChange={handleFilterChange}
                  placeholder="Name, email, interest..."
                  className="w-full bg-brand-surface-light p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary pl-9 text-sm"
                />
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon className="h-4 w-4 text-gray-400" />
                 </div>
              </div>
            </div>

            <div>
              <label htmlFor="country" className="block text-sm font-medium text-brand-text-secondary">Country</label>
              <input type="text" name="country" id="country" value={filters.country} onChange={handleFilterChange} className="mt-1 w-full bg-brand-surface-light p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm" />
            </div>
            
            <div className="flex gap-2">
                <div>
                    <label htmlFor="city" className="block text-sm font-medium text-brand-text-secondary">City</label>
                    <input type="text" name="city" id="city" value={filters.city} onChange={handleFilterChange} className="mt-1 w-full bg-brand-surface-light p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm" />
                </div>
                <div>
                    <label htmlFor="state" className="block text-sm font-medium text-brand-text-secondary">State</label>
                    <input type="text" name="state" id="state" value={filters.state} onChange={handleFilterChange} className="mt-1 w-full bg-brand-surface-light p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm" />
                </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-brand-text-secondary">Age Range</label>
              <div className="flex items-center gap-2 mt-1">
                <input type="number" name="minAge" value={filters.minAge} onChange={handleFilterChange} placeholder="Min" className="w-full bg-brand-surface-light p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm" />
                <span>-</span>
                <input type="number" name="maxAge" value={filters.maxAge} onChange={handleFilterChange} placeholder="Max" className="w-full bg-brand-surface-light p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm" />
              </div>
            </div>

            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-brand-text-secondary">Gender</label>
              <select name="gender" id="gender" value={filters.gender} onChange={handleFilterChange} className="mt-1 w-full bg-brand-surface-light p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm">
                <option value="">All</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-binary">Non-binary</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="maritalStatus" className="block text-sm font-medium text-brand-text-secondary">Marital Status</label>
              <select name="maritalStatus" id="maritalStatus" value={filters.maritalStatus} onChange={handleFilterChange} className="mt-1 w-full bg-brand-surface-light p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-sm">
                <option value="">All</option>
                <option value="Single">Single</option>
                <option value="In a Relationship">In a Relationship</option>
                <option value="Married">Married</option>
                <option value="Complicated">Complicated</option>
              </select>
            </div>

          </div>
        </div>
      </aside>

      {/* Results */}
      <main className="w-full md:w-3/4 lg:w-4/5">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">User Search</h1>
          <button 
            onClick={onClose} 
            className="text-brand-text-secondary hover:text-white p-2 rounded-full hover:bg-brand-surface-light transition-colors"
            aria-label="Close search"
          >
            <CloseIcon className="w-7 h-7" />
          </button>
        </div>
        {filteredUsers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredUsers.map(user => (
              <UserProfileCard key={user.id} user={user} onReportUser={onReportUser} onBlockUser={onBlockUser} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-brand-surface rounded-lg">
            <h3 className="text-xl font-semibold">No Users Found</h3>
            <p className="text-brand-text-secondary mt-2">Try adjusting your search filters.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default SearchPage;