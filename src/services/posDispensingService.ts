import {prepareProviderRefund} from './posPaymentService';
import type {POSSalesTransaction,POSCartItem,POSDailyZReport,POSPaymentMethod} from '../types/v2Types';
import {supabase} from '../lib/supabase';
import {requireTenant,commitOperation,commitIntent} from './durableOperations';
let transactionsStore:POSSalesTransaction[]=[];
export function getAvailableBatchesForDrug(_id:string):any[] {return [];}
export function mapSale(row:any):POSSalesTransaction {
 return {id:row.id,tenantId:row.tenant_id,receiptNo:row.receipt_no,saleType:row.metadata?.prescriptionId?'prescription_sale':'otc_sale',customerType:'walk_in',customerName:row.customer_name,customerPhone:row.customer_phone,pharmacistName:row.cashier_name,items:(row.pos_transaction_items||[]).flatMap((i:any)=>(i.lot_allocations?.length?i.lot_allocations.map((a:any)=>({...i,quantity:a.quantity,total:Number(i.unit_price)*a.quantity,batch_number:a.batchNumber,batch_expiry:a.expiryDate})): [i])).map((i:any)=>({drugId:i.drug_id,brandName:i.brand_name,genericName:i.brand_name,dosageForm:'',isPrescriptionOnly:i.is_prescription,quantity:i.quantity,availableStock:0,batchNumber:i.batch_number||'',batchExpiryDate:i.batch_expiry||'',shelfLocation:'',unitCostUgx:0,unitSellingPriceUgx:Number(i.unit_price),discountPercent:0,discountAmountUgx:0,taxRatePercent:0,taxAmountUgx:0,lineTotalUgx:Number(i.total)})),grossSubtotalUgx:Number(row.subtotal),lineDiscountsUgx:0,orderDiscountUgx:Number(row.discount_amount),taxableAmountUgx:0,taxVatUgx:Number(row.tax_amount),netTotalUgx:Number(row.total_paid),patientPaidUgx:Number(row.total_paid),insuranceCoveredUgx:Number(row.insurance_covered_amount),paymentMethod:row.payment_method,cashTenderedUgx:Number(row.metadata?.cashTendered||row.total_paid),cashChangeUgx:Math.max(0,Number(row.metadata?.cashTendered||row.total_paid)-Number(row.total_paid)),refundedAmountUgx:row.status==='refunded'?Number(row.total_paid):0,momoReference:row.payment_method==='Mobile Money'?row.metadata?.providerTransactionId:undefined,cardAuthCode:row.payment_method==='Card'?row.metadata?.providerTransactionId:undefined,status:row.status||'legacy_unverified',createdAt:row.created_at} as POSSalesTransaction;
}
export async function getAllPOSTransactions():Promise<POSSalesTransaction[]> {
 const tenant=await requireTenant();const rows:any[]=[];
 for(let offset=0;;offset+=1000){const {data,error}=await supabase!.from('pos_transactions').select('*,pos_transaction_items(*)').eq('tenant_id',tenant).order('created_at',{ascending:false}).order('id').range(offset,offset+999);if(error){transactionsStore=[];throw error;}rows.push(...(data||[]));if(!data||data.length<1000)break;}
 if(await requireTenant()!==tenant){transactionsStore=[];throw new Error('Account changed; reload sales.');}transactionsStore=rows.map(mapSale);return transactionsStore;
}
export async function processPOSSalesTransaction(payload:{operationId:string;items:POSCartItem[];paymentMethod:POSPaymentMethod;[key:string]:unknown}):Promise<POSSalesTransaction> {
 const result=await commitIntent('sale',{items:payload.items.map(i=>({drugId:i.drugId,quantity:i.quantity,unitPrice:i.unitSellingPriceUgx})),prescriptionId:payload.prescriptionId||null,expectedRevision:payload.expectedRevision,customerName:payload.customerName,customerPhone:payload.customerPhone,paymentMethod:payload.paymentMethod,paymentId:payload.paymentId,cashTendered:payload.cashTenderedUgx,discount:payload.items.reduce((n,i)=>n+i.discountAmountUgx,0)+Number(payload.orderDiscountUgx||0)});
 const tx=mapSale(result.transaction);transactionsStore=[tx,...transactionsStore.filter(t=>t.id!==tx.id)];return tx;
}
export async function voidPOSSalesTransaction(id:string,reason:string,_code:string,_name:string):Promise<POSSalesTransaction> {
 if(!window.confirm('Confirm all goods remain at the pharmacy and the full cash payment has been returned.'))throw new Error('Void cancelled.');
 const result=await commitIntent('sale_reverse',{id,reason,action:'void',goodsNotHandedOver:true,cashReturned:true,disposition:'return_to_saleable_stock'});return mapSale(result.transaction);
}
export async function refundPOSSalesTransaction(id:string,amount:number,reason:string,disposition='quarantine'):Promise<POSSalesTransaction> {
 const tx=transactionsStore.find(t=>t.id===id);if(!tx || amount!==tx.netTotalUgx)throw new Error('A full recorded sale is required. Partial returns need an itemized review.');
 if(tx.paymentMethod!=='Cash'){await prepareProviderRefund({id,reason,action:'refund',disposition});throw new Error('Refund request recorded, not yet refunded. Use Financial Accounting to send it and confirm provider settlement before recording returned stock.');}
 if(!window.confirm('Confirm the full cash payment has been returned and the returned goods match this sale.'))throw new Error('Refund cancelled.');
 const result=await commitIntent('sale_reverse',{id,reason,action:'refund',cashReturned:true,disposition});return mapSale(result.transaction);
}

