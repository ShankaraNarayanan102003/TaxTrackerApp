export interface FormTransactionDTO {
  transactionDate: string;
  amount: number;
  taxAmount: number;
  type: string;
}

export enum DocumentType {
  PAN = 'PAN',
  AADHAAR = 'AADHAAR',
  OTHER = 'OTHER'
}

export interface DocumentDTO {
  documentType: DocumentType | string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileData: string;
}

export interface Form90CDTO {
  form90cId?: number;
  organizationName: string;
  phoneNumber: string;
  financialYear: string;
  status?: 'DRAFTED' | 'SUBMITTED';
  userId?: number;
  transactions: FormTransactionDTO[];
  documents: DocumentDTO[];
}

export interface Form90CResponseDTO {
    form90cId: number;
    organizationName: string;
    phoneNumber: string;
    financialYear: string;
    status: string;
    transactions: any[]; 
}
