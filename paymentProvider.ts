import crypto from 'node:crypto';

export function validWebhookSignature(value:unknown,secret:string|undefined){
 if(typeof value!=='string'||!secret)return false;
 const a=Buffer.from(value),b=Buffer.from(secret);return a.length===b.length&&crypto.timingSafeEqual(a,b);
}
export function paymentEvidence(data:any,expected:{provider_reference:string;amount:number|string;currency:string},transactionId?:string){
 if(!data||!/^\d+$/.test(String(data.id))||(transactionId&&String(data.id)!==transactionId)||data.tx_ref!==expected.provider_reference||data.currency!==expected.currency||!Number.isFinite(Number(data.amount))||Number(data.amount)!==Number(expected.amount))throw new Error('Provider transaction does not match stored reference, currency and amount.');
 if(!['successful','failed','pending'].includes(data.status))throw new Error('Provider status requires reconciliation.');
 return {transactionId:String(data.id),reference:data.tx_ref,amount:Number(data.amount),currency:data.currency,status:data.status};
}
export function refundEvidence(data:any,refund:{provider_refund_id:string;amount:number|string},transactionId:string){
 if(!data||String(data.id)!==refund.provider_refund_id||String(data.tx_id??data.transaction_id)!==transactionId||Number(data.amount_refunded)!==Number(refund.amount))throw new Error('Provider refund does not match the original transaction and amount.');
 // Flutterwave v3 "completed" means initiated, NOT disbursed to the customer.
 const final=['completed-bank-transfer','completed-momo','completed-mpgs','completed-offline','completed-preauth'].includes(data.status);
 return {refundId:String(data.id),transactionId,amount:Number(data.amount_refunded),status:data.status,final};
}
export class FlutterwaveProvider {
 constructor(private readonly secret:string,private readonly transport:typeof fetch=fetch){}
 private async request(path:string,body?:unknown){
  const response=await this.transport('https://api.flutterwave.com/v3/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+this.secret,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)});
  const result=await response.json();if(!response.ok||result.status!=='success'||!result.data)throw new Error('Provider request could not be confirmed. Reconcile the existing request before retrying.');return result.data;
 }
 verify(id:string){if(!/^\d+$/.test(id))throw new Error('Invalid provider transaction ID');return this.request(`transactions/${id}/verify`);}
 verifyReference(reference:string){return this.request('transactions/verify_by_reference?tx_ref='+encodeURIComponent(reference));}
 checkout(payment:any,email:string,redirect:string){return this.request('payments',{tx_ref:payment.provider_reference,amount:Number(payment.amount),currency:payment.currency,redirect_url:redirect,payment_options:payment.method==='Card'?'card':'mobilemoneyuganda',customer:{email},customizations:{title:'Pharmacy checkout'}});}
 refund(transactionId:string,amount:number,reference:string){if(!/^\d+$/.test(transactionId))throw new Error('Invalid provider transaction ID');return this.request(`transactions/${transactionId}/refund`,{amount,comments:'ZenithRx refund '+reference});}
 refundStatus(id:string){if(!/^\d+$/.test(id))throw new Error('Invalid provider refund ID');return this.request('refunds/'+id);}
}
