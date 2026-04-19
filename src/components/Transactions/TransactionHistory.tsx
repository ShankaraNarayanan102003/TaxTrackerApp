import React, { useEffect, useState } from 'react';
import { TransactionResponseDTO } from '../../models/Transaction';
import { VALIDATION_MESSAGES } from '../../utils/Messages';
import { useNotification } from '../../context/NotificationContext';

const TransactionHistory: React.FC = () => {

    const [allTransactions, setAllTransactions] = useState<TransactionResponseDTO[]>([]);

    const [filteredTransactions, setFilteredTransactions] = useState<TransactionResponseDTO[]>([]);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [financialYear, setFinancialYear] = useState('');
  
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [filterOrg, setFilterOrg] = useState('');
  const [filterAmount, setFilterAmount] = useState('');
  const [filterTax, setFilterTax] = useState('');
  const [filterType, setFilterType] = useState(''); 
  
  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = useState(false);
  
  const [downloadFormat, setDownloadFormat] = useState('');

  const [loading, setLoading] = useState(false);
  const { showNotification } = useNotification();
  
  const userId = localStorage.getItem('userId');
  const financialYears = [
    "2020-2021", 
    "2021-2022", 
    "2022-2023", 
    "2023-2024", 
    "2024-2025", 
    "2025-2026",
    "2026-2027"
  ];
  const months = [
    { num: 1, name: 'January' }, { num: 2, name: 'February' }, { num: 3, name: 'March' },
    { num: 4, name: 'April' }, { num: 5, name: 'May' }, { num: 6, name: 'June' },
    { num: 7, name: 'July' }, { num: 8, name: 'August' }, { num: 9, name: 'September' },
    { num: 10, name: 'October' }, { num: 11, name: 'November' }, { num: 12, name: 'December' }
  ];

  const fetchTransactions = async () => {
    if(!userId || !financialYear) return;
    setLoading(true);
    try {

      const url = `http://localhost:6600/api/transactions?pageNumber=1&pageSize=10000&userId=${userId}&financialYear=${financialYear}&allMonths=true`;
      
      const response = await fetch(url, {
         headers: { 'userId': userId }
      });
      if(response.ok) {
        const data = await response.json();
        setAllTransactions(data.transactions || []);
      } else {
        setAllTransactions([]);
        showNotification("Failed to fetch transactions.", 'error');
      }
    } catch (e) {
      console.error(e);
      setAllTransactions([]);
      showNotification("Network error fetching transactions.", 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (financialYear) {
        fetchTransactions();
    } else {
        setAllTransactions([]);
    }
  }, [financialYear]);

  useEffect(() => {
    let temp = [...allTransactions];

    if (selectedMonths.length > 0) {
        temp = temp.filter(t => {
            const date = new Date(t.transactionDate);
            const monthIndex = date.getMonth() + 1;
            return selectedMonths.includes(monthIndex.toString());
        });
    }

    if (filterOrg) {
        temp = temp.filter(t => t.organizationName.toLowerCase().includes(filterOrg.toLowerCase()));
    }

    if (filterAmount) {
        const amt = parseFloat(filterAmount);
        if(!isNaN(amt) && amt >= 0) {
            temp = temp.filter(t => t.amount >= amt);
        }
    }

    if (filterTax) {
        const tax = parseFloat(filterTax);
        if(!isNaN(tax) && tax >= 0) {
            temp = temp.filter(t => t.taxAmount >= tax);
        }
    }

    if (filterType) {
        temp = temp.filter(t => (t.type || t.transactionType || '').toLowerCase() === filterType.toLowerCase());
    }

    setFilteredTransactions(temp);
    setCurrentPage(1);
  }, [allTransactions, selectedMonths, filterOrg, filterAmount, filterTax, filterType]);

  const indexOfLastRecord = currentPage * pageSize;
  const indexOfFirstRecord = indexOfLastRecord - pageSize;
  const currentTransactions = filteredTransactions.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(filteredTransactions.length / pageSize);

  const handlePageSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseInt(e.target.value);
      if(!isNaN(val) && val > 0) {
          setPageSize(val);
          setCurrentPage(1);
      }
  };

  const toggleMonth = (monthNum: number) => {
    const mStr = monthNum.toString();
    setSelectedMonths(prev => 
        prev.includes(mStr) ? prev.filter(m => m !== mStr) : [...prev, mStr]
    );
  };

  const handlePositiveInput = (setter: (val: string) => void, val: string) => {
    if(val === '' || parseFloat(val) >= 0) {
        setter(val);
    }
  }

  const totalTransactionAmount = filteredTransactions.reduce((acc, curr) => acc + curr.amount, 0);
  const totalTaxAmount = filteredTransactions.reduce((acc, curr) => acc + curr.taxAmount, 0);

  const handleDownload = async () => {
    if (!downloadFormat) { showNotification("Please select a download format.", 'warning'); return; }
    if (!financialYear) { showNotification(VALIDATION_MESSAGES.FORM_FY_REQUIRED, 'warning'); return; }
    if (!userId) { showNotification("User not found.", 'error'); return; }

    let monthParam: number | undefined = undefined;
    let allMonthsParam = true;

    if (selectedMonths.length > 0) {
        allMonthsParam = false;

        monthParam = parseInt(selectedMonths[0]);
        
        if (selectedMonths.length > 1) {
            showNotification(`Batch download uses the first selected month (${months.find(m=>m.num===monthParam)?.name})`, 'info');
        }
    }

    let endpoint = '';
    let extension = '';
    let isJson = false;

    switch (downloadFormat) {
        case 'JSON':
            endpoint = '/json';
            extension = 'json';
            isJson = true;
            break;
        case 'EXCEL':
            endpoint = '/excel';
            extension = 'xlsx';
            break;
        case 'PDF':
            endpoint = '/pdf';
            extension = 'pdf';
            break;
        default:
            return;
    }

    const url = `http://localhost:6600/api/transactions/download${endpoint}`;
    
    const params = new URLSearchParams();
    params.append('userId', userId);
    params.append('financialYear', financialYear);
    params.append('allMonths', String(allMonthsParam));
    if (monthParam !== undefined) {
        params.append('month', String(monthParam));
    }

    setLoading(true);
    showNotification("Download started...", 'info');

    try {
        const response = await fetch(`${url}?${params.toString()}`, {
            method: 'GET',
            headers: {
                'userId': userId
            }
        });

        if (response.ok) {
            let blob: Blob;
            
            if (isJson) {
                const jsonData = await response.json();
                const jsonString = JSON.stringify(jsonData, null, 2);
                blob = new Blob([jsonString], { type: "application/json" });
            } else {
                blob = await response.blob();
            }

            const downloadUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = `Transactions_${financialYear}_${downloadFormat}.${extension}`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(downloadUrl);
            
            showNotification(`${downloadFormat} downloaded successfully!`, 'success');
        } else {
            const errorText = await response.text();
            try {
               const errObj = JSON.parse(errorText);
               showNotification(errObj.message || "Download failed", 'error');
            } catch {
               showNotification("Download failed: " + (errorText || response.statusText), 'error');
            }
        }
    } catch (e) {
        console.error(e);
        showNotification("Network error during download", 'error');
    } finally {
        setLoading(false);
    }
  };

  const IconFirst = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path fillRule="evenodd" d="M13.28 3.97a.75.75 0 010 1.06L6.31 12l6.97 6.97a.75.75 0 11-1.06 1.06l-7.5-7.5a.75.75 0 010-1.06l7.5-7.5a.75.75 0 011.06 0zm6 0a.75.75 0 010 1.06L12.31 12l6.97 6.97a.75.75 0 11-1.06 1.06l-7.5-7.5a.75.75 0 010-1.06l7.5-7.5a.75.75 0 011.06 0z" clipRule="evenodd" />
    </svg>
  );
  
  const IconPrev = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path fillRule="evenodd" d="M7.72 12.53a.75.75 0 010-1.06l7.5-7.5a.75.75 0 111.06 1.06L9.31 12l6.97 6.97a.75.75 0 11-1.06 1.06l-7.5-7.5z" clipRule="evenodd" />
    </svg>
  );

  const IconNext = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path fillRule="evenodd" d="M16.28 11.47a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 01-1.06-1.06L14.69 12 7.72 5.03a.75.75 0 011.06-1.06l7.5 7.5z" clipRule="evenodd" />
    </svg>
  );

  const IconLast = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path fillRule="evenodd" d="M10.72 20.03a.75.75 0 010-1.06L17.69 12l-6.97-6.97a.75.75 0 011.06-1.06l7.5 7.5a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 01-1.06 0zm-6 0a.75.75 0 010-1.06L11.69 12 4.72 5.03a.75.75 0 011.06-1.06l7.5 7.5a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 01-1.06 0z" clipRule="evenodd" />
    </svg>
  );

  return (
    <div className="container mx-auto px-4 py-8 animate-slide-up">
      <div className="glass-card p-6 rounded-xl shadow-xl space-y-6">
        <h2 className="text-2xl font-bold dark:text-white">Transaction History</h2>

        <div className="flex flex-col md:flex-row gap-6 mb-4">
            <div className="bg-blue-100 dark:bg-blue-900/40 p-4 rounded-lg flex-1">
                <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">Total Amount (Filtered)</p>
                <p className="text-2xl font-bold text-blue-900 dark:text-white">₹{totalTransactionAmount.toLocaleString()}</p>
            </div>
            <div className="bg-red-100 dark:bg-red-900/40 p-4 rounded-lg flex-1">
                <p className="text-sm font-semibold text-red-800 dark:text-red-300">Total Tax (Filtered)</p>
                <p className="text-2xl font-bold text-red-900 dark:text-white">₹{totalTaxAmount.toLocaleString()}</p>
            </div>
        </div>

        <div className="bg-white/50 dark:bg-black/20 p-4 rounded-lg grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
             <div>
                <label className="block text-sm font-semibold mb-1 dark:text-gray-300">Financial Year</label>
                <select 
                    title='financialYear'
                    value={financialYear}
                    onChange={(e) => setFinancialYear(e.target.value)}
                    className="w-full px-3 py-2 rounded glass-input outline-none cursor-pointer"
                >
                    <option value="">Select Year</option>
                    {financialYears.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
             </div>

             <div className="relative">
                <label className="block text-sm font-semibold mb-1 dark:text-gray-300">Months</label>
                <div 
                    className="w-full px-3 py-2 rounded glass-input cursor-pointer flex justify-between items-center bg-white dark:bg-slate-800"
                    onClick={() => setIsMonthDropdownOpen(!isMonthDropdownOpen)}
                >
                    <span className="truncate text-sm">
                        {selectedMonths.length === 0 ? "All Months" : `${selectedMonths.length} Selected`}
                    </span>
                    <span className="text-xs">▼</span>
                </div>
                {isMonthDropdownOpen && (
                    <div className="absolute top-full left-0 w-full mt-1 bg-white dark:bg-slate-800 border dark:border-gray-700 rounded shadow-lg z-20 max-h-48 overflow-y-auto">
                        {months.map(m => (
                            <div key={m.num} className="flex items-center px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                                <input 
                                    title='months'
                                    type="checkbox" 
                                    checked={selectedMonths.includes(m.num.toString())}
                                    onChange={() => toggleMonth(m.num)}
                                    className="mr-2"
                                />
                                <span className="text-sm dark:text-gray-200">{m.name}</span>
                            </div>
                        ))}
                    </div>
                )}
             </div>

             <div>
                <label className="block text-sm font-semibold mb-1 dark:text-gray-300">Organization</label>
                <input 
                    type="text" 
                    placeholder="Search Org" 
                    value={filterOrg}
                    onChange={(e) => setFilterOrg(e.target.value)}
                    className="w-full px-3 py-2 rounded glass-input outline-none"
                />
             </div>

             <div>
                <label className="block text-sm font-semibold mb-1 dark:text-gray-300">Type</label>
                <select
                    title='types'
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full px-3 py-2 rounded glass-input outline-none cursor-pointer"
                >
                    <option value="">All Types</option>
                    <option value="TDS">TDS</option>
                    <option value="TCS">TCS</option>
                </select>
             </div>

             <div>
                <label className="block text-sm font-semibold mb-1 dark:text-gray-300">Amount (≥)</label>
                <input 
                    type="number" 
                    placeholder="Min Amount" 
                    value={filterAmount}
                    onChange={(e) => handlePositiveInput(setFilterAmount, e.target.value)}
                    className="w-full px-3 py-2 rounded glass-input outline-none"
                    min="0"
                />
             </div>

             <div>
                <label className="block text-sm font-semibold mb-1 dark:text-gray-300">Tax (≥)</label>
                <input 
                    type="number" 
                    placeholder="Min Tax" 
                    value={filterTax}
                    onChange={(e) => handlePositiveInput(setFilterTax, e.target.value)}
                    className="w-full px-3 py-2 rounded glass-input outline-none"
                    min="0"
                />
             </div>
        </div>

        {loading && allTransactions.length === 0 ? (
            <div className="text-center py-10">Loading transactions...</div>
        ) : (
            <>
                <div className="overflow-x-auto min-h-[200px] border rounded-t-lg border-gray-200 dark:border-gray-700">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 bg-gray-50/50 dark:bg-gray-800/50">
                                <th className="p-4">Date</th>
                                <th className="p-4">Organization</th>
                                <th className="p-4">Type</th>
                                <th className="p-4 text-right">Amount</th>
                                <th className="p-4 text-right">Tax</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentTransactions.length > 0 ? currentTransactions.map((t) => (
                                <tr key={t.transactionId} className="border-b border-gray-200 dark:border-gray-700 hover:bg-white/10 transition">
                                    <td className="p-4 dark:text-gray-200">{t.transactionDate}</td>
                                    <td className="p-4 dark:text-gray-200">{t.organizationName}</td>
                                    <td className="p-4 dark:text-gray-200">{t.type || t.transactionType}</td>
                                    <td className="p-4 text-right font-mono text-green-600 dark:text-green-400">₹{t.amount}</td>
                                    <td className="p-4 text-right font-mono text-red-500 dark:text-red-400">₹{t.taxAmount}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-500">
                                        {financialYear ? "No transactions match your filters." : "Please select a Financial Year."}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {filteredTransactions.length > 0 && (
                    <div className="flex flex-col md:flex-row items-center justify-end gap-4 text-sm py-4 border-t border-gray-200 dark:border-gray-700 select-none text-gray-600 dark:text-gray-300 bg-gray-50/20 dark:bg-gray-800/20 rounded-b-lg px-4">
                        
                        <div className="flex items-center gap-2">
                            <span className="font-medium">Rows per page:</span>
                            <input 
                                title='pageSize'
                                type="number" 
                                value={pageSize} 
                                onChange={handlePageSizeChange} 
                                className="w-14 p-1.5 text-center rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-blue-500 outline-none transition" 
                                min="1"
                            />
                        </div>

                        <div className="font-medium min-w-[100px] text-center">
                             {indexOfFirstRecord + 1}–{Math.min(indexOfLastRecord, filteredTransactions.length)} of {filteredTransactions.length}
                        </div>

                        <div className="flex items-center gap-1">
                             <button 
                                onClick={() => setCurrentPage(1)} 
                                disabled={currentPage === 1} 
                                className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 disabled:hover:bg-transparent transition text-gray-600 dark:text-gray-300"
                                title="First Page"
                             >
                             </button>
                             <button 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
                                disabled={currentPage === 1} 
                                className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 disabled:hover:bg-transparent transition text-gray-600 dark:text-gray-300"
                                title="Previous Page"
                             >
                             </button>
                             <button 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
                                disabled={currentPage === totalPages} 
                                className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 disabled:hover:bg-transparent transition text-gray-600 dark:text-gray-300"
                                title="Next Page"
                             >
                             </button>
                             <button 
                                onClick={() => setCurrentPage(totalPages)} 
                                disabled={currentPage === totalPages} 
                                className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 disabled:hover:bg-transparent transition text-gray-600 dark:text-gray-300"
                                title="Last Page"
                             >
                                <IconLast />
                             </button>
                        </div>
                    </div>
                )}
            </>
        )}

        {allTransactions.length > 0 && (
            <div className="border-t pt-4 border-gray-200 dark:border-gray-700">
                <div className="flex flex-wrap gap-4 items-end mb-3">
                     <div>
                        <label className="block text-sm font-semibold mb-1 dark:text-gray-300">Format</label>
                        <select 
                            title='downloadFormat'
                            value={downloadFormat}
                            onChange={(e) => setDownloadFormat(e.target.value)}
                            className="px-4 py-2 rounded glass-input outline-none cursor-pointer w-32"
                        >
                            <option value="">Select</option>
                            <option value="PDF">PDF</option>
                            <option value="JSON">JSON</option>
                            <option value="EXCEL">EXCEL</option>
                        </select>
                     </div>
                     <button 
                        onClick={handleDownload} 
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition flex items-center gap-2 h-[42px]"
                    >
                        <span>⬇</span> Download
                    </button>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                    💡 Note: Downloads contain all records matching your selected Financial Year and Month. <br /> Select a specific month for monthly reports, or leave it as "All Months" to download the full year's data.
                </p>
            </div>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;