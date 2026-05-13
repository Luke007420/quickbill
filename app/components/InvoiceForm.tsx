'use client';

import { type ChangeEvent } from 'react';
import type { InvoiceData, LineItem, Currency } from '../types/invoice';
import { genId, calcLineAmount, calcSubtotal, formatCurrency, parseNum } from '../utils/formatters';

const CURRENCIES: Currency[] = ['NZD', 'USD', 'EUR', 'GBP', 'AUD'];

const input =
  'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors bg-white';
const label = 'block text-xs font-medium text-gray-600 mb-1';
const section = 'bg-white rounded-xl border border-gray-200 p-5';
const sectionTitle = 'text-xs font-bold text-gray-400 uppercase tracking-widest mb-4';

interface Props {
  data: InvoiceData;
  onChange: (data: InvoiceData) => void;
  onDownload: () => Promise<void>;
  isGenerating: boolean;
}

export default function InvoiceForm({ data, onChange, onDownload, isGenerating }: Props) {
  const set = (updates: Partial<InvoiceData>) => onChange({ ...data, ...updates });

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => set({ logo: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  const updateItem = (id: string, updates: Partial<LineItem>) =>
    onChange({
      ...data,
      lineItems: data.lineItems.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    });

  const addItem = () =>
    onChange({ ...data, lineItems: [...data.lineItems, { id: genId(), description: '', quantity: '1', rate: '' }] });

  const removeItem = (id: string) => {
    if (data.lineItems.length <= 1) return;
    onChange({ ...data, lineItems: data.lineItems.filter((item) => item.id !== id) });
  };

  const subtotal = calcSubtotal(data.lineItems);
  const taxAmount = data.taxEnabled ? subtotal * (parseNum(data.taxRate) / 100) : 0;
  const total = subtotal + taxAmount;

  return (
    <div className="space-y-5">
      {/* Your Details */}
      <div className={section}>
        <h2 className={sectionTitle}>Your Details</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <label className={label}>Business / Your Name</label>
            <input
              type="text"
              className={input}
              placeholder="Acme Studio"
              value={data.businessName}
              onChange={(e) => set({ businessName: e.target.value })}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={label}>Email</label>
            <input
              type="email"
              className={input}
              placeholder="you@example.com"
              value={data.email}
              onChange={(e) => set({ email: e.target.value })}
            />
          </div>
          <div className="col-span-2">
            <label className={label}>Address <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea
              className={`${input} resize-none`}
              rows={2}
              placeholder="123 Main St, Auckland 1010"
              value={data.address}
              onChange={(e) => set({ address: e.target.value })}
            />
          </div>
          <div className="col-span-2">
            <label className={label}>Logo <span className="text-gray-400 font-normal">(optional)</span></label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Upload logo
                <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
              </label>
              {data.logo && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={data.logo} alt="Logo preview" className="h-8 w-auto object-contain rounded" />
                  <button
                    onClick={() => set({ logo: null })}
                    className="text-xs text-red-400 hover:text-red-600 transition-colors"
                  >
                    Remove
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Client Details */}
      <div className={section}>
        <h2 className={sectionTitle}>Client Details</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <label className={label}>Client Name</label>
            <input
              type="text"
              className={input}
              placeholder="Client Corp."
              value={data.clientName}
              onChange={(e) => set({ clientName: e.target.value })}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={label}>Client Email</label>
            <input
              type="email"
              className={input}
              placeholder="client@example.com"
              value={data.clientEmail}
              onChange={(e) => set({ clientEmail: e.target.value })}
            />
          </div>
          <div className="col-span-2">
            <label className={label}>Client Address <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea
              className={`${input} resize-none`}
              rows={2}
              placeholder="456 Client St, Wellington 6011"
              value={data.clientAddress}
              onChange={(e) => set({ clientAddress: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Invoice Details */}
      <div className={section}>
        <h2 className={sectionTitle}>Invoice Details</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <label className={label}>Invoice Number</label>
            <input
              type="text"
              className={input}
              value={data.invoiceNumber}
              onChange={(e) => set({ invoiceNumber: e.target.value })}
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className={label}>Currency</label>
            <select
              className={input}
              value={data.currency}
              onChange={(e) => set({ currency: e.target.value as Currency })}
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>Invoice Date</label>
            <input
              type="date"
              className={input}
              value={data.invoiceDate}
              onChange={(e) => set({ invoiceDate: e.target.value })}
            />
          </div>
          <div>
            <label className={label}>Due Date</label>
            <input
              type="date"
              className={input}
              value={data.dueDate}
              onChange={(e) => set({ dueDate: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className={section}>
        <h2 className={sectionTitle}>Line Items</h2>
        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-sm min-w-[420px]">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left pb-2 text-xs font-medium text-gray-400 pr-2">Description</th>
                <th className="text-right pb-2 text-xs font-medium text-gray-400 w-16 px-2">Qty</th>
                <th className="text-right pb-2 text-xs font-medium text-gray-400 w-24 px-2">Rate</th>
                <th className="text-right pb-2 text-xs font-medium text-gray-400 w-24 pl-2">Amount</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.lineItems.map((item) => {
                const amt = calcLineAmount(item.quantity, item.rate);
                return (
                  <tr key={item.id}>
                    <td className="py-1.5 pr-2">
                      <input
                        type="text"
                        className={input}
                        placeholder="Service or product…"
                        value={item.description}
                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                      />
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={`${input} text-right`}
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, { quantity: e.target.value })}
                      />
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className={`${input} text-right`}
                        placeholder="0.00"
                        value={item.rate}
                        onChange={(e) => updateItem(item.id, { rate: e.target.value })}
                      />
                    </td>
                    <td className="py-1.5 pl-2 text-right font-semibold text-gray-800 tabular-nums whitespace-nowrap">
                      {formatCurrency(amt, data.currency)}
                    </td>
                    <td className="py-1.5 pl-1">
                      {data.lineItems.length > 1 && (
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-gray-300 hover:text-red-400 transition-colors rounded"
                          aria-label="Remove item"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <button
          onClick={addItem}
          className="mt-3 inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add item
        </button>
      </div>

      {/* Totals */}
      <div className={section}>
        <h2 className={sectionTitle}>Totals</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-semibold tabular-nums">{formatCurrency(subtotal, data.currency)}</span>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-gray-500 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={data.taxEnabled}
                onChange={(e) => set({ taxEnabled: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              Add tax
            </label>
            {data.taxEnabled && (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="w-20 px-2 py-1.5 border border-gray-300 rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={data.taxRate}
                  onChange={(e) => set({ taxRate: e.target.value })}
                />
                <span className="text-gray-400 text-xs">%</span>
                <span className="font-semibold tabular-nums w-24 text-right">
                  {formatCurrency(taxAmount, data.currency)}
                </span>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-gray-200">
            <span className="font-bold text-gray-900">Total</span>
            <span className="font-black text-lg text-blue-600 tabular-nums">
              {formatCurrency(total, data.currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className={section}>
        <h2 className={sectionTitle}>Notes</h2>
        <textarea
          className={`${input} resize-none`}
          rows={3}
          placeholder="Payment due within 14 days. Bank account: 00-0000-0000000-00"
          value={data.notes}
          onChange={(e) => set({ notes: e.target.value })}
        />
      </div>

      {/* Download button */}
      <button
        onClick={onDownload}
        disabled={isGenerating}
        className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-base rounded-xl transition-colors flex items-center justify-center gap-2.5 shadow-sm cursor-pointer disabled:cursor-not-allowed"
      >
        {isGenerating ? (
          <>
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Generating PDF…
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download Invoice PDF
          </>
        )}
      </button>
    </div>
  );
}
