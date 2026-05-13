'use client';

import { useState, useCallback, useEffect } from 'react';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import type { InvoiceData } from './types/invoice';
import { getToday, getDueDateDefault, genId } from './utils/formatters';

function getInitialInvoiceNumber(): string {
  if (typeof window === 'undefined') return 'QB-0001';
  const count = parseInt(localStorage.getItem('qb_count') ?? '1', 10);
  return `QB-${String(count).padStart(4, '0')}`;
}

function buildInitialData(): InvoiceData {
  return {
    businessName: '',
    email: '',
    address: '',
    logo: null,
    clientName: '',
    clientEmail: '',
    clientAddress: '',
    invoiceNumber: 'QB-0001',
    invoiceDate: getToday(),
    dueDate: getDueDateDefault(),
    currency: 'NZD',
    lineItems: [{ id: genId(), description: '', quantity: '1', rate: '' }],
    taxEnabled: false,
    taxRate: '15',
    notes: '',
  };
}

export default function Home() {
  const [data, setData] = useState<InvoiceData>(buildInitialData);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const count = parseInt(localStorage.getItem('qb_count') ?? '1', 10);
    setData((prev) => ({ ...prev, invoiceNumber: `QB-${String(count).padStart(4, '0')}` }));
  }, []);

  const handleDownload = useCallback(async () => {
    setIsGenerating(true);
    try {
      const [{ pdf }, { InvoicePDFDocument }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('./components/InvoicePDFDocument'),
      ]);

      const blob = await pdf(<InvoicePDFDocument data={data} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `QuickBill-${data.invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      const current = parseInt(localStorage.getItem('qb_count') ?? '1', 10);
      localStorage.setItem('qb_count', String(current + 1));
    } catch (err) {
      console.error('PDF generation failed:', err);
      alert('Could not generate PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }, [data]);

  return (
    <div className="min-h-screen" style={{ background: '#f3f4f6' }}>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="text-lg font-black text-gray-900 tracking-tight">QuickBill</span>
          </div>
          <p className="text-sm text-gray-400 hidden sm:block">Professional invoices in seconds</p>
        </div>
      </header>

      {/* Main layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Form */}
          <div>
            <InvoiceForm data={data} onChange={setData} onDownload={handleDownload} isGenerating={isGenerating} />
          </div>

          {/* Preview */}
          <div className="lg:sticky lg:top-20">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Live Preview</p>
            <InvoicePreview data={data} />
          </div>
        </div>
      </main>
    </div>
  );
}
