import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const userName = localStorage.getItem('userName') || 'User';
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-4 py-10 animate-fade-in">
      
      <div className="mb-10 text-left">
          <h1 className="text-4xl font-extrabold text-blue-700 dark:text-blue-400">Welcome, {userName}</h1>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <Link to="/transactions" className="glass-card p-8 rounded-2xl shadow-lg hover:shadow-xl transition transform hover:-translate-y-1 block group hover:scale-105 duration-300">
            <div className="text-4xl mb-4 group-hover:scale-110 transition">💰</div>
            <h2 className="text-xl font-bold mb-2 dark:text-white">Transaction History</h2>
            <p className="text-gray-600 dark:text-gray-300">View and download your yearly financial transactions.</p>
        </Link>

        <Link to="/form90c" className="glass-card p-8 rounded-2xl shadow-lg hover:shadow-xl transition transform hover:-translate-y-1 block group hover:scale-105 duration-300">
            <div className="text-4xl mb-4 group-hover:scale-110 transition">📝</div>
            <h2 className="text-xl font-bold mb-2 dark:text-white">File Form 90C</h2>
            <p className="text-gray-600 dark:text-gray-300">Draft or submit your 90C tax forms with document uploads.</p>
        </Link>

        <Link to="/submitted-forms" className="glass-card p-8 rounded-2xl shadow-lg hover:shadow-xl transition transform hover:-translate-y-1 block group hover:scale-105 duration-300">
            <div className="text-4xl mb-4 group-hover:scale-110 transition">✅</div>
            <h2 className="text-xl font-bold mb-2 dark:text-white">Submitted Forms</h2>
            <p className="text-gray-600 dark:text-gray-300">View history and submission of your filed forms.</p>
        </Link>

        <Link to="/profile" className="glass-card p-8 rounded-2xl shadow-lg hover:shadow-xl transition transform hover:-translate-y-1 block group hover:scale-105 duration-300">
            <div className="text-4xl mb-4 group-hover:scale-110 transition">👤</div>
            <h2 className="text-xl font-bold mb-2 dark:text-white">My Profile</h2>
            <p className="text-gray-600 dark:text-gray-300">Manage your personal details and address.</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;