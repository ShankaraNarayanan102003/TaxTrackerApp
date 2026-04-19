import React, { useEffect } from 'react';

interface AlertMessageProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const AlertMessage: React.FC<AlertMessageProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      ></div>

      <div className="glass-card w-full max-w-lg rounded-2xl shadow-2xl transform transition-all scale-100 relative z-10 flex flex-col max-h-[90vh]">
        
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white leading-tight">
            {title}
          </h3>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 transition focus:outline-none text-3xl leading-none ml-4"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <div className="p-6 overflow-y-auto text-gray-600 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-line">
          {children}
        </div>

        <div className="p-6 pt-0 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition shadow-md focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertMessage;