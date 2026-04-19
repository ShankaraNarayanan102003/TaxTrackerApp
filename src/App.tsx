import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './components/Navigation/NavBar';
import Footer from './components/Common/Footer';
import Home from './components/Home/Home';
import Login from './components/Authentication/Login';
import Registration from './components/Authentication/Registration';
import Dashboard from './components/Dashboard/Dashboard';
import TransactionHistory from './components/Transactions/TransactionHistory';
import Form90C from './components/Form90C/Form90C';
import SubmittedForms from './components/Form90C/SubmittedForms';
import Profile from './components/Profile/Profile';
import { NotificationProvider, useNotification } from './context/NotificationContext';
import NotificationToast from './components/Common/NotificationToast';

const AppContent: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { showNotification } = useNotification();
  
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return !!localStorage.getItem('userEmail');
  });
  
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userPhone');
    showNotification("Session expired due to inactivity.", "warning");
    window.location.hash = '/';
  }, [showNotification]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const resetTimer = () => {
      if (!isLoggedIn) return;
      clearTimeout(timer);
      timer = setTimeout(handleLogout, 300000); 
    };

    if (isLoggedIn) {
      window.addEventListener('mousemove', resetTimer);
      window.addEventListener('keypress', resetTimer);
      window.addEventListener('click', resetTimer);
      resetTimer();
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keypress', resetTimer);
      window.removeEventListener('click', resetTimer);
    };
  }, [isLoggedIn, handleLogout]);

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <NotificationToast />
        <NavBar 
            isDarkMode={isDarkMode} 
            toggleTheme={toggleTheme} 
            isLoggedIn={isLoggedIn}
            setIsLoggedIn={setIsLoggedIn}
            userEmail={localStorage.getItem('userEmail')}
        />
        <main className="flex-grow">
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
                <Route path="/register" element={<Registration />} />
                
                <Route path="/dashboard" element={isLoggedIn ? <Dashboard /> : <Navigate to="/login" />} />
                <Route path="/transactions" element={isLoggedIn ? <TransactionHistory /> : <Navigate to="/login" />} />
                <Route path="/form90c" element={isLoggedIn ? <Form90C /> : <Navigate to="/login" />} />
                <Route path="/submitted-forms" element={isLoggedIn ? <SubmittedForms /> : <Navigate to="/login" />} />
                <Route path="/profile" element={isLoggedIn ? <Profile /> : <Navigate to="/login" />} />
                
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </main>
        
        <Footer />
      </div>
    </Router>
  );
};

const App: React.FC = () => {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
};

export default App;