export function generatePOSDailyZReport(
  dateString: string = new Date().toISOString().slice(0, 10),
  cashierName: string = 'Pharm. Elvis Ssekyanzi'
): POSDailyZReport {
  const dayTxs = transactionsStore.filter((tx) => tx.createdAt.startsWith(dateString));

  const completedTxs = dayTxs.filter((tx) => tx.status === 'completed');
  const voidedTxs = dayTxs.filter((tx) => tx.status === 'voided');
  const refundedTxs = dayTxs.filter((tx) => tx.status === 'refunded' || tx.status === 'partially_refunded');

  const totalGrossSalesUgx = completedTxs.reduce((sum, tx) => sum + tx.grossSubtotalUgx, 0);
  const totalDiscountsUgx = completedTxs.reduce((sum, tx) => sum + (tx.lineDiscountsUgx + tx.orderDiscountUgx), 0);
  const totalNetSalesUgx = completedTxs.reduce((sum, tx) => sum + tx.netTotalUgx, 0);
  const totalVatUgx = completedTxs.reduce((sum, tx) => sum + tx.taxVatUgx, 0);

  const cashTotalUgx = completedTxs.filter((tx) => tx.paymentMethod === 'Cash').reduce((sum, tx) => sum + tx.patientPaidUgx, 0);
  const momoTotalUgx = completedTxs.filter((tx) => tx.paymentMethod === 'Mobile Money').reduce((sum, tx) => sum + tx.patientPaidUgx, 0);
  const cardTotalUgx = completedTxs.filter((tx) => tx.paymentMethod === 'Card').reduce((sum, tx) => sum + tx.patientPaidUgx, 0);
  const creditTotalUgx = completedTxs.filter((tx) => tx.paymentMethod === 'Credit').reduce((sum, tx) => sum + tx.netTotalUgx, 0);
  const insuranceTotalUgx = completedTxs.reduce((sum, tx) => sum + tx.insuranceCoveredUgx, 0);

  const totalVoidedAmountUgx = voidedTxs.reduce((sum, tx) => sum + tx.netTotalUgx, 0);
  const totalRefundedAmountUgx = refundedTxs.reduce((sum, tx) => sum + (tx.refundedAmountUgx || 0), 0);

  return {
    date: dateString,
    totalTransactions: completedTxs.length,
    totalGrossSalesUgx,
    totalDiscountsUgx,
    totalNetSalesUgx,
    totalVatUgx,
    cashTotalUgx,
    momoTotalUgx,
    cardTotalUgx,
    creditTotalUgx,
    insuranceTotalUgx,
    totalVoidedTransactions: voidedTxs.length,
    totalVoidedAmountUgx,
    totalRefundedAmountUgx,
    cashierName,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Format Thermal Receipt text
 */
export function formatThermalReceipt(tx: POSSalesTransaction, pharmacyName: string = 'ZenithRx Pharmacy'): string {
  if(!['completed','refunded','voided'].includes(tx.status))throw new Error('Historical transaction requires reconciliation before issuing a receipt.');
  const line = '-'.repeat(42);
  const dblLine = '='.repeat(42);

  return [
    dblLine,
    `       ${pharmacyName.toUpperCase()}`,
    `   Official Payment & Dispensing Slip`,
    dblLine,
    `Receipt No: ${tx.receiptNo}`,
    `Transaction status: ${tx.status.toUpperCase()}`,
    `Date/Time:  ${new Date(tx.createdAt).toLocaleString()}`,
    `Sale Type:  ${tx.saleType.toUpperCase()}`,
    `Customer:   ${tx.customerName}`,
    tx.customerPhone ? `Phone:      ${tx.customerPhone}` : '',
    tx.prescriptionRefNo ? `Prescription Ref: ${tx.prescriptionRefNo}` : '',
    tx.prescriberName ? `Prescriber:       ${tx.prescriberName}` : '',
    `Dispenser:  ${tx.pharmacistName}`,
    line,
    `ITEMS DISPENSED:`,
    ...tx.items.map(
      (item, i) =>
        `[${i + 1}] ${item.brandName} (${item.dosageForm})\n    Batch: ${item.batchNumber} | Exp: ${item.batchExpiryDate}\n    Qty: ${item.quantity} x UGX ${item.unitSellingPriceUgx.toLocaleString()} = UGX ${item.lineTotalUgx.toLocaleString()}${item.dosageInstructions ? `\n    Sig: ${item.dosageInstructions}` : ''}`
    ),
    line,
    `Gross Subtotal:     UGX ${tx.grossSubtotalUgx.toLocaleString()}`,
    tx.lineDiscountsUgx + tx.orderDiscountUgx > 0
      ? `Discounts Granted: -UGX ${(tx.lineDiscountsUgx + tx.orderDiscountUgx).toLocaleString()}`
      : '',
    `Tax VAT:            UGX ${tx.taxVatUgx.toLocaleString()}`,
    dblLine,
    `NET TOTAL PAYABLE:  UGX ${tx.netTotalUgx.toLocaleString()}`,
    `PAYMENT METHOD:     ${tx.paymentMethod.toUpperCase()}`,
    tx.paymentMethod === 'Cash' && tx.cashTenderedUgx
      ? `Cash Tendered:      UGX ${tx.cashTenderedUgx.toLocaleString()}\nChange Returned:    UGX ${(tx.cashChangeUgx || 0).toLocaleString()}`
      : '',
    tx.momoReference ? `MoMo Tx Ref:        ${tx.momoReference}` : '',
    tx.cardAuthCode ? `Card Auth Code:     ${tx.cardAuthCode}` : '',
    tx.creditDueDate ? `Credit Due Date:    ${tx.creditDueDate}` : '',
    dblLine,
    `   Medicines dispensed cannot be returned`,
    `      once taken unless defective.`,
    `      Thank you for choosing us!`,
    dblLine,
  ]
    .filter(Boolean)
    .join('\n');
}
