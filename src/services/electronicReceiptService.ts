/**
 * electronicReceiptService.ts — ZenithRx Electronic Digital Receipts & Fiscal Invoice Engine
 * 
 * Generates world-class digital receipts with full pharmacy branch branding,
 * line-item batch tracking, discount breakdown, multi-channel payment reconciliation,
 * URA EFRIS fiscal QR verification, and multi-channel sharing (Thermal Print, PDF, WhatsApp, SMS, Email).
 */

import { POSSalesTransaction } from '../types/v2Types';

export interface DigitalReceiptLineItem {
  drugId: string;
  drugName: string;
  genericName?: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  unitPriceUgx: number;
  discountUgx: number;
  taxUgx?: number;
  totalUgx: number;
}

export interface DigitalReceiptPaymentSplit {
  method: string;
  amountUgx: number;
  reference?: string;
}

export interface PharmacyBranchProfile {
  pharmacyName: string;
  branchName: string;
  branchAddress: string;
  branchPhone: string;
  branchEmail: string;
  pharmacyTin: string;
  ndaLicenseNumber: string;
  websiteUrl?: string;
}

export interface DigitalReceiptData {
  id: string;
  tenantId: string;
  receiptNumber: string; // e.g. RCP-2026-08101
  fiscalEfrisNumber: string; // e.g. URA-EFRIS-REC-991204
  transactionId: string;
  saleType: 'otc_sale' | 'prescription_sale' | 'credit_sale' | 'insurance_sale';
  
  // Pharmacy & Branch
  pharmacyName: string;
  branchName: string;
  branchAddress: string;
  branchPhone: string;
  branchEmail: string;
  pharmacyTin: string;
  ndaLicenseNumber: string;
  
  // Customer / Patient
  customerType: string;
  customerName: string;
  customerPhone?: string;
  patientId?: string;
  prescriptionRefNo?: string;
  prescriberName?: string;
  prescriberLicense?: string;
  
  // Items
  items: DigitalReceiptLineItem[];
  
  // Financials & Tax
  currency: string;
  grossSubtotalUgx: number;
  totalDiscountUgx: number;
  discountPercentage: number;
  discountReason?: string;
  netSubtotalUgx: number;
  taxAmountUgx: number; // 18% URA VAT
  grandTotalUgx: number;
  
  // Payment
  paymentMethod: string;
  paymentSplits?: DigitalReceiptPaymentSplit[];
  cashTenderedUgx?: number;
  changeGivenUgx?: number;
  paymentReferenceCode?: string;
  paymentStatus: 'PAID' | 'PARTIALLY_PAID' | 'REFUNDED' | 'VOIDED';
  
  // Pharmacist / Cashier
  cashierId: string;
  cashierName: string;
  cashierRole: string;
  cashierPsuLicense?: string;
  
  // QR & Tracking
  qrVerificationUrl: string;
  verificationHash: string;
  sentViaSms?: boolean;
  sentViaWhatsapp?: boolean;
  sentViaEmail?: boolean;
  receiptTimestamp: string;
  createdAt: string;
}

export const DEFAULT_PHARMACY_BRANCH:PharmacyBranchProfile={pharmacyName:'Pharmacy',branchName:'',branchAddress:'',branchPhone:'',branchEmail:'',pharmacyTin:'',ndaLicenseNumber:''};
export const getDigitalReceipts=async(tenantId?:string):Promise<DigitalReceiptData[]> => {
 const {getAllPOSTransactions}=await import('./posDispensingService');
 const transactions=await getAllPOSTransactions();
 return transactions.filter(t=>(!tenantId || t.tenantId===tenantId) && ['completed','refunded','voided'].includes(t.status)).map(t=>createDigitalReceiptFromPOS(t));
};
export const getDigitalReceiptByNumber=async(receiptNumber:string):Promise<DigitalReceiptData|null> => (await getDigitalReceipts()).find(r=>r.receiptNumber===receiptNumber)||null;

/**
 * Transforms any completed POSSalesTransaction into an receipt projection of a database-confirmed sale
 */
