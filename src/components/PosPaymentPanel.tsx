import React,{useEffect,useState} from 'react';
import {listPosPayments,preparePosPayment,startPosPayment,reconcilePosPayment,type PosPayment} from '../services/posPaymentService';
export function PosPaymentPanel({quote,onPayment,resetKey}:{resetKey?:string;quote:Record<string,unknown>;onPayment:(p:PosPayment)=>void}){
 const [email,setEmail]=useState(''),[current,setCurrent]=useState<PosPayment|null>(null),[rows,setRows]=useState<PosPayment[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{setCurrent(null);listPosPayments().then(setRows).catch(e=>setError(e.message));},[resetKey]);
 const save=(p:PosPayment)=>{setCurrent(p);onPayment(p);};
 async function run(fn:()=>Promise<void>){if(busy)return;setBusy(true);setError('');try{await fn();setRows(await listPosPayments());}catch(e){setError(e instanceof Error?e.message:'Payment not confirmed');}finally{setBusy(false);}}
 return <section className="border rounded p-3 space-y-2" aria-label="Verified electronic payment">
  <p>Use hosted checkout. Provider confirmation does not reserve stock or complete a sale. Keep the same cart; if fulfillment fails, reconcile or request a supervised refund.</p>
  {error&&<p role="alert" className="text-red-700">{error}</p>}
  <label>Payer email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="border p-2 w-full"/></label>
  <button disabled={busy||!!current||!email} onClick={()=>run(async()=>{const p=await preparePosPayment(quote);save(p);save(await startPosPayment(p.id,email));})}>Prepare payment and open provider checkout</button>
  {current&&<div><p role="status">Payment {current.id}: {current.status} · UGX {current.amount}. {current.status==='verified'?'Payment verified. Complete checkout to commit the sale.':'Sale is not completed.'}</p>{current.checkout_url&&<a href={current.checkout_url} target="_blank" rel="noopener noreferrer">Open secure provider checkout</a>}<button disabled={busy} onClick={()=>run(async()=>save(await reconcilePosPayment(current.id)))}>Check with provider</button>{current.status==='prepared'&&<button disabled={busy||!email} onClick={()=>run(async()=>save(await startPosPayment(current.id,email)))}>Resume the existing request</button>}</div>}
  <details><summary>Recover an existing payment</summary>{rows.map(p=><button className="block border p-2" key={p.id} disabled={busy} onClick={()=>save(p)}>{p.id} · {p.method} · {p.status} · UGX {p.amount}</button>)}</details>
 </section>;
}
