import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Country, State, City } from 'country-state-city';
import { validateField } from '../../utils/Validation';
import { UserDTO } from '../../models/User';
import { VALIDATION_MESSAGES } from '../../utils/Messages';
import { useNotification } from '../../context/NotificationContext';

const Registration: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const [termsRead, setTermsRead] = useState(false);
  const [privacyRead, setPrivacyRead] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const [selectedCountryCode, setSelectedCountryCode] = useState('');
  const [selectedStateCode, setSelectedStateCode] = useState('');

  const [formData, setFormData] = useState<UserDTO & { confirmPassword?: string }>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    gender: '' as any, 
    address: {
      addressLine1: '',
      addressLine2: '',
      area: '',
      city: '',
      state: '',
      country: '',
      pincode: ''
    }
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const countries = useMemo(() => Country.getAllCountries(), []);
  const states = useMemo(() => selectedCountryCode ? State.getStatesOfCountry(selectedCountryCode) : [], [selectedCountryCode]);
  const cities = useMemo(() => selectedCountryCode && selectedStateCode ? City.getCitiesOfState(selectedCountryCode, selectedStateCode) : [], [selectedCountryCode, selectedStateCode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (['addressLine1', 'addressLine2', 'area', 'city', 'state', 'country', 'pincode'].includes(name)) {
      setFormData(prev => ({
        ...prev,
        address: { ...prev.address, [name]: value }
      }));
      
      const errorMsg = validateField(name, value);
      setErrors(prev => {
        const newErrors = { ...prev };
        if (errorMsg) newErrors[name] = errorMsg;
        else delete newErrors[name];
        return newErrors;
      });

    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
      
      if (name === 'confirmPassword') {
          if (value !== formData.password) {
              setErrors(prev => ({ ...prev, confirmPassword: VALIDATION_MESSAGES.USER_CONFIRM_PASSWORD_REQUIRED }));
          } else {
              setErrors(prev => {
                  const newE = { ...prev };
                  delete newE.confirmPassword;
                  return newE;
              });
          }
      } else if (name === 'password' && formData.confirmPassword) {
           const errorMsg = validateField(name, value);
           setErrors(prev => {
             const newErrors = { ...prev };
             if (errorMsg) newErrors[name] = errorMsg;
             else delete newErrors[name];
             
             if (value !== formData.confirmPassword) {
                 newErrors.confirmPassword = VALIDATION_MESSAGES.USER_CONFIRM_PASSWORD_REQUIRED;
             } else {
                 delete newErrors.confirmPassword;
             }
             return newErrors;
           });
      } else {
          const errorMsg = validateField(name, value);
          setErrors(prev => {
            const newErrors = { ...prev };
            if (errorMsg) newErrors[name] = errorMsg;
            else delete newErrors[name];
            return newErrors;
          });
      }
    }
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const countryCode = e.target.value;
      const country = countries.find(c => c.isoCode === countryCode);
      
      setSelectedCountryCode(countryCode);
      setSelectedStateCode('');
      
      setFormData(prev => ({
          ...prev,
          address: {
              ...prev.address,
              country: country ? country.name : '',
              state: '',
              city: ''
          }
      }));
      
      const err = validateField('country', country ? country.name : '');
      setErrors(prev => ({ ...prev, country: err || '' }));
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const stateCode = e.target.value;
      const state = states.find(s => s.isoCode === stateCode);

      setSelectedStateCode(stateCode);
      
      setFormData(prev => ({
          ...prev,
          address: {
              ...prev.address,
              state: state ? state.name : '',
              city: ''
          }
      }));

      const err = validateField('state', state ? state.name : '');
      setErrors(prev => ({ ...prev, state: err || '' }));
  };

  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const cityName = e.target.value;
      
      setFormData(prev => ({
          ...prev,
          address: {
              ...prev.address,
              city: cityName
          }
      }));

      const err = validateField('city', cityName);
      setErrors(prev => ({ ...prev, city: err || '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!agreed) {
        showNotification("You must agree to the Terms and Privacy Policy to register.", 'warning');
        return;
    }

    const newErrors: Record<string, string> = {};
    
    ['name', 'email', 'password', 'phoneNumber', 'gender'].forEach(key => {
        const val = (formData as any)[key];
        const err = validateField(key, val);
        if (err) newErrors[key] = err;
    });

    if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = VALIDATION_MESSAGES.USER_CONFIRM_PASSWORD_REQUIRED;
    }

    ['addressLine1', 'city', 'state', 'country', 'pincode'].forEach(key => {
        const val = (formData.address as any)[key];
        const err = validateField(key, val);
        if (err) newErrors[key] = err;
    });

    if(Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        showNotification("Please correct validation errors highlighted in the form.", 'error');
        return;
    }

    setLoading(true);
    const { confirmPassword, ...apiPayload } = formData;
    
    try {
      const response = await fetch('http://localhost:6600/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiPayload),
      });

      if (response.ok) {
        showNotification("User Registered Successfully!", 'success');
        navigate('/login');
      } else {
        const txt = await response.text();
        showNotification("Registration Failed: " + txt, 'error');
      }
    } catch (err) {
      console.error(err);
      showNotification("Registration Failed: Network Error", 'error');
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (label: string, name: string, type: string = "text", isAddress = false, required = true) => {
    const value = isAddress ? (formData.address as any)[name] : (formData as any)[name];
    const error = errors[name];

    return (
      <div className="mb-4">
        <label className="block text-sm font-semibold mb-1 dark:text-gray-200">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
          title='name'
          type={type}
          name={name}
          value={value}
          onChange={handleChange}
          required={required}
          className={`w-full px-3 py-2 rounded glass-input focus:ring-2 focus:ring-blue-500 outline-none ${error ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''}`}
        />
        {error && <span className="text-red-500 text-xs mt-1 block font-bold">{error}</span>}
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 animate-slide-up">
      <div className="glass-card max-w-4xl mx-auto p-8 rounded-xl shadow-2xl">
        <h2 className="text-3xl font-bold mb-6 text-center text-blue-600 dark:text-blue-400">Register Account</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="space-y-2">
              <h3 className="text-xl font-semibold border-b pb-2 mb-4 dark:text-white">Personal Information</h3>
              {renderInput("Full Name", "name")}
              {renderInput("Email", "email", "email")}
              {renderInput("Password", "password", "password")}
              {renderInput("Confirm Password", "confirmPassword", "password")}
              {renderInput("Phone Number", "phoneNumber")}
              
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-1 dark:text-gray-200">Gender <span className="text-red-500">*</span></label>
                <select 
                    title='gender'
                    name="gender" 
                    value={formData.gender} 
                    onChange={handleChange} 
                    className={`w-full px-3 py-2 rounded glass-input outline-none ${errors.gender ? 'border-red-500 bg-red-50' : ''}`}
                >
                    <option value="">Select Gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHERS">Others</option>
                </select>
                {errors.gender && <span className="text-red-500 text-xs mt-1 block font-bold">{errors.gender}</span>}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-semibold border-b pb-2 mb-4 dark:text-white">Address Details</h3>
              {renderInput("Address Line 1", "addressLine1", "text", true)}
              {renderInput("Address Line 2", "addressLine2", "text", true, false)}
              
              <div className="mb-4">
                  <label className="block text-sm font-semibold mb-1 dark:text-gray-200">Country <span className="text-red-500">*</span></label>
                  <select 
                    title='country'
                    name="country"
                    value={selectedCountryCode}
                    onChange={handleCountryChange}
                    className={`w-full px-3 py-2 rounded glass-input outline-none ${errors.country ? 'border-red-500 bg-red-50' : ''}`}
                  >
                      <option value="">Select Country</option>
                      {countries.map(c => (
                          <option key={c.isoCode} value={c.isoCode}>{c.name}</option>
                      ))}
                  </select>
                  {errors.country && <span className="text-red-500 text-xs mt-1 block font-bold">{errors.country}</span>}
              </div>


              <div className="grid grid-cols-2 gap-4">
                  <div className="mb-4">
                    <label className="block text-sm font-semibold mb-1 dark:text-gray-200">State <span className="text-red-500">*</span></label>
                    <select
                        title='state' 
                        name="state"
                        value={selectedStateCode}
                        onChange={handleStateChange}
                        disabled={!selectedCountryCode}
                        className={`w-full px-3 py-2 rounded glass-input outline-none disabled:opacity-50 ${errors.state ? 'border-red-500 bg-red-50' : ''}`}
                    >
                        <option value="">Select State</option>
                        {states.map(s => (
                            <option key={s.isoCode} value={s.isoCode}>{s.name}</option>
                        ))}
                    </select>
                    {errors.state && <span className="text-red-500 text-xs mt-1 block font-bold">{errors.state}</span>}
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-semibold mb-1 dark:text-gray-200">City <span className="text-red-500">*</span></label>
                    <select 
                        title='city'
                        name="city"
                        value={formData.address.city}
                        onChange={handleCityChange}
                        disabled={!selectedStateCode}
                        className={`w-full px-3 py-2 rounded glass-input outline-none disabled:opacity-50 ${errors.city ? 'border-red-500 bg-red-50' : ''}`}
                    >
                        <option value="">Select City</option>
                        {cities.map(c => (
                            <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                    </select>
                    {errors.city && <span className="text-red-500 text-xs mt-1 block font-bold">{errors.city}</span>}
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {renderInput("Area", "area", "text", true, false)}
                {renderInput("Pincode", "pincode", "text", true)}
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
             <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-sm dark:text-gray-300 mb-2">
                <p className="font-semibold text-gray-700 dark:text-gray-200">Please read the documents to enable registration:</p>
                <div className="flex gap-4">
                    <button 
                        type="button" 
                        onClick={() => setShowTerms(true)} 
                        className={`underline font-bold ${termsRead ? 'text-green-600' : 'text-blue-500'}`}
                    >
                        {termsRead ? '✓ Terms Read' : 'Terms and Conditions'}
                    </button>
                    <button 
                        type="button" 
                        onClick={() => setShowPrivacy(true)} 
                        className={`underline font-bold ${privacyRead ? 'text-green-600' : 'text-blue-500'}`}
                    >
                        {privacyRead ? '✓ Privacy Read' : 'Privacy Policy'}
                    </button>
                </div>
             </div>
             
             <div className="flex items-center justify-center gap-2 mt-2">
                <input 
                    type="checkbox" 
                    id="agree" 
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    disabled={!termsRead || !privacyRead}
                    className="w-5 h-5 cursor-pointer disabled:cursor-not-allowed" 
                />
                <label htmlFor="agree" className={`select-none ${(!termsRead || !privacyRead) ? 'text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
                    I agree to the Terms and Conditions and Privacy Policy
                </label>
             </div>
          </div>

          <button
            type="submit"
            disabled={loading || !agreed}
            className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Registering...' : 'Complete Registration'}
          </button>
        </form>
      </div>
      
      {showTerms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in p-4">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg max-w-2xl w-full shadow-2xl flex flex-col max-h-[80vh]">
                <h3 className="text-xl font-bold mb-4 dark:text-white border-b pb-2">Terms and Conditions</h3>
                <div className="overflow-y-auto mb-4 text-sm text-gray-700 dark:text-gray-300 space-y-4 pr-2">
                    <p className="font-bold">TERMS AND CONDITIONS<br/></p>

                    <p><strong>1. Introduction</strong><br/>
                    Welcome to TaxTracker. By accessing or using our platform, you agree to comply with these terms. TaxTracker is a web-based platform designed to streamline tax filing and management for individual taxpayers in India.</p>

                    <p><strong>2. User Accounts</strong><br/>
                    - Registration: To use certain features, you must register by providing accurate personal information, including your name, email, address, and mobile number.<br/>
                    - Security: You are responsible for maintaining the confidentiality of your login credentials. Your password must meet our security criteria (uppercase, lowercase, digit, special character, 7-20 characters).<br/>
                    - Session Management: For security, user sessions may time out automatically. You agree to log out after each session to prevent unauthorized access.</p>

                    <p><strong>3. Usage of Services</strong><br/>
                    - Transaction Tracking: You may use the platform to view and track yearly transactions. You acknowledge that accurate tracking depends on the data provided by your organization or uploaded by you.<br/>
                    - Form 90C Submission: You are responsible for the accuracy of all data entered in Form 90C. Submitting false or misleading information is a violation of these terms.<br/>
                    - Document Uploads: You agree to upload only valid supporting documents (PAN, Aadhaar) in PDF or JPG format, with a maximum file size of 2MB.</p>

                    <p><strong>4. Prohibited Activities</strong><br/>
                    You agree not to:<br/>
                    - Upload files that contain viruses or malicious code.<br/>
                    - Attempt to access data belonging to other users.<br/>
                    - Use the platform for any fraudulent tax activities.</p>

                    <p><strong>5. Limitation of Liability</strong><br/>
                    TaxTracker strives for high reliability, but we do not guarantee that the platform will be error-free or uninterrupted. We are not liable for any penalties or losses incurred due to incorrect tax filings resulting from user error or platform downtime.</p>

                    <p><strong>6. Updates to Terms</strong><br/>
                    We may update these terms at any time. Continued use of the platform constitutes acceptance of the new terms.</p>
                </div>
                <div className="flex gap-4 pt-2">
                    <button onClick={() => setShowTerms(false)} className="flex-1 py-2 border border-gray-300 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-50">Close</button>
                    <button 
                        onClick={() => { setTermsRead(true); setShowTerms(false); }} 
                        className="flex-1 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 shadow"
                    >
                        I Read and Understood
                    </button>
                </div>
            </div>
        </div>
      )}

      {showPrivacy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in p-4">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg max-w-2xl w-full shadow-2xl flex flex-col max-h-[80vh]">
                <h3 className="text-xl font-bold mb-4 dark:text-white border-b pb-2">Privacy Policy</h3>
                <div className="overflow-y-auto mb-4 text-sm text-gray-700 dark:text-gray-300 space-y-4 pr-2">
                    <p className="font-bold">PRIVACY POLICY<br/></p>

                    <p><strong>1. Information We Collect</strong><br/>
                    - Personal Information: We collect your name, email address, mobile number, and residential address during registration.<br/>
                    - Financial Data: We process transaction details, including organization names, amounts, tax deductions (TDS/TCS), and financial year data.<br/>
                    - Documents: We store uploaded documents such as PAN cards and Aadhaar cards required for Form 90C submission.</p>

                    <p><strong>2. How We Use Your Information</strong><br/>
                    - Service Provision: To enable user login, transaction tracking, and the generation/submission of Form 90C.<br/>
                    - Communication: To send registration confirmations, submission receipts, and important account alerts.<br/>
                    - Analysis: To allow you to download and analyze your transaction data for tax planning.</p>

                    <p><strong>3. Data Security</strong><br/>
                    We implement robust security measures to protect your data, including:<br/>
                    - Encryption: Protecting data from unauthorized access.<br/>
                    - Secure Sessions: Using short-lived sessions and automatic timeouts.<br/>
                    - Password Hashing: Storing passwords in a hashed format, not plain text.</p>

                    <p><strong>4. Data Sharing</strong><br/>
                    We do not sell your personal data. Information is only shared with relevant tax authorities when you explicitly submit Form 90C or as required by law.</p>

                    <p><strong>5. Your Rights</strong><br/>
                    - Access & Correction: You can view your profile and transaction history at any time. You may update your personal details (address, contact info) via the profile management section.<br/>
                    - Data Download: You have the right to download your transaction records in JSON, Excel, PDF format.</p>

                    <p><strong>6. Contact Us</strong><br/>
                    If you have questions about this policy, please contact our support team.</p>
                </div>
                <div className="flex gap-4 pt-2">
                    <button onClick={() => setShowPrivacy(false)} className="flex-1 py-2 border border-gray-300 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-50">Close</button>
                    <button 
                        onClick={() => { setPrivacyRead(true); setShowPrivacy(false); }} 
                        className="flex-1 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 shadow"
                    >
                        I Read and Understood
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Registration;