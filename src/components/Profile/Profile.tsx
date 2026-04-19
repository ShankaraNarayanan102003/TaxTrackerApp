import React, { useState, useEffect, useMemo } from 'react';
import { UserDTO } from '../../models/User';
import { validateField } from '../../utils/Validation';
import { useNotification } from '../../context/NotificationContext';
import { Country, State, City } from 'country-state-city';

const Profile: React.FC = () => {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [selectedCountryCode, setSelectedCountryCode] = useState('');
  const [selectedStateCode, setSelectedStateCode] = useState('');
  
  const { showNotification } = useNotification();
  const userId = localStorage.getItem('userId');

  const countries = useMemo(() => Country.getAllCountries(), []);
  const states = useMemo(() => selectedCountryCode ? State.getStatesOfCountry(selectedCountryCode) : [], [selectedCountryCode]);
  const cities = useMemo(() => selectedCountryCode && selectedStateCode ? City.getCitiesOfState(selectedCountryCode, selectedStateCode) : [], [selectedCountryCode, selectedStateCode]);

  useEffect(() => {
    if(userId) fetchProfile();
  }, [userId]);

  const fetchProfile = async () => {
    try {
        const response = await fetch('http://localhost:6600/api/profile/view', {
            method: 'GET',
            headers: { 'userId': userId || '' }
        });
        if(response.ok) {
            const data: UserDTO = await response.json();
            setUser(data);
            
            if (data.address) {
                if (data.address.country) {
                    const c = Country.getAllCountries().find(c => c.name === data.address.country);
                    if (c) {
                        setSelectedCountryCode(c.isoCode);
                        if (data.address.state) {
                            const s = State.getStatesOfCountry(c.isoCode).find(s => s.name === data.address.state);
                            if (s) setSelectedStateCode(s.isoCode);
                        }
                    }
                }
            }
        } else {
            showNotification("Failed to fetch profile data.", 'error');
        }
    } catch(e) {
        console.error(e);
        showNotification("Network error fetching profile.", 'error');
    }
  };

  const handleUpdate = async () => {
    if(!user || !userId) return;
    
    const newErrors: Record<string, string> = {};
    const phoneErr = validateField('phoneNumber', user.phoneNumber);
    if(phoneErr) newErrors['phoneNumber'] = phoneErr;
    
    const addr = user.address;
    if(addr) {
        ['addressLine1', 'city', 'state', 'country', 'pincode'].forEach(key => {
            const val = (addr as any)[key] || '';
            const err = validateField(key, val);
            if(err) newErrors[key] = err;
        });
    }

    if(Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        showNotification("Please correct validation errors.", 'warning');
        return;
    }

    setLoading(true);
    try {
        const response = await fetch('http://localhost:6600/api/profile/update', {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'userId': userId
            },
            body: JSON.stringify(user)
        });
        if(response.ok) {
            showNotification("Profile Updated Successfully", 'success');
            setIsEditing(false);
            setErrors({});
            fetchProfile();
        } else {
            const txt = await response.text();
            showNotification("Update Failed: " + txt, 'error');
        }
    } catch(e) {
        console.error(e);
        showNotification("Network error during update.", 'error');
    } finally {
        setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>, nestedField?: string) => {
    if(!user) return;
    const { name, value } = e.target;
    
    if (nestedField === 'address') {
        setUser({
            ...user,
            address: { ...user.address, [name]: value }
        });
        const err = validateField(name, value);
        setErrors(prev => ({...prev, [name]: err || ''}));
    } else {
        setUser({ ...user, [name]: value });
        const err = validateField(name, value);
        setErrors(prev => ({...prev, [name]: err || ''}));
    }
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      if(!user) return;
      const countryCode = e.target.value;
      const country = countries.find(c => c.isoCode === countryCode);
      
      setSelectedCountryCode(countryCode);
      setSelectedStateCode('');
      
      setUser({
          ...user,
          address: {
              ...user.address,
              country: country ? country.name : '',
              state: '',
              city: ''
          }
      });
      
      setErrors(prev => ({...prev, country: validateField('country', country ? country.name : '')}));
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      if(!user) return;
      const stateCode = e.target.value;
      const state = states.find(s => s.isoCode === stateCode);
      
      setSelectedStateCode(stateCode);
      
      setUser({
          ...user,
          address: {
              ...user.address,
              state: state ? state.name : '',
              city: ''
          }
      });
      setErrors(prev => ({...prev, state: validateField('state', state ? state.name : '')}));
  };

  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      if(!user) return;
      const cityName = e.target.value;
      
      setUser({
          ...user,
          address: {
              ...user.address,
              city: cityName
          }
      });
      setErrors(prev => ({...prev, city: validateField('city', cityName)}));
  };

  if(!user) return <div className="p-10 text-center animate-pulse">Loading Profile...</div>;

  const renderInput = (label: string, name: string, value: string, nested: boolean = false) => {
    const error = errors[name];
    return (
        <div>
            <label className="block text-sm font-bold mb-1 capitalize dark:text-gray-300">
                {label} {isEditing && <span className="text-red-500">*</span>}
            </label>
            <input 
                title='name'
                name={name}
                value={value} 
                onChange={(e) => handleChange(e, nested ? 'address' : undefined)}
                disabled={!isEditing} 
                className={`w-full px-3 py-2 rounded glass-input ${!isEditing ? 'opacity-60 cursor-not-allowed bg-gray-100 dark:bg-gray-800' : 'ring-2 ring-blue-400 bg-white dark:bg-slate-700'} ${error ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : ''}`}
            />
            {isEditing && error && <span className="text-red-500 text-xs mt-1 block font-bold">{error}</span>}
        </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 animate-slide-up">
        <div className="glass-card max-w-3xl mx-auto p-8 rounded-xl shadow-xl relative">
            
            <div className="flex justify-between items-start mb-8 border-b border-gray-200 dark:border-gray-700 pb-4">
                <h1 className="text-3xl font-bold dark:text-white">My Profile</h1>
                
                {!isEditing ? (
                    <button 
                        onClick={() => setIsEditing(true)} 
                        className="text-blue-600 hover:text-blue-800 dark:text-blue-400 p-2 rounded-full hover:bg-blue-50 dark:hover:bg-gray-700 transition"
                        title="Edit Profile"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                        </svg>
                    </button>
                ) : (
                    <div className="flex gap-2">
                        <button 
                            onClick={() => { setIsEditing(false); fetchProfile(); setErrors({}); }} 
                            className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 transition text-sm"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleUpdate} 
                            disabled={loading}
                            className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition shadow text-sm"
                        >
                            {loading ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-bold mb-1 dark:text-gray-300">Name</label>
                    <input 
                        title='name'
                        value={user.name} 
                        disabled 
                        className="w-full px-3 py-2 rounded glass-input opacity-60 cursor-not-allowed bg-gray-100 dark:bg-gray-800"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1 dark:text-gray-300">Email</label>
                    <input 
                        title='email'
                        value={user.email} 
                        disabled 
                        className="w-full px-3 py-2 rounded glass-input opacity-60 cursor-not-allowed bg-gray-100 dark:bg-gray-800"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1 dark:text-gray-300">User ID</label>
                    <input 
                        title='userID'
                        value={user.userId || ''} 
                        disabled 
                        className="w-full px-3 py-2 rounded glass-input opacity-60 cursor-not-allowed bg-gray-100 dark:bg-gray-800"
                    />
                </div>
                {renderInput('Phone Number', 'phoneNumber', user.phoneNumber)}
            </div>

            <div className="mt-8">
                <h3 className="text-xl font-bold mb-4 dark:text-white border-b pb-2">Address Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {renderInput('Address Line 1', 'addressLine1', user.address.addressLine1, true)}
                    {renderInput('Address Line 2', 'addressLine2', user.address.addressLine2 || '', true)}
                    {renderInput('Area', 'area', user.address.area || '', true)}
                    
                    <div>
                        <label className="block text-sm font-bold mb-1 capitalize dark:text-gray-300">
                            Country {isEditing && <span className="text-red-500">*</span>}
                        </label>
                        {isEditing ? (
                            <select 
                                title='country'
                                name="country" 
                                value={selectedCountryCode} 
                                onChange={handleCountryChange}
                                className={`w-full px-3 py-2 rounded glass-input ring-2 ring-blue-400 bg-white dark:bg-slate-700 ${errors.country ? 'border-red-500 bg-red-50' : ''}`}
                            >
                                <option value="">Select Country</option>
                                {countries.map(c => <option key={c.isoCode} value={c.isoCode}>{c.name}</option>)}
                            </select>
                        ) : (
                            <input title='country' value={user.address.country} disabled className="w-full px-3 py-2 rounded glass-input opacity-60 cursor-not-allowed bg-gray-100 dark:bg-gray-800" />
                        )}
                        {isEditing && errors.country && <span className="text-red-500 text-xs mt-1 block font-bold">{errors.country}</span>}
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-1 capitalize dark:text-gray-300">
                            State {isEditing && <span className="text-red-500">*</span>}
                        </label>
                        {isEditing ? (
                            <select 
                                title='state'
                                name="state" 
                                value={selectedStateCode} 
                                onChange={handleStateChange}
                                disabled={!selectedCountryCode}
                                className={`w-full px-3 py-2 rounded glass-input ring-2 ring-blue-400 bg-white dark:bg-slate-700 disabled:opacity-50 ${errors.state ? 'border-red-500 bg-red-50' : ''}`}
                            >
                                <option value="">Select State</option>
                                {states.map(s => <option key={s.isoCode} value={s.isoCode}>{s.name}</option>)}
                            </select>
                        ) : (
                             <input title='state' value={user.address.state} disabled className="w-full px-3 py-2 rounded glass-input opacity-60 cursor-not-allowed bg-gray-100 dark:bg-gray-800" />
                        )}
                        {isEditing && errors.state && <span className="text-red-500 text-xs mt-1 block font-bold">{errors.state}</span>}
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-1 capitalize dark:text-gray-300">
                            City {isEditing && <span className="text-red-500">*</span>}
                        </label>
                        {isEditing ? (
                            <select 
                                title='city'
                                name="city" 
                                value={user.address.city} 
                                onChange={handleCityChange}
                                disabled={!selectedStateCode}
                                className={`w-full px-3 py-2 rounded glass-input ring-2 ring-blue-400 bg-white dark:bg-slate-700 disabled:opacity-50 ${errors.city ? 'border-red-500 bg-red-50' : ''}`}
                            >
                                <option value="">Select City</option>
                                {cities.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                            </select>
                        ) : (
                             <input title='city' value={user.address.city} disabled className="w-full px-3 py-2 rounded glass-input opacity-60 cursor-not-allowed bg-gray-100 dark:bg-gray-800" />
                        )}
                        {isEditing && errors.city && <span className="text-red-500 text-xs mt-1 block font-bold">{errors.city}</span>}
                    </div>

                    {renderInput('Pincode', 'pincode', user.address.pincode, true)}
                </div>
            </div>
        </div>
    </div>
  );
};

export default Profile;