import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import FormDetails from './FormDetails';
import FileUpload from './FileUpload';
import { Form90CDTO } from '../../models/Form90C';
import { VALIDATION_MESSAGES } from '../../utils/Messages';
import { validateField } from '../../utils/Validation';
import { useNotification } from '../../context/NotificationContext';

const Form90C: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [activeStep, setActiveStep] = useState(1);
  const [isLoadingDraft, setIsLoadingDraft] = useState(false);
  
  const [showDraftPrompt, setShowDraftPrompt] = useState(false);

  const [formData, setFormData] = useState<Form90CDTO>({
    organizationName: '',
    phoneNumber: '',
    financialYear: '', 
    transactions: [],
    documents: []
  });

  const userId = localStorage.getItem('userId');

  const fetchDraft = useCallback(async (year: string) => {
    if (!userId || !year) return;
    setIsLoadingDraft(true);
    setShowDraftPrompt(false);

    try {
        const response = await fetch(`http://localhost:6600/api/form90c/draft?financialYear=${year}`, {
            method: 'GET',
            headers: {
                'userId': userId
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            
            setFormData(prev => ({
                ...prev,
                organizationName: data.organizationName || '',
                phoneNumber: data.phoneNumber || '',
                financialYear: data.financialYear || year,
                transactions: data.transactions || [],
                documents: prev.financialYear === year ? prev.documents : [] 
            }));

            if(data.status === 'SUBMITTED') {
                showNotification(`Form for ${year} is already SUBMITTED.`, 'info');
            } else if (data.status === 'DRAFTED' || data.organizationName) {
                setShowDraftPrompt(true);
            }
        } else {
            setFormData(prev => ({
                ...prev,
                organizationName: '',
                phoneNumber: '',
                financialYear: year,
                transactions: [],
                documents: []
            }));
        }
    } catch (e) {
        console.error("Error fetching draft", e);
    } finally {
        setIsLoadingDraft(false);
    }
  }, [userId, showNotification]);

  useEffect(() => {
    if(formData.financialYear) {
        fetchDraft(formData.financialYear);
    }
  }, [formData.financialYear, fetchDraft]);

  const getPayload = () => ({
    organizationName: formData.organizationName,
    phoneNumber: formData.phoneNumber,
    financialYear: formData.financialYear,
    transactions: formData.transactions,
    documents: formData.documents
  });

  const validateForm = (): boolean => {
    if (!formData.financialYear) { showNotification(VALIDATION_MESSAGES.FORM_FY_REQUIRED, 'warning'); return false; }
    if (!formData.organizationName.trim()) { showNotification(VALIDATION_MESSAGES.FORM_ORG_REQUIRED, 'warning'); return false; }
    if (!formData.phoneNumber.trim()) { showNotification(VALIDATION_MESSAGES.FORM_PHONE_REQUIRED, 'warning'); return false; }
    
    const phoneErr = validateField('phoneNumber', formData.phoneNumber);
    if(phoneErr) { showNotification(phoneErr, 'warning'); return false; }

    if (formData.transactions.length === 0) { showNotification("At least one transaction is required", 'warning'); return false; }
    
    const [startYear, endYear] = formData.financialYear.split('-').map(Number);
    const fyStart = new Date(startYear, 3, 1); // April 1st
    const fyEnd = new Date(endYear, 2, 31); // March 31st

    for (const tx of formData.transactions) {
        if (!tx.transactionDate) { showNotification(VALIDATION_MESSAGES.TX_DATE_REQUIRED, 'warning'); return false; }
        const d = new Date(tx.transactionDate);
        if (d < fyStart || d > fyEnd) {
            showNotification(`Transaction date ${tx.transactionDate} is outside Financial Year ${formData.financialYear}`, 'error');
            return false;
        }
        if (tx.amount <= 0) { showNotification(VALIDATION_MESSAGES.TX_AMOUNT_INVALID, 'warning'); return false; }
        if (tx.taxAmount < 0) { showNotification(VALIDATION_MESSAGES.TX_TAX_INVALID, 'warning'); return false; }
        if (!tx.type) { showNotification(VALIDATION_MESSAGES.TX_TYPE_REQUIRED, 'warning'); return false; }
    }

    if (formData.documents.length === 0) { showNotification("Please upload supporting documents (e.g., PAN, Aadhaar)", 'warning'); return false; }
    for(const doc of formData.documents) {
        if(!doc.fileName) { showNotification(VALIDATION_MESSAGES.DOC_FILENAME_REQUIRED, 'warning'); return false; }
    }

    return true;
  };

  const handleSaveDraft = async () => {
    if (!userId) { showNotification("User session expired", 'error'); return; }
    if (!formData.financialYear) { showNotification(VALIDATION_MESSAGES.FORM_FY_REQUIRED, 'warning'); return; }
    
    try {
      const response = await fetch('http://localhost:6600/api/form90c/draft', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'userId': userId
        },
        body: JSON.stringify(getPayload()),
      });

      if (response.ok) {
        showNotification("Draft saved successfully!", 'success');
      } else {
        const txt = await response.text();
        showNotification("Failed to save draft: " + txt, 'error');
      }
    } catch (e) {
      console.error(e);
      showNotification("Error saving draft. Network issue.", 'error');
    }
  };

  const handleSubmit = async () => {
    if (!userId) { showNotification("User session expired", 'error'); return; }
    
    if (!validateForm()) return;

    try {
      const response = await fetch('http://localhost:6600/api/form90c/submit', {
        method: 'PUT',
        headers: { 
            'Content-Type': 'application/json',
            'userId': userId
        },
        body: JSON.stringify(getPayload()),
      });

      if (response.ok) {
        showNotification("Form 90C Submitted Successfully!", 'success');
        fetchDraft(formData.financialYear);
      } else {
        const txt = await response.text();
        showNotification("Submission failed: " + txt, 'error');
      }
    } catch (e) {
      console.error(e);
      showNotification("Error submitting form. Network issue.", 'error');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      
      <div className="glass-card max-w-5xl mx-auto rounded-xl shadow-2xl overflow-hidden min-h-[600px] flex flex-col">
        <div className="bg-blue-600 p-6 text-center text-white">
            <h2 className="text-2xl font-bold">Form 90C Application</h2>
            <p className="opacity-90">Financial Year: {formData.financialYear || 'Not Selected'}</p>
        </div>

        {isLoadingDraft ? (
            <div className="flex-grow flex justify-center items-center p-10">
                <p className="text-gray-500 font-medium">Fetching data for {formData.financialYear}...</p>
            </div>
        ) : showDraftPrompt ? (
            <div className="flex-grow flex flex-col items-center justify-center p-10 text-center animate-slide-up">
                <div className="bg-yellow-50 dark:bg-yellow-900/30 p-8 rounded-full mb-6">
                    <span className="text-6xl">💾</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Draft Found</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-md">
                    We found a saved draft for the Financial Year <b>{formData.financialYear}</b>. 
                    Would you like to resume where you left off?
                </p>
                <div className="flex gap-4">
                    <button 
                        onClick={() => setShowDraftPrompt(false)}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold shadow-lg transition"
                    >
                        Continue to edit
                    </button>
                </div>
            </div>
        ) : (
            <>
                <div className="flex justify-center my-6">
                    <button 
                        onClick={() => setActiveStep(1)}
                        className={`px-6 py-2 rounded-l-full font-bold transition ${activeStep === 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}
                    >
                        1. Details
                    </button>
                    <button 
                        onClick={() => {
                            if(!formData.financialYear) { showNotification(VALIDATION_MESSAGES.FORM_FY_REQUIRED, 'warning'); return; }
                            setActiveStep(2)
                        }}
                        className={`px-6 py-2 rounded-r-full font-bold transition ${activeStep === 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}
                    >
                        2. Documents
                    </button>
                </div>

                <div className="p-6 md:p-8 flex-grow">
                    {activeStep === 1 && <FormDetails formData={formData} setFormData={setFormData} />}
                    {activeStep === 2 && <FileUpload formData={formData} setFormData={setFormData} />}
                </div>

                <div className="p-6 bg-gray-50 dark:bg-slate-800 flex justify-end gap-4 border-t border-gray-200 dark:border-gray-700">
                    <button 
                        onClick={handleSaveDraft} 
                        disabled={isLoadingDraft}
                        className="px-6 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 font-semibold transition dark:border-blue-400 dark:text-blue-400 dark:hover:bg-slate-700 disabled:opacity-50"
                    >
                        Save Draft
                    </button>
                    {activeStep === 2 ? (
                        <button 
                            onClick={handleSubmit} 
                            disabled={isLoadingDraft}
                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold shadow-lg transition disabled:opacity-50"
                        >
                            Submit Form
                        </button>
                    ) : (
                        <button 
                            onClick={() => {
                                if(!formData.financialYear) { showNotification(VALIDATION_MESSAGES.FORM_FY_REQUIRED, 'warning'); return; }
                                setActiveStep(2);
                            }} 
                            disabled={isLoadingDraft}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold shadow-lg transition disabled:opacity-50"
                        >
                            Next Step
                        </button>
                    )}
                </div>
            </>
        )}
      </div>
        <br />
      <div className="flex justify-end mb-4 max-w-5xl mx-auto">
        <button 
            onClick={() => navigate('/submitted-forms')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold shadow-lg transition disabled:opacity-50"
        >
            Click here to see the submitted forms
        </button>
      </div>

    </div>
  );
};

export default Form90C;