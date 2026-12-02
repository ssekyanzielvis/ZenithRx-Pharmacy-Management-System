/** Legacy simulation entry points are retired. Canonical stock commands are exported below. */
export {loadStockSnapshot,stockCommand} from './stockControlService';
/**
 * procureToPayService.ts — Enterprise Procure-to-Pay (P2P) Pharmacy Workflow Service
 *
 * Implements the complete 9-Stage Pharmacy Procurement & Governance Lifecycle:
 * 1. Purchase Requisition (PR)
 * 2. Purchase Order (PO)
 * 3. Supplier Confirmation
 * 4. Goods Received Note (GRN)
 * 5. Batch Registration
 * 6. Quality/Quantity Verification & Cold Chain Inspection
 * 7. Supplier Invoice
 * 8. 3-Way Invoice Matching (PO vs GRN vs Invoice)
 * 9. Payment Authorization & Settlement
 */

import {
  ProcureToPayDossier,
  PurchaseRequisition,
  P2PPurchaseOrder,
  P2PGoodsReceivedNote,
  P2PQualityInspection,
  P2PSupplierInvoice,
  P2PInvoiceMatchingRecord,
  P2PPaymentVoucher,
  P2PKPIs,
} from '../types/v2Types';

// Initial realistic P2P dossiers
const INITIAL_DOSSIERS: ProcureToPayDossier[] = [];

let dossiersStore: ProcureToPayDossier[] = [...INITIAL_DOSSIERS];

/**
 * Fetch all P2P dossiers
 */
export function getAllP2PDossiers(tenantId: string = 'client-001'): ProcureToPayDossier[] {
  return [...dossiersStore];
}

/**
 * Get dossier by ID
 */
export function getP2PDossierById(id: string): ProcureToPayDossier | undefined {
  return dossiersStore.find((d) => d.id === id);
}

/**
 * Stage 1: Create a new Purchase Requisition
 */
