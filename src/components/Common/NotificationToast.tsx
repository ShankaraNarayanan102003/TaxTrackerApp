import React from 'react';
import { useNotification } from '../../context/NotificationContext';

const NotificationToast: React.FC = () => {
  const { notifications, removeNotification } = useNotification();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-[9999] flex flex-col gap-3 pointer-events-none">
      {notifications.map((n) => (
        <div 
          key={n.id}
          className={`pointer-events-auto min-w-[300px] max-w-sm p-4 rounded-lg shadow-2xl border-l-4 flex justify-between items-start animate-slide-in backdrop-blur-md transition-all duration-300
            ${n.type === 'success' ? 'bg-green-100/90 border-green-500 text-green-900 dark:bg-green-900/90 dark:text-green-100' : ''}
            ${n.type === 'error' ? 'bg-red-100/90 border-red-500 text-red-900 dark:bg-red-900/90 dark:text-red-100' : ''}
            ${n.type === 'warning' ? 'bg-yellow-100/90 border-yellow-500 text-yellow-900 dark:bg-yellow-900/90 dark:text-yellow-100' : ''}
            ${n.type === 'info' ? 'bg-blue-100/90 border-blue-500 text-blue-900 dark:bg-blue-900/90 dark:text-blue-100' : ''}
          `}
        >
          <div className="flex gap-3 items-start">
             <span className="text-xl mt-0.5">
               {n.type === 'success' && '✅'}
               {n.type === 'error' && '❌'}
               {n.type === 'warning' && '⚠️'}
               {n.type === 'info' && 'ℹ️'}
             </span>
             <p className="font-medium text-sm leading-tight pt-1">{n.message}</p>
          </div>
          <button 
            onClick={() => removeNotification(n.id)}
            className="ml-4 text-lg font-bold opacity-60 hover:opacity-100 focus:outline-none"
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationToast;