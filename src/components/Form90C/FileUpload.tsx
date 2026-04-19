import React from 'react';
import { Form90CDTO, DocumentType } from '../../models/Form90C';
import { VALIDATION_MESSAGES } from '../../utils/Messages';
import { useNotification } from '../../context/NotificationContext';

interface FileUploadProps {
  formData: Form90CDTO;
  setFormData: React.Dispatch<React.SetStateAction<Form90CDTO>>;
}

const FileUpload: React.FC<FileUploadProps> = ({ formData, setFormData }) => {
  const { showNotification } = useNotification();

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64Clean = result.split(',')[1];
        resolve(base64Clean);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showNotification(VALIDATION_MESSAGES.FILE_SIZE_ERROR, 'error');
      return;
    }

    if (file.type !== "application/pdf" && file.type !== "image/jpeg") {
        showNotification(VALIDATION_MESSAGES.FILE_TYPE_ERROR, 'error');
        return;
    }

    try {
      const base64 = await convertToBase64(file);
      
      const newDoc = {
        documentType: type,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        fileData: base64
      };

      setFormData(prev => {
        const filtered = prev.documents.filter(d => d.documentType !== type);
        return { ...prev, documents: [...filtered, newDoc] };
      });
      showNotification(`${type} uploaded successfully.`, 'success');
    } catch (err) {
      console.error("File conversion failed", err);
      showNotification("Failed to process file.", 'error');
    }
  };

  const getFileName = (type: string) => {
    const doc = formData.documents.find(d => d.documentType === type);
    return doc ? doc.fileName : "No file selected";
  };

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold dark:text-white border-b pb-2">Upload Documents</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">Allowed formats: PDF, JPG. Max size: 2MB.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="glass-card p-6 rounded-lg border-dashed border-2 border-gray-300 dark:border-gray-600">
            <label className="block font-bold mb-2 dark:text-white">PAN Card</label>
            <input 
                title='panCard'
                type="file" 
                onChange={(e) => handleFileChange(e, DocumentType.PAN)}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <p className="mt-2 text-xs text-green-600 font-mono">Current: {getFileName(DocumentType.PAN)}</p>
        </div>

        <div className="glass-card p-6 rounded-lg border-dashed border-2 border-gray-300 dark:border-gray-600">
            <label className="block font-bold mb-2 dark:text-white">Aadhaar Card</label>
             <input 
                title='aadhaarCard'
                type="file" 
                onChange={(e) => handleFileChange(e, DocumentType.AADHAAR)}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <p className="mt-2 text-xs text-green-600 font-mono">Current: {getFileName(DocumentType.AADHAAR)}</p>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;