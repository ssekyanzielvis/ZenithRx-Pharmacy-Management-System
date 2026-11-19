/**
 * paymentOrchestrationService.ts — ZenithRx Enterprise Payment & Billing Subsystem
 * Clean Architecture: Application Layer & Infrastructure Layer Adapter
 * Legacy split-payment interface; production checkout uses posPaymentService. See technical.md §11.18 (Payments, Billing Integrity & Reconciliation)
 */


export type PaymentMethodType = 
  | 'CASH'
  | 'MTN_MOMO'
  | 'AIRTEL_MONEY'
  | 'CARD_VISA_MC'
  | 'INSURANCE_COPAY'
  | 'LOYALTY_VOUCHER';

export type PaymentState = 
  | 'INITIATED'
  | 'AUTHORIZED'
  | 'CAPTURED'
  | 'SETTLED'
  | 'PARTIALLY_PAID'
  | 'REFUNDED'
  | 'REVERSED'
  | 'VOIDED'
  | 'FAILED';

export interface SplitPaymentAllocation {
  id: string;
  method: PaymentMethodType;
  provider: 'CASH_DRAWER' | 'MTN_UG' | 'AIRTEL_UG' | 'PESAPAL_VISA' | 'JUBILEE_INSURANCE' | 'ZENITH_POINTS';
  amountUgx: number;
  providerReference?: string;
  customerIdentifier?: string; // e.g. Phone number (+256...) or Card Token
  status: PaymentState;
  authorizedAt?: string;
  capturedAt?: string;
}

export interface PaymentIntent {
  id: string;
  idempotencyKey: string;
  tenantId: string;
  tenantName: string;
  posTransactionId?: string;
  receiptNumber?: string;
  prescriptionId?: string;
  claimId?: string;
  patientId?: string;
  patientName?: string;
  grossAmountUgx: number;
  taxAmountUgx: number;
  discountAmountUgx: number;
  netPayableUgx: number;
  totalCapturedUgx: number;
  balanceDueUgx: number;
  splits: SplitPaymentAllocation[];
  state: PaymentState;
  initiatedBy: string; // User ID / Name
  createdAt: string;
  updatedAt: string;
  settlementBatchId?: string;
  notes?: string;
  auditTrail: {
    timestamp: string;
    action: string;
    actor: string;
    details: string;
  }[];
}

export interface SettlementStatementItem {
  providerTxId: string;
  channel: PaymentMethodType;
  settledAmountUgx: number;
  feeUgx: number;
  netSettledUgx: number;
  settledAt: string;
  rawPayloadHash: string;
}

export interface ReconciliationDiscrepancy {
  type: 'UNMATCHED_IN_LEDGER' | 'AMOUNT_MISMATCH' | 'FEE_VARIANCE' | 'STATUS_CONFLICT';
  paymentId?: string;
  providerTxId?: string;
  expectedAmountUgx: number;
  settledAmountUgx: number;
  varianceUgx: number;
  channel: PaymentMethodType;
  detectedAt: string;
  recommendedAction: string;
}

/** Get all payment records for a given tenant or cross-tenant */
export async function getPaymentLedger(tenantId?: string): Promise<PaymentIntent[]> {
  throw new Error('A durable provider settlement ledger is not integrated. No reconciliation result is available.');
}

/**
 * Creates a two-phase Payment Intent with Idempotency verification
 * (§11.18 Payment Architecture)
 */
export async function createPaymentIntent(params: {
  idempotencyKey: string;
  tenantId: string;
  tenantName: string;
  posTransactionId?: string;
  receiptNumber?: string;
  prescriptionId?: string;
  claimId?: string;
  patientId?: string;
  patientName?: string;
  grossAmountUgx: number;
  taxAmountUgx: number;
  discountAmountUgx?: number;
  splits: Omit<SplitPaymentAllocation, 'id' | 'status'>[];
  initiatedBy: string;
  notes?: string;
}): Promise<{ success: boolean; paymentIntent?: PaymentIntent; error?: string }> {
  return {success:false,error:'Split and external payments require a verified provider settlement. Use the atomic cash checkout for cash sales.'};
}

/**
 * Rejects browser-supplied payment confirmations
 * (§11.18 Webhook Verification & Callback Reconciliation)
 */
