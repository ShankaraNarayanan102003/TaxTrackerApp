import React from 'react';
import { Form90CDTO } from '../../models/Form90C';

interface FormDetailsProps {
  formData: Form90CDTO;
  setFormData: React.Dispatch<React.SetStateAction<Form90CDTO>>;
}

const FormDetails: React.FC<FormDetailsProps> = ({ formData, setFormData }) => {

  const userName = localStorage.getItem('userName') || '';
  const userEmail = localStorage.getItem('userEmail') || '';
  const userId = localStorage.getItem('userId') || '';

  const handleBasicChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTransactionChange = (index: number, field: string, value: string | number) => {
    const updatedTransactions = [...formData.transactions];
    (updatedTransactions[index] as any)[field] = value;
    setFormData(prev => ({ ...prev, transactions: updatedTransactions }));
  };

  const addTransaction = () => {
    setFormData(prev => ({
      ...prev,
      transactions: [
        ...prev.transactions,
        { transactionDate: '', amount: 0, taxAmount: 0, type: 'TDS' }
      ]
    }));
  };

  const removeTransaction = (index: number) => {
    const updated = formData.transactions.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, transactions: updated }));
  };

  const financialYears = [
    "2020-2021", 
    "2021-2022", 
    "2022-2023", 
    "2023-2024", 
    "2024-2025", 
    "2025-2026",
    "2026-2027"
  ];

  const isDateValid = (dateStr: string): boolean => {
    if (!dateStr || !formData.financialYear) return true;
    try {
        const [startYearStr, endYearStr] = formData.financialYear.split('-');
        const startYear = parseInt(startYearStr);
        const endYear = parseInt(endYearStr);

        const fyStart = new Date(`${startYear}-04-01`);
        const fyEnd = new Date(`${endYear}-03-31`);
        
        const txDate = new Date(dateStr);
        
        return txDate >= fyStart && txDate <= fyEnd;
    } catch {
        return false;
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="mb-8 border-b border-gray-200 dark:border-gray-700 pb-6">
        <h1 className="text-3xl font-extrabold text-blue-700 dark:text-blue-400 mb-2">
            Filing for <span className="text-gray-900 dark:text-white">{userName}</span>
        </h1>
        <div className="flex flex-wrap gap-4 text-sm font-medium text-gray-500 dark:text-gray-400 items-center">
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                <span>🆔 :</span>
                <span className="font-mono text-gray-700 dark:text-gray-200">{userId}</span>
            </div>
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                <span>📧</span>
                <span className="text-gray-700 dark:text-gray-200">{userEmail}</span>
            </div>
        </div>
      </div>

      <h3 className="text-xl font-bold dark:text-white border-b pb-2">Form Details</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
            <label className="block text-sm font-semibold mb-1 dark:text-gray-300">
                Financial Year <span className="text-red-500">*</span>
            </label>
            <select
                title='financialYear'
                name="financialYear"
                value={formData.financialYear}
                onChange={handleBasicChange}
                className="w-full px-3 py-2 rounded glass-input outline-none cursor-pointer"
            >
                <option value="">Select Financial Year</option>
                {financialYears.map(year => (
                    <option key={year} value={year}>{year}</option>
                ))}
            </select>
        </div>
        <div>
            <label className="block text-sm font-semibold mb-1 dark:text-gray-300">Organization Name</label>
            <input 
                name="organizationName" 
                value={formData.organizationName} 
                onChange={handleBasicChange} 
                className="w-full px-3 py-2 rounded glass-input outline-none"
                placeholder="e.g. XYZ Technologies"
                required
            />
        </div>
        <div>
            <label className="block text-sm font-semibold mb-1 dark:text-gray-300">Phone Number</label>
            <input 
                name="phoneNumber" 
                value={formData.phoneNumber} 
                onChange={handleBasicChange} 
                className="w-full px-3 py-2 rounded glass-input outline-none"
                placeholder="e.g. 9876543210"
                required
            />
        </div>
      </div>

      <div className="flex justify-between items-center border-b pb-2 mt-8">
        <h3 className="text-xl font-bold dark:text-white">Transactions</h3>
        <button type="button" onClick={addTransaction} className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition text-sm">+ Add Transactions</button>
      </div>

      {formData.transactions.map((tx, index) => {
        const dateValid = isDateValid(tx.transactionDate);
        return (
            <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 glass-card rounded-lg relative">
                 <div className="md:col-span-1">
                    <label className="text-xs text-gray-500 block mb-1">Date</label>
                    <input 
                        title='date'
                        type="date" 
                        value={tx.transactionDate} 
                        onChange={(e) => handleTransactionChange(index, 'transactionDate', e.target.value)} 
                        className={`w-full px-2 py-1 glass-input rounded text-sm ${!dateValid ? 'border-2 border-red-500 bg-red-50' : ''}`}
                    />
                    {!dateValid && formData.financialYear && (
                        <span className="text-xs text-red-500 font-bold mt-1 block">
                            Date must be in FY {formData.financialYear}
                        </span>
                    )}
                 </div>
                 <div>
                    <label className="text-xs text-gray-500 block mb-1">Amount</label>
                    <input 
                        type="number" 
                        value={tx.amount === 0 ? '' : tx.amount} 
                        onChange={(e) => handleTransactionChange(index, 'amount', e.target.value === '' ? 0 : Number(e.target.value))} 
                        className="w-full px-2 py-1 glass-input rounded text-sm"
                        placeholder="0"
                    />
                 </div>
                 <div>
                    <label className="text-xs text-gray-500 block mb-1">Tax</label>
                    <input 
                        type="number" 
                        value={tx.taxAmount === 0 ? '' : tx.taxAmount} 
                        onChange={(e) => handleTransactionChange(index, 'taxAmount', e.target.value === '' ? 0 : Number(e.target.value))} 
                        className="w-full px-2 py-1 glass-input rounded text-sm"
                        placeholder="0"
                    />
                 </div>
                 <div>
                    <label className="text-xs text-gray-500 block mb-1">Type</label>
                    <select title='type' value={tx.type} onChange={(e) => handleTransactionChange(index, 'type', e.target.value)} className="w-full px-2 py-1 glass-input rounded text-sm">
                        <option value="TDS">TDS</option>
                        <option value="TCS">TCS</option>
                    </select>
                 </div>
                 <div className="flex items-end">
                    <button type="button" onClick={() => removeTransaction(index)} className="w-full py-1 bg-red-500/80 text-white rounded hover:bg-red-600 transition text-sm">Delete</button>
                 </div>
            </div>
        );
      })}
      {formData.transactions.length === 0 && <p className="text-center text-gray-500 text-sm">No transactions added.</p>}
    </div>
  );
};

export default FormDetails;