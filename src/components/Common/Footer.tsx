import React, { useState } from 'react';
import AlertMessage from './AlertMessage';
import logo from '../../assets/icons/galactic-senate-brands-solid-full.svg';

const Footer: React.FC = () => {
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  return (
    <>
      <footer className="bg-gray-200 dark:bg-slate-900 pt-8 pb-6 border-t border-gray-300 dark:border-gray-800 transition-colors duration-300">
          <div className="container mx-auto px-4 flex flex-col items-center gap-6">
              
              <div className="flex items-center gap-3">
                  <img src={logo} alt="TaxTracker Logo" />
                  <span className="text-2xl font-bold tracking-wide text-blue-600 dark:text-blue-400">TaxTracker</span>
              </div>

              <div className="flex gap-8 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  <button 
                      onClick={() => setIsAboutOpen(true)}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition hover:underline"
                  >
                      ABOUT US
                  </button>
                  <button 
                      onClick={() => setIsContactOpen(true)}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition hover:underline"
                  >
                      CONTACT US
                  </button>
              </div>

              <div className="text-xs text-center text-gray-500 dark:text-gray-500 mt-2">
                  &copy; 2026 TaxTracker. All rights reserved | Design by Spring Syndicate Team
              </div>
          </div>
      </footer>

      <AlertMessage 
          isOpen={isAboutOpen} 
          onClose={() => setIsAboutOpen(false)} 
          title="ABOUT US"
      >
          <p>“Tax Tracker is a capstone academic project developed as part of a Computer Science curriculum.”</p>
          <p className="mt-4">“The application demonstrates full-stack development concepts using React, Spring Boot, and MySQL.”</p>
          <p className="mt-4">“It focuses on secure data handling, modular architecture, and clean UI design.”</p>
          <br />
          <h2 className="font-bold text-gray-800 dark:text-white">Team Members:</h2>
          <h3 className="mt-4">Shankara Narayanan M</h3>
          <h3 className="mt-4">Vishwanathan Dhinakaran</h3>
          <h3 className="mt-4">Mohana Ragni Karri</h3>
          <h3 className="mt-4">Trishaa K A</h3>
          
      </AlertMessage>

      <AlertMessage 
          isOpen={isContactOpen} 
          onClose={() => setIsContactOpen(false)} 
          title="CONTACT US"
      >
          <div className="space-y-4">
              <div>
                  <h4 className="font-bold text-gray-800 dark:text-white">Email</h4>
                  <p>support@taxtracker.com</p>
                  <p>sales@taxtracker.com</p>
              </div>
              <div>
                  <h4 className="font-bold text-gray-800 dark:text-white">Phone</h4>
                  <p>+1 (555) 123-4567</p>
                  <p>1800-103-0025</p>
                  <p className="text-xs text-gray-500">Mon-Fri, 9am-6pm PST</p>
              </div>
              <div>
                  <h4 className="font-bold text-gray-800 dark:text-white">Office</h4>
                  <p>123 Business Ave</p>
                  <p>Mysore, India-570027</p>
              </div>
          </div>
      </AlertMessage>
    </>
  );
};

export default Footer;