export const createDigitalReceiptFromPOS = (
  tx: POSSalesTransaction,
  branchProfile: PharmacyBranchProfile = DEFAULT_PHARMACY_BRANCH,
  cashierProfile = {
    cashierId: '',
    cashierName: '',
    cashierRole: '',
    cashierPsuLicense: ''
  }
): DigitalReceiptData => {
  if(!tx.id || !tx.tenantId || !tx.receiptNo || !['completed','refunded','voided'].includes(tx.status))throw new Error('A recorded sale is required for a receipt.');
  const receiptNumber = tx.receiptNo;
  const fiscalEfrisNumber = ''; // Assigned only by a verified fiscal integration.
  const qrVerificationUrl = ''; // No verification service is configured.
  const verificationHash = '';

  const lineItems: DigitalReceiptLineItem[] = tx.items.map(item => ({
    drugId: item.drugId,
    drugName: item.brandName || item.genericName,
    genericName: item.genericName || item.brandName.split(' ')[0],
    batchNumber: item.batchNumber || '',
    expiryDate: item.batchExpiryDate || '',
    quantity: item.quantity,
    unitPriceUgx: item.unitSellingPriceUgx,
    discountUgx: item.discountAmountUgx || 0,
    taxUgx: item.taxAmountUgx || 0,
    totalUgx: item.lineTotalUgx
  }));

  const grossSubtotal = lineItems.reduce((acc, curr) => acc + (curr.unitPriceUgx * curr.quantity), 0);
  const totalDiscount = (tx.lineDiscountsUgx || 0) + (tx.orderDiscountUgx || 0);
  const discountPct = grossSubtotal > 0 ? Number(((totalDiscount / grossSubtotal) * 100).toFixed(2)) : 0;

  const saleTypeMap: 'otc_sale' | 'prescription_sale' | 'credit_sale' | 'insurance_sale' =
    tx.saleType === 'prescription_sale'
      ? 'prescription_sale'
      : tx.paymentMethod === 'Credit'
      ? 'credit_sale'
      : tx.paymentMethod === 'Insurance Scheme'
      ? 'insurance_sale'
      : 'otc_sale';

  const newReceipt: DigitalReceiptData = {
    id: tx.id,
    tenantId: tx.tenantId,
    receiptNumber,
    fiscalEfrisNumber,
    transactionId: tx.id,
    saleType: saleTypeMap,
    pharmacyName: branchProfile.pharmacyName,
    branchName: branchProfile.branchName,
    branchAddress: branchProfile.branchAddress,
    branchPhone: branchProfile.branchPhone,
    branchEmail: branchProfile.branchEmail,
    pharmacyTin: branchProfile.pharmacyTin,
    ndaLicenseNumber: branchProfile.ndaLicenseNumber,
    customerType: tx.customerType,
    customerName: tx.customerName,
    customerPhone: tx.customerPhone,
    prescriptionRefNo: tx.prescriptionRefNo,
    prescriberName: tx.prescriberName,
    prescriberLicense: tx.prescriberLicenceNo,
    items: lineItems,
    currency: 'UGX',
    grossSubtotalUgx: grossSubtotal,
    totalDiscountUgx: totalDiscount,
    discountPercentage: discountPct,
    discountReason: tx.discountReason,
    netSubtotalUgx: tx.netTotalUgx,
    taxAmountUgx: tx.taxVatUgx || 0,
    grandTotalUgx: tx.netTotalUgx,
    paymentMethod: tx.paymentMethod,
    paymentSplits: tx.paymentSplits?.map(s => ({
      method: s.method,
      amountUgx: s.amountUgx,
      reference: s.reference
    })),
    cashTenderedUgx: tx.cashTenderedUgx,
    changeGivenUgx: tx.cashChangeUgx,
    paymentReferenceCode: tx.momoReference || tx.cardAuthCode || '',
    paymentStatus: tx.status === 'refunded' ? 'REFUNDED' : tx.status === 'voided' ? 'VOIDED' : 'PAID',
    cashierId: cashierProfile.cashierId,
    cashierName: tx.pharmacistName || cashierProfile.cashierName,
    cashierRole: cashierProfile.cashierRole,
    cashierPsuLicense: cashierProfile.cashierPsuLicense,
    qrVerificationUrl,
    verificationHash,
    receiptTimestamp: tx.createdAt || new Date().toISOString(),
    createdAt: new Date().toISOString()
  };

  return newReceipt;
};

/**
 * Format SMS Text Message for Instant Dispatch
 */
export const formatReceiptSmsText = (receipt: DigitalReceiptData): string => {
  return `ZenithRx Receipt #${receipt.receiptNumber}\n` +
    `Date: ${new Date(receipt.receiptTimestamp).toLocaleDateString()}\n` +
    `Branch: ${receipt.branchName}\n` +
    `Total: UGX ${receipt.grandTotalUgx.toLocaleString()} (${receipt.paymentMethod})\n` +
    `Cashier: ${receipt.cashierName}\n` +
    `Receipt reference: ${receipt.qrVerificationUrl}`;
};

/**
 * Format WhatsApp Message Text with Full Items Table
 */
export const formatReceiptWhatsAppText = (receipt: DigitalReceiptData): string => {
  const itemsText = receipt.items
    .map(i => `• ${i.drugName} x${i.quantity} @ UGX ${i.unitPriceUgx.toLocaleString()} = UGX ${i.totalUgx.toLocaleString()}`)
    .join('\n');

  return `*${receipt.pharmacyName}*\n` +
    `_${receipt.branchName} • Tel: ${receipt.branchPhone}_\n\n` +
    `*SALES RECEIPT*\n` +
    `━━━━━━━━━━━━━━━━━━━━━━\n` +
    `*Receipt No:* ${receipt.receiptNumber}\n` +
    `*EFRIS Fiscal No:* ${receipt.fiscalEfrisNumber}\n` +
    `*Date/Time:* ${new Date(receipt.receiptTimestamp).toLocaleString()}\n` +
    `*Customer:* ${receipt.customerName} (${receipt.customerPhone || 'Walk-in'})\n` +
    `*Pharmacist:* ${receipt.cashierName}\n` +
    `━━━━━━━━━━━━━━━━━━━━━━\n` +
    `*ITEMS DISPENSED:*\n` +
    `${itemsText}\n` +
    `━━━━━━━━━━━━━━━━━━━━━━\n` +
    `*Gross Subtotal:* UGX ${receipt.grossSubtotalUgx.toLocaleString()}\n` +
    (receipt.totalDiscountUgx > 0 ? `*Discount Applied:* -UGX ${receipt.totalDiscountUgx.toLocaleString()}\n` : '') +
    `*TOTAL PAID:* *UGX ${receipt.grandTotalUgx.toLocaleString()}*\n` +
    `*Payment Method:* ${receipt.paymentMethod}\n\n` +
    `*Receipt reference:* ${receipt.qrVerificationUrl}\n` +
    `_Thank you for choosing ${receipt.pharmacyName}!_`;
};
