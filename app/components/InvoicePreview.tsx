'use client';

import type { InvoiceData } from '../types/invoice';
import {
  formatCurrency,
  formatDate,
  calcLineAmount,
  calcSubtotal,
  parseNum,
} from '../utils/formatters';

export default function InvoicePreview({ data }: { data: InvoiceData }) {
  const subtotal = calcSubtotal(data.lineItems);
  const taxAmount = data.taxEnabled ? subtotal * (parseNum(data.taxRate) / 100) : 0;
  const total = subtotal + taxAmount;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-8 space-y-6">
        {/* Header: logo + business info */}
        <div className="flex justify-between items-start gap-4">
          <div className="flex-shrink-0">
            {data.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={data.logo} alt="Logo" className="h-16 w-auto max-w-[120px] object-contain" />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-gray-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>
          <div className="text-right">
            <p className="font-bold text-gray-900 text-base leading-tight">
              {data.businessName || <span className="text-gray-300">Your Business</span>}
            </p>
            {data.email && <p className="text-sm text-gray-500 mt-0.5">{data.email}</p>}
            {data.address && (
              <div className="text-sm text-gray-500 mt-0.5 space-y-0">
                {data.address.split('\n').map((line, i) => <p key={i}>{line}</p>)}
              </div>
            )}
          </div>
        </div>

        <div className="h-px bg-gray-100" />

        {/* Invoice title + dates */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-black text-blue-600 tracking-tight leading-none">INVOICE</h1>
            <p className="text-gray-400 text-sm mt-1.5">{data.invoiceNumber || 'QB-0001'}</p>
          </div>
          <div className="text-right space-y-1 text-sm">
            <div className="flex justify-end items-baseline gap-3">
              <span className="text-gray-400 text-xs">Invoice Date</span>
              <span className="font-medium text-gray-700 w-36 text-right">
                {formatDate(data.invoiceDate) || '—'}
              </span>
            </div>
            <div className="flex justify-end items-baseline gap-3">
              <span className="text-gray-400 text-xs">Due Date</span>
              <span className="font-medium text-gray-700 w-36 text-right">
                {formatDate(data.dueDate) || '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Bill To */}
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Bill To</p>
          <p className="font-semibold text-gray-900">
            {data.clientName || <span className="text-gray-300 font-normal">Client name</span>}
          </p>
          {data.clientEmail && <p className="text-sm text-gray-500 mt-0.5">{data.clientEmail}</p>}
          {data.clientAddress && (
            <div className="text-sm text-gray-500 mt-0.5">
              {data.clientAddress.split('\n').map((line, i) => <p key={i}>{line}</p>)}
            </div>
          )}
        </div>

        {/* Line items */}
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="text-left pb-2.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Description
              </th>
              <th className="text-right pb-2.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider w-10">
                Qty
              </th>
              <th className="text-right pb-2.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider w-24 pl-3">
                Rate
              </th>
              <th className="text-right pb-2.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider w-24 pl-3">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {data.lineItems.map((item) => {
              const amt = calcLineAmount(item.quantity, item.rate);
              return (
                <tr key={item.id} className="border-b border-gray-100">
                  <td className="py-2.5 text-gray-800">
                    {item.description || <span className="text-gray-300 italic text-xs">Item description</span>}
                  </td>
                  <td className="py-2.5 text-right text-gray-500">{item.quantity || '—'}</td>
                  <td className="py-2.5 text-right text-gray-500 pl-3">
                    {item.rate ? formatCurrency(parseNum(item.rate), data.currency) : '—'}
                  </td>
                  <td className="py-2.5 text-right font-semibold text-gray-900 pl-3">
                    {item.rate ? formatCurrency(amt, data.currency) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-52 space-y-2 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span className="font-medium text-gray-700">{formatCurrency(subtotal, data.currency)}</span>
            </div>
            {data.taxEnabled && (
              <div className="flex justify-between text-gray-500">
                <span>Tax ({data.taxRate || 0}%)</span>
                <span className="font-medium text-gray-700">{formatCurrency(taxAmount, data.currency)}</span>
              </div>
            )}
            <div className="flex justify-between pt-3 border-t-2 border-gray-200">
              <span className="font-bold text-gray-900">Total</span>
              <span className="font-black text-lg text-blue-600">{formatCurrency(total, data.currency)}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {data.notes && (
          <div className="border-t border-gray-100 pt-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Notes</p>
            <p className="text-sm text-gray-500 whitespace-pre-line leading-relaxed">{data.notes}</p>
          </div>
        )}
      </div>

      {/* Blue footer accent */}
      <div className="h-1.5 bg-blue-600" />
    </div>
  );
}
