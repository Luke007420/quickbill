export interface LineItem {
  id: string;
  description: string;
  quantity: string;
  rate: string;
}

export type Currency = 'NZD' | 'USD' | 'EUR' | 'GBP' | 'AUD';

export interface InvoiceData {
  businessName: string;
  email: string;
  address: string;
  logo: string | null;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  currency: Currency;
  lineItems: LineItem[];
  taxEnabled: boolean;
  taxRate: string;
  notes: string;
}
