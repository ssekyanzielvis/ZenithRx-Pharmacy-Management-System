import type {DeliveryOrder} from '../types';
import {validateAuthSession} from './authSession';
export type {DeliveryOrder};

export function orderToDelivery(row:any):DeliveryOrder {
 return {id:row.id,orderNumber:row.order_number,tenantId:row.pharmacy_id,pharmacyName:row.pharmacy_name||'',patientName:row.patient_profiles?.full_name||'',patientPhone:row.patient_profiles?.phone||'',deliveryAddress:row.delivery_address,deliveryDistrict:'',itemsSummary:(row.patient_order_items||[]).map((i:any)=>`${i.quantity}x ${i.drug_name}`).join(', '),totalOrderAmountUgx:Number(row.total_amount_ugx),deliveryFeeUgx:0,paymentMethod:row.payment_method,paymentStatus:row.payment_status==='Paid'?'Paid Online':'Pending',status:row.fulfillment_status==='Delivered'?'Delivered':row.fulfillment_status==='Dispatched'?'Out for Delivery':row.fulfillment_status==='Cancelled'?'Failed / Returned':'Order Placed',isColdChainRequired:false,assignedCourierName:row.rider_name||undefined,assignedCourierPhone:row.rider_phone||undefined,estimatedDeliveryTime:row.estimated_delivery_at||undefined,deliveryOtpCode:'',deliveryOtpConfirmed:false,createdAt:row.created_at};
}
export async function getDeliveryOrders(tenantId?:string):Promise<DeliveryOrder[]> {
 const session=await validateAuthSession();if(!session)throw new Error('Verified account required.');
 if(session.role==='staff' && tenantId && tenantId!==session.tenantId)throw new Error('Tenant access denied.');
 const response=await fetch(session.role==='patient'?'/api/patient/orders/self':'/api/patient/fulfillment',{cache:'no-store'});
 const body=await response.json();if(!response.ok || body.success!==true)throw new Error(body.error||'Orders could not be loaded.');
 return body.data.map(orderToDelivery);
}
export async function placePatientOrder(items:Array<{drug:{id:string};quantity:number;pharmacyId?:string;unitPriceUgx:number}>,deliveryAddress:string,paymentMethod:string):Promise<DeliveryOrder> {
 const session=await validateAuthSession();if(session?.role!=='patient')throw new Error('Sign in with a verified patient account.');
 const uuid=/^[0-9a-f]{8}-[0-9a-f-]{27}$/i;
 const pharmacyId=items[0]?.pharmacyId;
 if(!pharmacyId || !uuid.test(pharmacyId) || items.some(i=>i.pharmacyId!==pharmacyId || !uuid.test(i.drug.id)))throw new Error('Select medicines from one verified pharmacy inventory. Catalogue examples cannot be ordered.');
 const payload={pharmacyId,items:items.map(i=>({drugId:i.drug.id,quantity:i.quantity,unitPriceUgx:i.unitPriceUgx})),deliveryAddress,paymentMethod};
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([session.sub,payload])));
 const storageKey='zenithrx__patient_order_'+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 const operationId=sessionStorage.getItem(storageKey)||crypto.randomUUID();sessionStorage.setItem(storageKey,operationId);
 const response=await fetch('/api/patient/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,operationId})});
 const body=await response.json();
 if(!response.ok || body.committed!==true)throw new Error(body.error||`Order status unknown. Retry this order (${operationId}).`);
 sessionStorage.removeItem(storageKey);return orderToDelivery(body.order);
}
export async function createDeliveryOrder(_order:Omit<DeliveryOrder,'id'|'orderNumber'|'createdAt'|'deliveryOtpCode'|'deliveryOtpConfirmed'>):Promise<DeliveryOrder> {
 throw new Error('Delivery dispatch requires a recorded itemized order and verified courier integration. No dispatch was created.');
}
export function verifyDeliveryOtpAndComplete(_id:string,_otp:string):{success:boolean;message:string} {
 return {success:false,message:'Delivery confirmation requires a server-verified courier event. No delivery was marked complete.'};
}
