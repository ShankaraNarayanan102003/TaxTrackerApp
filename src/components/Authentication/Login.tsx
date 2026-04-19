import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserDTO } from '../../models/User';
import { validateField } from '../../utils/Validation';
import { VALIDATION_MESSAGES } from '../../utils/Messages';
import { useNotification } from '../../context/NotificationContext';

interface LoginProps {
  setIsLoggedIn: (val: boolean) => void;
}

const Login: React.FC<LoginProps> = ({ setIsLoggedIn }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email) { showNotification(VALIDATION_MESSAGES.USER_EMAIL_REQUIRED, 'warning'); return; }
    const emailErr = validateField('email', formData.email);
    if (emailErr) { showNotification(emailErr, 'warning'); return; }
    
    if (!formData.password) { showNotification(VALIDATION_MESSAGES.USER_PASSWORD_REQUIRED, 'warning'); return; }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:6600/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const user: UserDTO = await response.json();
        
        if (user && user.userId) {
            localStorage.setItem('userId', user.userId.toString());
            localStorage.setItem('userEmail', user.email);
            localStorage.setItem('userName', user.name);
            localStorage.setItem('userPhone', user.phoneNumber);
            
            setIsLoggedIn(true);
            showNotification("Login successful!", "success");
            navigate('/dashboard');
        } else {
            showNotification("Login successful but failed to retrieve user details.", "error");
        }
      } else {
        const text = await response.text();
        try {
            const jsonError = JSON.parse(text);
            showNotification(jsonError.message || 'Invalid credentials', 'error');
        } catch {
            showNotification(text || 'Invalid credentials', 'error');
        }
      }
    } catch (err) {
      console.error(err);
      showNotification('Unable to connect to the server. Please check your internet connection.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] animate-slide-up">
      <div className="w-full max-w-md p-8 rounded-2xl glass-card shadow-2xl">
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-800 dark:text-white">Welcome Back</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Email Address</label>
            <input
              title='email'
              type="email"
              name="email"
              required
              className="w-full px-4 py-2 rounded-lg glass-input focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              onChange={handleChange}
              value={formData.email}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Password</label>
            <input
              title='password'
              type="password"
              name="password"
              required
              className="w-full px-4 py-2 rounded-lg glass-input focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              onChange={handleChange}
              value={formData.password}
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg transform transition hover:scale-[1.02] disabled:opacity-50"
          >
            {loading ? 'Logging In...' : 'Login'}
          </button>
        </form>
        <p className="mt-4 text-center text-gray-600 dark:text-gray-400">
          Don't have an account? <span className="text-blue-500 cursor-pointer hover:underline" onClick={() => navigate('/register')}>Register</span>
        </p>
      </div>
    </div>
  );
};

export default Login;