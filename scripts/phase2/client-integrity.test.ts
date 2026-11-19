import assert from 'node:assert/strict';
import {createDigitalReceiptFromPOS} from '../../src/services/electronicReceiptService';
import {createPaymentIntent,processPaymentWebhookConfirmation,executeSupervisorRefundOrVoid,recordSubscriptionPayment,performSettlementReconciliation} from '../../src/services/paymentOrchestrationService';

// Receipt construction must be a pure projection: browser storage is unavailable
// here, so a reintroduced local persistence requirement fails the test.
const sale:any={id:'recorded-sale',tenantId:'tenant',receiptNo:'REC-recorded',status:'completed',createdAt:'2026-11-11T12:00:00Z',items:[{drugId:'drug',brandName:'Recorded Drug',quantity:2,batchNumber:'ACTUAL-BATCH',batchExpiryDate:'2028-01-01',unitSellingPriceUgx:100,lineTotalUgx:200}],netTotalUgx:200,pharmacistName:'Recorded cashier',customerName:'Customer',paymentMethod:'Cash'};
const receipt=createDigitalReceiptFromPOS(sale);
assert.equal(receipt.id,sale.id);assert.equal(receipt.grandTotalUgx,200);assert.equal(receipt.items[0].batchNumber,'ACTUAL-BATCH');
assert.equal(receipt.fiscalEfrisNumber,'');assert.equal(receipt.qrVerificationUrl,'');assert.equal(receipt.cashierPsuLicense,'');assert.equal(receipt.ndaLicenseNumber,'');
assert.throws(()=>createDigitalReceiptFromPOS({...sale,status:'pending'}),/recorded sale/);
assert.equal(createDigitalReceiptFromPOS({...sale,items:[{...sale.items[0],batchNumber:undefined,batchExpiryDate:undefined}]}).items[0].batchNumber,'');
console.log('PASS receipts use recorded amounts and batches without invented fiscal certification or local persistence');
assert.equal((await createPaymentIntent({} as any)).success,false);
assert.equal((await processPaymentWebhookConfirmation('payment','split','invented-provider-ref','invented-signature')).success,false);
assert.equal((await executeSupervisorRefundOrVoid({paymentId:'payment',actionType:'REFUND',supervisorPin:'1234',supervisorName:'Test',reason:'Test'})).success,false);
await assert.rejects(recordSubscriptionPayment({} as any),/verified provider/);
console.log('PASS simulated payment capture, browser webhooks, PIN refunds and subscription settlement cannot report success');

assert.equal(createDigitalReceiptFromPOS({...sale,status:'refunded'}).paymentStatus,'REFUNDED');
assert.equal(createDigitalReceiptFromPOS({...sale,status:'voided'}).paymentStatus,'VOIDED');
const ledger:any=[{id:'sale',splits:[{providerReference:'provider',amountUgx:100,method:'CARD_VISA_MC',status:'CAPTURED'}]}];
const statement:any={providerTxId:'provider',channel:'CARD_VISA_MC',settledAmountUgx:100,feeUgx:3,netSettledUgx:97};
assert.equal(performSettlementReconciliation(ledger,[statement]).reconciledCount,1);
assert.equal(performSettlementReconciliation(ledger,[statement]).totalSettledUgx,97);
for(const rows of [[{...statement,settledAmountUgx:99}],[{...statement,netSettledUgx:100}],[statement,statement],[{...statement,providerTxId:'orphan'}]])assert.equal(performSettlementReconciliation(ledger,rows).reconciledCount,0);
assert.equal(performSettlementReconciliation([...ledger,...ledger],[statement]).reconciledCount,0);
console.log('PASS refunded receipts and reconciliation reject amount, fee, duplicate and orphan discrepancies');