export function createPurchaseRequisition(
  payload: Omit<PurchaseRequisition, 'id' | 'prNumber' | 'status' | 'createdAt'>
): ProcureToPayDossier {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

/**
 * Stage 1 -> Approve Requisition
 */
export function approvePurchaseRequisition(
  dossierId: string,
  approverName: string,
  approverRole: string
): ProcureToPayDossier {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

/**
 * Stage 2: Convert Approved Requisition to Purchase Order
 */
export function convertRequisitionToPurchaseOrder(
  dossierId: string,
  supplier: {
    id: string;
    name: string;
    licenseNo: string;
    email: string;
    phone: string;
    paymentTerms: string;
    expectedDeliveryDate: string;
  },
  creatorName: string,
  creatorRole: string
): ProcureToPayDossier {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

/**
 * Stage 3: Record Supplier Confirmation / Acknowledgment
 */
export function recordSupplierConfirmation(
  dossierId: string,
  ackReference: string,
  dispatchDate: string,
  notes?: string
): ProcureToPayDossier {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

/**
 * Stage 4 & 5: Record Goods Received Note (GRN) & Inward Batch Registration
 */
export function receiveGoodsAndRegisterBatches(
  dossierId: string,
  receiptData: {
    deliveryNoteNumber: string;
    waybillCarrierName: string;
    vehicleRegistration: string;
    totalPackagesReceived: number;
    externalCondition: string;
    receivedByName: string;
    receivedByRole: string;
    items: {
      genericName: string;
      brandName?: string;
      orderedQuantity: number;
      deliveredQuantity: number;
      unitOfMeasure: string;
      batchNumber: string;
      manufacturerName: string;
      countryOfOrigin: string;
      manufacturingDate: string;
      expiryDate: string;
      assignedStorageLocation: string;
      isColdChain: boolean;
      targetTemperatureRange?: string;
    }[];
  }
): ProcureToPayDossier {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

/**
 * Stage 6: Perform Quality/Quantity Verification & Quarantine Release
 */
export function performQualityVerification(
  dossierId: string,
  inspectionData: {
    inspectorPharmacistName: string;
    inspectorPsuLicenseNo: string;
    physicalCountVerified: boolean;
    sealsAndLabelingVerified: boolean;
    coldChainLogVerified: boolean;
    temperatureReadoutCelsius?: number;
    certificateOfAnalysisVerified: boolean;
    outcome: P2PQualityInspection['outcome'];
    passedQuantity: number;
    quarantinedQuantity: number;
    rejectedQuantity: number;
    qcRemarks: string;
  }
): ProcureToPayDossier {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

/**
 * Stage 7: Record Supplier Invoice
 */
export function recordSupplierInvoice(
  dossierId: string,
  invoiceData: {
    invoiceNumber: string;
    invoiceDate: string;
    dueDate: string;
    subtotalUgx: number;
    taxVatUgx: number;
    withholdingTaxUgx: number;
    freightHandlingUgx: number;
    notes?: string;
  }
): ProcureToPayDossier {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

/**
 * Stage 8: Execute Automated 3-Way Matching Engine
 */
export function executeThreeWayInvoiceMatch(
  dossierId: string,
  verifierName: string,
  verifierRole: string
): ProcureToPayDossier {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

/**
 * Stage 9: Authorize and Settle Payment
 */
export function authorizeAndSettlePayment(
  dossierId: string,
  paymentData: {
    paymentMethod: string;
    bankAccountOrMomoRef: string;
    transactionReference: string;
    authorizerName: string;
    authorizerRole: string;
    settlementNotes?: string;
  }
): ProcureToPayDossier {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

/**
 * Get aggregated P2P KPIs
 */
export function getP2PKPIs(tenantId: string = 'client-001'): P2PKPIs {
  const all = getAllP2PDossiers(tenantId);

  const activeRequisitionsCount = all.filter((d) => d.requisition.status === 'pending_approval').length;
  const openPurchaseOrdersCount = all.filter(
    (d) => d.purchaseOrder && (d.purchaseOrder.status === 'issued_to_supplier' || d.purchaseOrder.status === 'confirmed_by_supplier')
  ).length;
  const pendingGoodsArrivalsCount = all.filter(
    (d) => d.purchaseOrder && !d.goodsReceivedNote && d.purchaseOrder.status === 'confirmed_by_supplier'
  ).length;
  const pendingQcInspectionsCount = all.filter(
    (d) => d.goodsReceivedNote && (!d.qualityInspection || d.qualityInspection.outcome === 'quarantined_pending_investigation')
  ).length;
  const invoicesAwaitingMatchCount = all.filter(
    (d) => d.supplierInvoice && (!d.matchingRecord || d.matchingRecord.matchStatus === 'price_mismatch_flagged')
  ).length;

  const authorizedPendingPaymentUgx = all
    .filter((d) => d.paymentVoucher && d.paymentVoucher.paymentStatus === 'pending_authorization')
    .reduce((sum, d) => sum + (d.paymentVoucher?.netPayableUgx || 0), 0);

  const totalSettledThisQuarterUgx = all
    .filter((d) => d.paymentVoucher && d.paymentVoucher.paymentStatus === 'settled_and_reconciled')
    .reduce((sum, d) => sum + (d.paymentVoucher?.netPayableUgx || 0), 0);

  const matchedTotal = all.filter((d) => d.matchingRecord).length;
  const exactMatched = all.filter((d) => d.matchingRecord && (d.matchingRecord.matchStatus === 'exact_match' || d.matchingRecord.matchStatus === 'matched_within_tolerance')).length;
  const threeWayMatchPassRatePercent = matchedTotal > 0 ? Math.round((exactMatched / matchedTotal) * 100) : 100;

  return {
    activeRequisitionsCount,
    openPurchaseOrdersCount,
    pendingGoodsArrivalsCount,
    pendingQcInspectionsCount,
    invoicesAwaitingMatchCount,
    authorizedPendingPaymentUgx,
    totalSettledThisQuarterUgx,
    threeWayMatchPassRatePercent,
  };
}

/**
 * Generate CSV export of P2P pipeline
 */
export function exportP2PToCsv(tenantId: string = 'client-001'): string {
  const dossiers = getAllP2PDossiers(tenantId);
  const headers = [
    'Dossier Code',
    'Title',
    'Current Stage',
    'Overall Status',
    'Total Value (UGX)',
    'PR Number',
    'PO Number',
    'Supplier',
    'GRN Number',
    'QC Outcome',
    'Invoice Number',
    '3-Way Match Status',
    'Payment Status',
    'Last Updated',
  ];

  const rows = dossiers.map((d) => [
    `"${d.dossierCode}"`,
    `"${d.title.replace(/"/g, '""')}"`,
    `"${d.currentStage}"`,
    `"${d.overallStatus}"`,
    d.totalValueUgx,
    `"${d.requisition.prNumber}"`,
    `"${d.purchaseOrder?.poNumber || 'N/A'}"`,
    `"${d.purchaseOrder?.supplierName || 'N/A'}"`,
    `"${d.goodsReceivedNote?.grnNumber || 'N/A'}"`,
    `"${d.qualityInspection?.outcome || 'N/A'}"`,
    `"${d.supplierInvoice?.invoiceNumber || 'N/A'}"`,
    `"${d.matchingRecord?.matchStatus || 'N/A'}"`,
    `"${d.paymentVoucher?.paymentStatus || 'N/A'}"`,
    `"${d.lastUpdated}"`,
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

/**
 * Generate comprehensive P2P audit report
 */
export function generateP2PAuditReport(dossierId: string): string {
  const d = getP2PDossierById(dossierId);
  if (!d) return 'Dossier not found';

  const sep = '='.repeat(80);
  const subSep = '-'.repeat(80);

  return [
    sep,
    `ZENITHRX PHARMACY MANAGEMENT SYSTEM — PROCURE-TO-PAY (P2P) AUDIT DOSSIER`,
    `DOSSIER CODE: ${d.dossierCode} | STAGE: ${d.currentStage.toUpperCase()} | STATUS: ${d.overallStatus.toUpperCase()}`,
    `GENERATED AT: ${new Date().toISOString()}`,
    sep,
    ``,
    `1. PURCHASE REQUISITION (§Stage 1)`,
    `   • PR Number: ${d.requisition.prNumber}`,
    `   • Requested By: ${d.requisition.requestedByName} (${d.requisition.requestedByRole})`,
    `   • Priority: ${d.requisition.priority.toUpperCase()} | Reason: ${d.requisition.requisitionReason}`,
    `   • Approved By: ${d.requisition.approvedByName || 'Pending'} (${d.requisition.approvedByRole || 'N/A'}) at ${d.requisition.approvedAt || 'N/A'}`,
    `   • Total Estimated Value: UGX ${d.requisition.estimatedTotalUgx.toLocaleString()}`,
    `   • Requisition Items (${d.requisition.items.length}):`,
    ...d.requisition.items.map(
      (item, i) =>
        `     [${i + 1}] ${item.genericName} (${item.brandName || 'Generic'}) | Qty: ${item.requestedQuantity} ${item.unitOfMeasure} @ UGX ${item.estimatedUnitCostUgx.toLocaleString()} = UGX ${item.lineTotalEstimatedUgx.toLocaleString()}`
    ),
    ``,
    subSep,
    `2. PURCHASE ORDER & SUPPLIER CONFIRMATION (§Stage 2 & 3)`,
    d.purchaseOrder
      ? [
          `   • PO Number: ${d.purchaseOrder.poNumber} | Status: ${d.purchaseOrder.status.toUpperCase()}`,
          `   • Supplier: ${d.purchaseOrder.supplierName} (Licence: ${d.purchaseOrder.supplierLicenseNo || 'N/A'})`,
          `   • Payment Terms: ${d.purchaseOrder.paymentTerms} | Delivery: ${d.purchaseOrder.deliveryLocation}`,
          `   • Total Order Amount: UGX ${d.purchaseOrder.totalOrderAmountUgx.toLocaleString()}`,
          `   • Supplier Ack Ref: ${d.purchaseOrder.supplierAckReference || 'Awaiting'} (Dispatch: ${d.purchaseOrder.supplierConfirmedDispatchDate || 'Pending'})`,
          `   • Supplier Notes: ${d.purchaseOrder.supplierBackorderNotes || 'None'}`,
        ].join('\n')
      : `   • Purchase Order Not Yet Generated.`,
    ``,
    subSep,
    `3. GOODS RECEIVED NOTE & BATCH REGISTRATION (§Stage 4 & 5)`,
    d.goodsReceivedNote
      ? [
          `   • GRN Number: ${d.goodsReceivedNote.grnNumber} | Delivery Note: ${d.goodsReceivedNote.deliveryNoteNumber}`,
          `   • Carrier: ${d.goodsReceivedNote.waybillCarrierName || 'Direct'} (${d.goodsReceivedNote.vehicleRegistration || 'Standard'})`,
          `   • Received By: ${d.goodsReceivedNote.receivedByName} (${d.goodsReceivedNote.receivedByRole}) at ${d.goodsReceivedNote.receiptDate}`,
          `   • Packaging Condition: ${d.goodsReceivedNote.externalPackagingCondition}`,
          `   • Registered Batches (${d.goodsReceivedNote.items.length}):`,
          ...d.goodsReceivedNote.items.map(
            (b, i) =>
              `     [${i + 1}] Batch #${b.batchNumber} | ${b.genericName} | Del Qty: ${b.deliveredQuantity} | Mfg: ${b.manufacturingDate} | Exp: ${b.expiryDate} | Location: ${b.assignedStorageLocation} | Cold Chain: ${b.isColdChain ? 'YES (2C-8C)' : 'NO'}`
          ),
        ].join('\n')
      : `   • Goods Not Yet Received at Dock.`,
    ``,
    subSep,
    `4. QUALITY / QUANTITY VERIFICATION & COLD CHAIN INSPECTION (§Stage 6)`,
    d.qualityInspection
      ? [
          `   • QC Reference: ${d.qualityInspection.qcNumber} | Outcome: ${d.qualityInspection.outcome.toUpperCase()}`,
          `   • Inspector Pharmacist: ${d.qualityInspection.inspectorPharmacistName} (PSU Licence: ${d.qualityInspection.inspectorPsuLicenseNo || 'PSU Active'})`,
          `   • Inspection Checks: Physical Count: ${d.qualityInspection.physicalCountVerified ? 'PASS' : 'FAIL'} | Seals/Labels: ${d.qualityInspection.sealsAndLabelingVerified ? 'PASS' : 'FAIL'} | Cold Chain Log: ${d.qualityInspection.coldChainLogVerified ? 'PASS' : 'N/A'} (Temp: ${d.qualityInspection.temperatureReadoutCelsius !== undefined ? `${d.qualityInspection.temperatureReadoutCelsius}°C` : 'Ambient'}) | CoA: ${d.qualityInspection.certificateOfAnalysisVerified ? 'PASS' : 'FAIL'}`,
          `   • Quantities: Passed: ${d.qualityInspection.passedQuantity} | Quarantined: ${d.qualityInspection.quarantinedQuantity} | Rejected: ${d.qualityInspection.rejectedQuantity}`,
          `   • Pharmacist QC Remarks: ${d.qualityInspection.qcRemarks || 'None'}`,
        ].join('\n')
      : `   • Quality Inspection Pending.`,
    ``,
    subSep,
    `5. SUPPLIER INVOICE & 3-WAY MATCHING ENGINE (§Stage 7 & 8)`,
    d.supplierInvoice && d.matchingRecord
      ? [
          `   • Invoice Number: ${d.supplierInvoice.invoiceNumber} | Invoiced Total: UGX ${d.supplierInvoice.totalInvoicedAmountUgx.toLocaleString()}`,
          `   • 3-Way Match Ref: ${d.matchingRecord.matchReference} | Status: ${d.matchingRecord.matchStatus.toUpperCase()}`,
          `   • Comparison Matrix:`,
          `       - PO Authorized Amount:    UGX ${d.matchingRecord.poAuthorizedAmountUgx.toLocaleString()}`,
          `       - GRN Accepted Value:      UGX ${d.matchingRecord.grnAcceptedValueUgx.toLocaleString()}`,
          `       - Supplier Invoice Total:  UGX ${d.matchingRecord.invoiceBilledAmountUgx.toLocaleString()}`,
          `       - Net Price Variance:      UGX ${d.matchingRecord.priceVarianceUgx.toLocaleString()}`,
          `   • Match Verification Remarks: ${d.matchingRecord.varianceExplanation}`,
          `   • Verified By: ${d.matchingRecord.verifiedByName} (${d.matchingRecord.verifiedByRole})`,
        ].join('\n')
      : `   • Invoice Matching Pending.`,
    ``,
    subSep,
    `6. PAYMENT AUTHORIZATION & SETTLEMENT (§Stage 9)`,
    d.paymentVoucher
      ? [
          `   • Voucher Number: ${d.paymentVoucher.voucherNumber} | Status: ${d.paymentVoucher.paymentStatus.toUpperCase()}`,
          `   • Gross Amount:  UGX ${d.paymentVoucher.grossAmountUgx.toLocaleString()}`,
          `   • WHT (6% Tax): -UGX ${d.paymentVoucher.whtDeductedUgx.toLocaleString()}`,
          `   • Net Payable:   UGX ${d.paymentVoucher.netPayableUgx.toLocaleString()}`,
          `   • Payment Method: ${d.paymentVoucher.paymentMethod} -> ${d.paymentVoucher.bankAccountOrMomoRef}`,
          `   • Authorized By: ${d.paymentVoucher.authorizedByName || 'Pending'} (${d.paymentVoucher.authorizedByRole || 'N/A'})`,
          `   • Transaction Ref: ${d.paymentVoucher.transactionReference || 'Awaiting Settlement'}`,
          `   • Settlement Notes: ${d.paymentVoucher.settlementNotes || 'N/A'}`,
        ].join('\n')
      : `   • Payment Voucher Not Generated.`,
    ``,
    sep,
    `END OF PROCURE-TO-PAY AUDIT DOSSIER — GOOD DISTRIBUTION PRACTICE (GDP) AUDIT APPROVED`,
    sep,
  ].join('\n');
}
