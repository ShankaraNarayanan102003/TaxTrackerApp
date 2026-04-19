import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form90CResponseDTO } from '../../models/Form90C';
import { useNotification } from '../../context/NotificationContext';

const SubmittedForms: React.FC = () => {
  const [submittedForms, setSubmittedForms] = useState<Form90CResponseDTO[]>([]);
  const [selectedForm, setSelectedForm] = useState<Form90CResponseDTO | null>(null);
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const { showNotification } = useNotification();

  useEffect(() => {
    const fetchSubmittedForms = async () => {
      if (!userId) {
        showNotification("User session not found.", 'error');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('http://localhost:6600/api/form90c/views', {
          method: 'GET',
          headers: {
            'userId': userId
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
              setSubmittedForms(data);
          } else {
              setSubmittedForms([data]);
          }
        } else {
           const text = await response.text();
           if (text.includes("SUBMITTED_FORM_NOT_FOUND") || response.status === 404 || response.status === 400) {
              setSubmittedForms([]);
           } else {
              showNotification("Failed to fetch submitted forms.", 'error');
           }
        }
      } catch (err) {
        console.error(err);
        showNotification("Network error while fetching forms.", 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchSubmittedForms();
  }, [userId, showNotification]);

  if (loading) {
    return (
        <div className="flex justify-center items-center h-[50vh]">
            <p className="text-xl text-gray-600 dark:text-gray-300 font-semibold animate-pulse">Loading submitted forms...</p>
        </div>
    );
  }

  if (selectedForm) {
      return (
        <div className="container mx-auto px-4 py-8 animate-fade-in">
            <div className="mb-6">
                <button 
                onClick={() => setSelectedForm(null)} 
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 font-medium mb-4 flex items-center gap-2 px-3 py-1 rounded hover:bg-blue-50 dark:hover:bg-slate-800 transition"
                >
                <span>←</span> Back to List
                </button>
                <h1 className="text-3xl font-bold dark:text-white">Form 90C Details</h1>
            </div>

            <div className="space-y-6">
                <div className="glass-card p-6 rounded-xl shadow-lg border-l-8 border-green-500 bg-white/80 dark:bg-slate-800/80">
                    <div className="flex justify-between items-start flex-wrap gap-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{selectedForm.organizationName}</h2>
                            <span className={`px-4 py-1.5 rounded-full text-sm font-bold shadow-sm ${selectedForm.status === 'SUBMITTED' ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' : 'bg-yellow-100 text-yellow-700'}`}>
                                {selectedForm.status}
                            </span>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Financial Year</p>
                            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{selectedForm.financialYear}</p>
                        </div>
                    </div>
                    
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 border-t pt-6 border-gray-200 dark:border-gray-700">
                        <div>
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Form ID</p>
                            <p className="font-mono text-lg font-medium dark:text-gray-200">#{selectedForm.form90cId}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Phone Number</p>
                            <p className="font-medium text-lg dark:text-gray-200">{selectedForm.phoneNumber}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Total Transactions</p>
                            <p className="font-medium text-lg dark:text-gray-200">{selectedForm.transactions?.length || 0}</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-6 rounded-xl shadow-lg">
                    <h3 className="text-xl font-bold mb-6 dark:text-white flex items-center gap-2">
                        <span>📊</span> Included Transactions
                    </h3>
                    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 dark:bg-slate-700 text-gray-600 dark:text-gray-200 text-sm uppercase tracking-wider">
                                    <th className="p-4 border-b dark:border-gray-600">Date</th>
                                    <th className="p-4 border-b dark:border-gray-600">Type</th>
                                    <th className="p-4 border-b dark:border-gray-600 text-right">Amount</th>
                                    <th className="p-4 border-b dark:border-gray-600 text-right">Tax</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedForm.transactions && selectedForm.transactions.length > 0 ? (
                                    selectedForm.transactions.map((tx, index) => (
                                        <tr key={tx.transactionId || index} className="border-b last:border-0 border-gray-100 dark:border-gray-700 hover:bg-blue-50/50 dark:hover:bg-slate-700/50 transition">
                                            <td className="p-4 dark:text-gray-300 font-medium">{tx.transactionDate}</td>
                                            <td className="p-4">
                                                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-semibold dark:text-gray-300">
                                                    {tx.type}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right font-mono font-medium text-green-600 dark:text-green-400">
                                                ₹{tx.amount.toLocaleString()}
                                            </td>
                                            <td className="p-4 text-right font-mono font-medium text-red-500 dark:text-red-400">
                                                ₹{tx.taxAmount.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="p-8 text-center text-gray-500 italic">No transactions recorded in this form.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
      );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <button 
          onClick={() => navigate('/form90c')} 
          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 font-medium mb-4 flex items-center gap-2 px-3 py-1 rounded hover:bg-blue-50 dark:hover:bg-slate-800 transition"
        >
          <span>←</span> Back to Application
        </button>
        <h1 className="text-4xl font-extrabold dark:text-white">Submitted Forms</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg">Your history of filed Form 90C applications.</p>
      </div>

      {submittedForms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {submittedForms.map((form) => (
                <div 
                    key={form.form90cId} 
                    onClick={() => setSelectedForm(form)}
                    className="glass-card p-0 rounded-2xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col overflow-hidden border border-gray-100 dark:border-gray-700"
                >
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 flex justify-between items-center text-white">
                        <span className="font-mono text-sm opacity-90 font-bold">ID: #{form.form90cId}</span>
                        <span className="px-2 py-0.5 bg-white/20 rounded text-xs font-bold backdrop-blur-sm">
                            {form.financialYear}
                        </span>
                    </div>

                    <div className="p-6 flex-grow">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition line-clamp-2">
                            {form.organizationName}
                        </h3>
                        <div className="flex items-center gap-2 mb-4">
                             <span className={`px-2 py-1 rounded-md text-xs font-bold ${form.status === 'SUBMITTED' ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' : 'bg-yellow-100 text-yellow-700'}`}>
                                {form.status}
                            </span>
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
                             <p>Phone: {form.phoneNumber}</p>
                        </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-slate-800 p-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                            {form.transactions?.length || 0} Transactions
                        </span>
                        <span className="text-blue-600 dark:text-blue-400 text-sm font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                            View Details <span>→</span>
                        </span>
                    </div>
                </div>
            ))}
        </div>
      ) : (
        <div className="glass-card p-16 text-center rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700">
            <div className="text-5xl mb-4 opacity-50">📂</div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">No Submitted Forms</h3>
            <p className="text-gray-500 dark:text-gray-400">You haven't submitted any Form 90C applications yet.</p>
            <button 
                onClick={() => navigate('/form90c')}
                className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-lg"
            >
                Start New Filing
            </button>
        </div>
      )}
    </div>
  );
};

export default SubmittedForms;