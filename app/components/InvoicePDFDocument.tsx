/* eslint-disable jsx-a11y/alt-text */
import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer';
import type { InvoiceData } from '../types/invoice';
import {
  formatCurrency,
  formatDate,
  calcLineAmount,
  calcSubtotal,
  parseNum,
} from '../utils/formatters';

const s = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 60,
    paddingHorizontal: 48,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#1f2937',
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  logo: { width: 60, height: 60, objectFit: 'contain' },
  businessInfo: { alignItems: 'flex-end' },
  businessName: { fontFamily: 'Helvetica-Bold', fontSize: 13, color: '#111827', marginBottom: 2 },
  bizDetail: { fontSize: 9, color: '#6b7280', marginBottom: 1 },
  divider: { height: 1, backgroundColor: '#e5e7eb', marginBottom: 24 },
  invoiceBlock: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  invoiceTitle: { fontFamily: 'Helvetica-Bold', fontSize: 26, color: '#2563eb', letterSpacing: 1 },
  invoiceNumber: { fontSize: 9, color: '#6b7280', marginTop: 4 },
  dateRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 4 },
  dateLabel: { fontSize: 9, color: '#6b7280', width: 72, textAlign: 'right' },
  dateValue: { fontFamily: 'Helvetica-Bold', fontSize: 9, color: '#374151', width: 100, textAlign: 'right' },
  billToBox: { backgroundColor: '#f9fafb', padding: 12, borderRadius: 4, marginBottom: 24 },
  billToLabel: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 8,
    color: '#9ca3af',
    letterSpacing: 1,
    marginBottom: 5,
  },
  billToName: { fontFamily: 'Helvetica-Bold', fontSize: 11, color: '#111827', marginBottom: 2 },
  billToDetail: { fontSize: 9, color: '#6b7280', marginBottom: 1 },
  tableHeaderRow: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 5,
    marginBottom: 2,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingVertical: 7,
  },
  colDesc: { flex: 1, fontSize: 9 },
  colQty: { width: 36, fontSize: 9, textAlign: 'right' },
  colRate: { width: 72, fontSize: 9, textAlign: 'right' },
  colAmt: { width: 72, fontSize: 9, textAlign: 'right' },
  thText: { fontFamily: 'Helvetica-Bold', fontSize: 8, color: '#6b7280' },
  totalsSection: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 },
  totalsBox: { width: 210 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  totalLabel: { fontSize: 9, color: '#6b7280' },
  totalValue: { fontFamily: 'Helvetica-Bold', fontSize: 9, color: '#374151' },
  grandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 2,
    borderTopColor: '#e5e7eb',
    paddingTop: 8,
    marginTop: 2,
  },
  grandLabel: { fontFamily: 'Helvetica-Bold', fontSize: 11, color: '#111827' },
  grandValue: { fontFamily: 'Helvetica-Bold', fontSize: 13, color: '#2563eb' },
  notesSection: {
    marginTop: 28,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  notesLabel: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 8,
    color: '#9ca3af',
    letterSpacing: 1,
    marginBottom: 4,
  },
  notesText: { fontSize: 9, color: '#6b7280', lineHeight: 1.6 },
  footerBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, backgroundColor: '#2563eb' },
});

export function InvoicePDFDocument({ data }: { data: InvoiceData }) {
  const subtotal = calcSubtotal(data.lineItems);
  const taxAmount = data.taxEnabled ? subtotal * (parseNum(data.taxRate) / 100) : 0;
  const total = subtotal + taxAmount;

  return (
    <Document>
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={s.header}>
          <View>
            {data.logo ? (
              <Image src={data.logo} style={s.logo} />
            ) : (
              <View style={{ width: 60, height: 60 }} />
            )}
          </View>
          <View style={s.businessInfo}>
            <Text style={s.businessName}>{data.businessName || 'Your Business'}</Text>
            {!!data.email && <Text style={s.bizDetail}>{data.email}</Text>}
            {data.address.split('\n').filter(Boolean).map((line, i) => (
              <Text key={i} style={s.bizDetail}>{line}</Text>
            ))}
          </View>
        </View>

        <View style={s.divider} />

        {/* Invoice title + dates */}
        <View style={s.invoiceBlock}>
          <View>
            <Text style={s.invoiceTitle}>INVOICE</Text>
            <Text style={s.invoiceNumber}>{data.invoiceNumber}</Text>
          </View>
          <View>
            <View style={s.dateRow}>
              <Text style={s.dateLabel}>Invoice Date</Text>
              <Text style={s.dateValue}>{formatDate(data.invoiceDate) || '—'}</Text>
            </View>
            <View style={s.dateRow}>
              <Text style={s.dateLabel}>Due Date</Text>
              <Text style={s.dateValue}>{formatDate(data.dueDate) || '—'}</Text>
            </View>
          </View>
        </View>

        {/* Bill To */}
        <View style={s.billToBox}>
          <Text style={s.billToLabel}>BILL TO</Text>
          <Text style={s.billToName}>{data.clientName || '—'}</Text>
          {!!data.clientEmail && <Text style={s.billToDetail}>{data.clientEmail}</Text>}
          {data.clientAddress.split('\n').filter(Boolean).map((line, i) => (
            <Text key={i} style={s.billToDetail}>{line}</Text>
          ))}
        </View>

        {/* Line items */}
        <View>
          <View style={s.tableHeaderRow}>
            <Text style={[s.colDesc, s.thText]}>DESCRIPTION</Text>
            <Text style={[s.colQty, s.thText]}>QTY</Text>
            <Text style={[s.colRate, s.thText]}>RATE</Text>
            <Text style={[s.colAmt, s.thText]}>AMOUNT</Text>
          </View>
          {data.lineItems.map((item, i) => {
            const amt = calcLineAmount(item.quantity, item.rate);
            return (
              <View key={i} style={s.tableRow}>
                <Text style={[s.colDesc, { color: '#374151' }]}>{item.description || '—'}</Text>
                <Text style={[s.colQty, { color: '#6b7280' }]}>{item.quantity || '—'}</Text>
                <Text style={[s.colRate, { color: '#6b7280' }]}>
                  {item.rate ? formatCurrency(parseNum(item.rate), data.currency) : '—'}
                </Text>
                <Text style={[s.colAmt, { fontFamily: 'Helvetica-Bold', color: '#111827' }]}>
                  {item.rate ? formatCurrency(amt, data.currency) : '—'}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Totals */}
        <View style={s.totalsSection}>
          <View style={s.totalsBox}>
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>Subtotal</Text>
              <Text style={s.totalValue}>{formatCurrency(subtotal, data.currency)}</Text>
            </View>
            {data.taxEnabled && (
              <View style={s.totalRow}>
                <Text style={s.totalLabel}>Tax ({data.taxRate || 0}%)</Text>
                <Text style={s.totalValue}>{formatCurrency(taxAmount, data.currency)}</Text>
              </View>
            )}
            <View style={s.grandRow}>
              <Text style={s.grandLabel}>Total</Text>
              <Text style={s.grandValue}>{formatCurrency(total, data.currency)}</Text>
            </View>
          </View>
        </View>

        {/* Notes */}
        {!!data.notes && (
          <View style={s.notesSection}>
            <Text style={s.notesLabel}>NOTES</Text>
            <Text style={s.notesText}>{data.notes}</Text>
          </View>
        )}

        <View style={s.footerBar} />
      </Page>
    </Document>
  );
}
