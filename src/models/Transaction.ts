export interface TransactionResponseDTO {
  transactionId: number;
  amount: number;
  taxAmount: number;
  type: string;
  organizationName: string;
  transactionDate: string;
  transactionType?: string;
}

export interface TransactionsDTO {
  totalRecords: number;
  pageNum: number;
  pageSize: number;
  transactions: TransactionResponseDTO[];
}