export async function processPaymentWebhookConfirmation(
  paymentId: string,
  splitId: string,
  providerTxId: string,
  signature: string
): Promise<{ success: boolean; message: string }> {
  return {success:false,message:'Browser callbacks cannot verify or capture payments. Provider reconciliation must run on the server.'};
}

/**
 * Supervisor-authorized Refund or Void
 * (§11.18 Elevated Permissions for Refunds & Voids)
 */
export async function executeSupervisorRefundOrVoid(params: {
  paymentId: string;
  actionType: 'REFUND' | 'VOID';
  supervisorPin: string;
  supervisorName: string;
  reason: string;
  refundAmountUgx?: number;
}): Promise<{ success: boolean; message: string }> {
  return {success:false,message:'Use the recorded POS sale reversal with verified supervisor authorization. No payment was reversed.'};
}

/**
 * Bank & Mobile Money Settlement Reconciliation Engine
 * Automatically compares internal ledger records against external settlement statements
 * and detects discrepancies (§11.18 Financial Controls).
 */
export function performSettlementReconciliation(
  ledger: PaymentIntent[],
  settlementStatements: SettlementStatementItem[]
): {
  reconciledCount: number;
  totalSettledUgx: number;
  totalFeesUgx: number;
  discrepancies: ReconciliationDiscrepancy[];
} {
  const discrepancies:ReconciliationDiscrepancy[]=[];
  let reconciledCount=0,totalSettledUgx=0,totalFeesUgx=0;
  const references=ledger.flatMap(intent=>intent.splits.filter(s=>s.providerReference).map(split=>({intent,split})));
  const ids=new Set([...references.map(r=>r.split.providerReference!),...settlementStatements.map(s=>s.providerTxId)]);
  for(const id of ids){
    const rows=references.filter(r=>r.split.providerReference===id),statements=settlementStatements.filter(s=>s.providerTxId===id);
    const row=rows[0],statement=statements[0];
    let type:ReconciliationDiscrepancy['type']|undefined;
    if(rows.length!==1||statements.length!==1)type=rows.length>1||statements.length>1?'STATUS_CONFLICT':'UNMATCHED_IN_LEDGER';
    else if(!['CAPTURED','SETTLED'].includes(row.split.status)||row.split.method!==statement.channel)type='STATUS_CONFLICT';
    else if(!Number.isFinite(statement.settledAmountUgx)||statement.settledAmountUgx!==row.split.amountUgx)type='AMOUNT_MISMATCH';
    else if(!Number.isFinite(statement.feeUgx)||statement.feeUgx<0||!Number.isFinite(statement.netSettledUgx)||statement.netSettledUgx<0||statement.netSettledUgx+statement.feeUgx!==statement.settledAmountUgx)type='FEE_VARIANCE';
    if(type)discrepancies.push({type,paymentId:row?.intent.id,providerTxId:id,expectedAmountUgx:row?.split.amountUgx||0,settledAmountUgx:statement?.settledAmountUgx||0,varianceUgx:(statement?.settledAmountUgx||0)-(row?.split.amountUgx||0),channel:row?.split.method||statement.channel,detectedAt:new Date().toISOString(),recommendedAction:'Review the original provider statement and ledger evidence. Do not mark this transaction reconciled.'});
    else {reconciledCount++;totalSettledUgx+=statement.netSettledUgx;totalFeesUgx+=statement.feeUgx;}
  }
  return {reconciledCount,totalSettledUgx,totalFeesUgx,discrepancies};
}

export interface SubscriptionPaymentRecordParams {
  tenantId: string;
  tenantName: string;
  userName: string;
  userEmail: string;
  tierId: string;
  tierName: string;
  billingCycle: 'monthly' | 'yearly';
  amountUgx: number;
  method: 'MTN_MOMO' | 'AIRTEL_MONEY' | 'CARD_VISA_MC';
  phoneNumber?: string;
  cardLast4?: string;
  cardBrand?: string;
  providerReference: string;
}

/**
 * Records an official subscription payment into the system payment ledger,
 * marks it as SETTLED, and writes to the tamper-proof audit trail.
 */
export async function recordSubscriptionPayment(
  params: SubscriptionPaymentRecordParams
): Promise<PaymentIntent> {
  throw new Error('Subscription settlement requires verified provider reconciliation; no payment was recorded.');
}
