import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import logo from '../../assets/icons/galactic-senate-brands-solid-full.svg';

interface NavBarProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (value: boolean) => void;
  userEmail: string | null;
}

const NavBar: React.FC<NavBarProps> = ({ isDarkMode, toggleTheme, isLoggedIn, setIsLoggedIn, userEmail }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
        if(userEmail) {
            await fetch('http://localhost:6600/api/users/logout', {
                method: 'POST',
                headers: {
                    'email': userEmail
                }
            });
        }
    } catch (e) {
        console.error("Logout error", e);
    } finally {
        setIsLoggedIn(false);
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userId');
        navigate('/');
    }
  };

  const isActive = (path: string) => location.pathname === path ? 'border-b-2 border-blue-500 text-blue-500' : '';

  return (
    <nav className="sticky top-0 z-50 w-full glass-card shadow-md px-6 py-4 flex justify-between items-center transition-colors duration-300">
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
        <img src={logo} alt="Logo"/>
        <span className="text-xl font-bold tracking-wide text-blue-600 dark:text-blue-400">TaxTracker</span>
      </div>

      <div className="flex items-center gap-6">
        <button 
          onClick={toggleTheme} 
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition"
          aria-label="Toggle Theme"
        >
          {isDarkMode ? (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-yellow-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-slate-700">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
            </svg>
          )}
        </button>

        {!isLoggedIn ? (
          <div className="flex gap-4">
            <Link to="/login" className={`font-medium hover:text-blue-500 transition ${isActive('/login')}`}>Login</Link>
            <Link to="/register" className={`font-medium hover:text-blue-500 transition ${isActive('/register')}`}>Register</Link>
          </div>
        ) : (
          <div className="flex gap-4 items-center">
            <Link to="/dashboard" className={`font-medium hover:text-blue-500 transition ${isActive('/dashboard')}`}>Dashboard</Link>
            <Link to="/form90c" className={`font-medium hover:text-blue-500 transition ${isActive('/form90c')}`}>Form 90C</Link>
            <Link to="/profile" className={`font-medium hover:text-blue-500 transition ${isActive('/profile')}`}>Profile</Link>
            <button 
                onClick={handleLogout} 
                className="px-4 py-1.5 rounded-lg bg-red-500 text-white hover:bg-red-600 transition shadow-sm font-medium"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default NavBar;