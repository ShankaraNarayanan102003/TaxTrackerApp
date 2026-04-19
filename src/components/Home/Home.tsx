import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AlertMessage from '../Common/AlertMessage';

import slide1 from '../../assets/images/img1.png';
import slide2 from '../../assets/images/img2.png';
import slide3 from '../../assets/images/img3.png';
import slide4 from '../../assets/images/img4.png';

const Home: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showNotice, setShowNotice] = useState(true);
  const navigate = useNavigate();

  const isLoggedIn = !!localStorage.getItem('userEmail');

  const slides = [slide1, slide2, slide3, slide4];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <>
      <AlertMessage 
        isOpen={showNotice} 
        onClose={() => setShowNotice(false)} 
        title="🚨 KIND ATTENTION TAXPAYERS! 🚨"
      >
        <p className="font-medium text-base">
          The Income Tax Department does not send messages asking for your bank account number or password. 
          <br /><br />
          <span className="text-red-500 font-bold">Do not click on suspicious links.</span>
        </p>
      </AlertMessage>

      <div className="w-full flex flex-col gap-8 pb-10 relative animate-slide-up">
        <div className="text-center py-10 px-4 mt-8">
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 highlight-text pb-2">TaxTracker</h1>
          <p className="text-xl md:text-2xl font-light text-gray-600 dark:text-gray-300 mb-2">Your Personal Tax Tracking Companion</p>
          <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-8">
              A secure platform to organize transactions and streamline tax submissions.
          </p>
          
          {!isLoggedIn && (
            <div className="flex justify-center gap-4">
                <Link to="/login" className="px-6 py-3 bg-blue-600 text-white rounded-full font-bold hover:bg-blue-700 transition shadow-lg hover:scale-105 transform duration-200">Login to Continue</Link>
                <Link to="/register" className="px-6 py-3 bg-white text-blue-600 border border-blue-600 rounded-full font-bold hover:bg-blue-50 transition shadow-lg dark:bg-transparent dark:text-white dark:border-white dark:hover:bg-white/10 hover:scale-105 transform duration-200">Register</Link>
            </div>
          )}
        </div>

        <div className="w-full max-w-6xl mx-auto h-[300px] md:h-[400px] overflow-hidden rounded-xl shadow-2xl relative">
          {slides.map((slide, index) => (
              <img 
                  key={index}
                  src={slide} 
                  alt={`Slide ${index}`}
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}
              />
          ))}
        </div>

        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-10 dark:text-white">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                  { title: "Transaction Tracking", desc: "View all tax-related transactions in a structured format." },
                  { title: "Form 90C Management", desc: "Submit Form 90C using selected transactions." },
                  { title: "History & Progress", desc: "View submitted forms with approval status." },
                  { title: "Secure Profile", desc: "Maintain personal and contact information securely." }
              ].map((feature, i) => (
                  <div key={i} className="glass-card p-6 rounded-xl hover:scale-105 transition transform duration-300 cursor-default group">
                      <h3 className="text-xl font-bold mb-2 text-blue-600 dark:text-blue-400 group-hover:text-blue-800">{feature.title}</h3>
                      <p className="text-gray-600 dark:text-gray-300">{feature.desc}</p>
                  </div>
              ))}
          </div>
        </div>

        <div className="w-full text-center px-4 overflow-x-auto">
          <h2 className="text-2xl font-bold mb-8 dark:text-white">User Guidance</h2>
          <div className="flex flex-nowrap justify-center items-center gap-2 md:gap-3 text-sm md:text-base font-medium whitespace-nowrap min-w-max mx-auto px-4 pb-4">
              <Link 
                to={isLoggedIn ? "/dashboard" : "/register"} 
                className="bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 transition text-blue-600 dark:text-blue-400 shadow-sm"
              >
                  Register with your details
              </Link>
              <span className="text-gray-400">➝</span>
              
              <Link 
                to={isLoggedIn ? "/dashboard" : "/login"} 
                className="bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 transition text-blue-600 dark:text-blue-400 shadow-sm"
              >
                  Login to dashboard
              </Link>
              <span className="text-gray-400">➝</span>

              <Link to="/transactions" className="bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 transition text-blue-600 dark:text-blue-400 shadow-sm">
                  View & filter transactions
              </Link>
              <span className="text-gray-400">➝</span>

              <Link to="/form90c" className="bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 transition text-blue-600 dark:text-blue-400 shadow-sm">
                  Submit Form 90C
              </Link>
              <span className="text-gray-400">➝</span>

              <Link to="/profile" className="bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 transition text-blue-600 dark:text-blue-400 shadow-sm">
                  View & edit profile
              </Link>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 mt-10">
          <h2 className="text-2xl font-bold text-center mb-8 dark:text-white">Why Use This App?</h2>
          <div className="flex flex-col gap-6">
              
              <div className="self-start ml-0 md:ml-10 bg-blue-100 text-blue-900 p-4 rounded-tr-2xl rounded-bl-2xl rounded-br-2xl shadow-md max-w-sm dark:bg-blue-900 dark:text-blue-100 hover:scale-105 transition-transform">
                  1. Reduces manual tracking of tax data.
              </div>
              
              <div className="self-end mr-0 md:mr-10 bg-green-100 text-green-900 p-4 rounded-tl-2xl rounded-bl-2xl rounded-br-2xl shadow-md max-w-sm dark:bg-green-900 dark:text-green-100 text-right hover:scale-105 transition-transform">
                  2. Organizes transactions efficiently.
              </div>
              
              <div className="self-start ml-0 md:ml-10 bg-purple-100 text-purple-900 p-4 rounded-tr-2xl rounded-bl-2xl rounded-br-2xl shadow-md max-w-sm dark:bg-purple-900 dark:text-purple-100 hover:scale-105 transition-transform">
                  3. Improves visibility of tax submissions.
              </div>

              <div className="self-end mr-0 md:mr-10 bg-yellow-100 text-yellow-900 p-4 rounded-tl-2xl rounded-bl-2xl rounded-br-2xl shadow-md max-w-sm dark:bg-yellow-900 dark:text-yellow-100 text-right hover:scale-105 transition-transform">
                  4. Helps avoid missing important tax records.
              </div>

              <div className="self-start ml-0 md:ml-10 bg-pink-100 text-pink-900 p-4 rounded-tr-2xl rounded-bl-2xl rounded-br-2xl shadow-md max-w-sm dark:bg-pink-900 dark:text-pink-100 hover:scale-105 transition-transform">
                  5. Designed with simplicity and clarity.
              </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;