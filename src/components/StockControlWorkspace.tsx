import {Field,Button,Feedback,LoadingState,EmptyState,TableRegion} from './ui/DesignSystem';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {loadStockSnapshot,stockCommand,stockStatus,availableQuantity,type StockSnapshot,type StockLot} from '../services/stockControlService';

export function StockControlWorkspace({onChanged}:{onChanged?:()=>void|Promise<void>}) {
 const [data,setData]=useState<StockSnapshot|null>(null),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false),lock=useRef(false),[search,setSearch]=useState(''),[selected,setSelected]=useState<StockLot|null>(null);
 const [action,setAction]=useState('lot_adjust'),[quantity,setQuantity]=useState(0),[reason,setReason]=useState(''),[location,setLocation]=useState(''),[state,setState]=useState('quarantined');
 const [supplierName,setSupplierName]=useState(''),[supplierRef,setSupplierRef]=useState(''),[locationName,setLocationName]=useState('');
 const [medicine,setMedicine]=useState(''),[supplier,setSupplier]=useState(''),[order,setOrder]=useState(''),[orderItem,setOrderItem]=useState('');
 const [batch,setBatch]=useState(''),[expiry,setExpiry]=useState(''),[reference,setReference]=useState(''),[receiveQty,setReceiveQty]=useState(1);
 const [counts,setCounts]=useState<Array<{lotId:string;expectedRevision:number;quantity:number}>>([]);
 const [receivingLines,setReceivingLines]=useState<Array<{orderItemId:string;quantity:number;batchNumber:string;expiryDate:string;locationId:string}>>([]);
 const refresh=async()=>{const snapshot=await loadStockSnapshot();setData(snapshot);};
 useEffect(()=>{let active=true;loadStockSnapshot().then(d=>{if(active)setData(d);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[]);
 const run=async(work:()=>Promise<unknown>)=>{
  if(lock.current)return;lock.current=true;setBusy(true);setError('');setNotice('');
  try {await work();setNotice('Saved to the database.');setSelected(null);
   try{await refresh();await onChanged?.();}catch(e){setError('The operation was committed, but refresh failed. Reload before making further changes. '+(e as Error).message);}
  }catch(e){setError((e as Error).message);}finally{lock.current=false;setBusy(false);}
 };
 const drugMap=useMemo(()=>new Map(data?.medicines.map(d=>[d.id,d])||[]),[data]);
 const filtered=useMemo(()=>{const q=search.trim().toLowerCase();return data?.lots.filter(l=>{const d=drugMap.get(l.drug_id);return [d?.brand_name,d?.generic_name,d?.barcode,l.batch_number].some(v=>v?.toLowerCase().includes(q));})||[];},[data,search,drugMap]);
 const selectedOrder=data?.orders.find(o=>o.id===order);
 const chosenMedicine=data?.medicines.find(d=>d.id===medicine);
 const field='zr-input';
 const button='zr-button zr-button--primary';
 return <section className="zr-workspace zr-card space-y-5" aria-busy={busy}>
  <h2 className="text-2xl font-bold">Inventory lots and stock control</h2>
  <p>Physical stock includes held batches. Only available, unexpired batches can be allocated; the database enforces FEFO at checkout.</p>
  {error&&<div role="alert" className="p-4 bg-red-50 text-red-900">{error}<button className="ml-4 underline" onClick={()=>void refresh().then(()=>setError('')).catch(e=>setError(e.message))}>Reload records</button></div>}
  {notice&&<p role="status" className="zr-feedback zr-feedback--success">{notice}</p>}
  {!data?<p>Loading recorded inventory…</p>:<>
   <label className="block">Scan barcode or search medicine / batch<input autoFocus type="search" value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')e.preventDefault();}} className={field+' w-full'} /></label>
   <div className="grid md:grid-cols-2 gap-3">
    <div className="p-3 bg-amber-50"><strong>Low available stock</strong>{data.medicines.filter(d=>!d.archived&&availableQuantity(data.lots,d.id)<=d.reorder_level).map(d=><p key={d.id}>{d.brand_name}: {availableQuantity(data.lots,d.id)} available / reorder at {d.reorder_level}</p>)}</div>
    <div className="p-3 bg-amber-50"><strong>Expiry within 90 days, including expired stock</strong>{data.lots.filter(l=>l.quantity>0&&l.days_until_expiry<=90).map(l=><p key={l.id}>{drugMap.get(l.drug_id)?.brand_name} · {l.batch_number} · {l.expiry_date} · {l.quantity} units</p>)}</div>
   </div>
   <TableRegion label="Inventory batches"><table className="w-full text-left"><thead><tr>{['Medicine / barcode','Batch / expiry','Location','Physical / status','Action'].map(h=><th className="p-3" key={h}>{h}</th>)}</tr></thead><tbody>{!filtered.length&&<tr><td colSpan={5}><EmptyState title="No matching batches">Try a medicine name, batch number or barcode.</EmptyState></td></tr>}{filtered.map(l=><tr key={l.id} className="border-t"><td className="p-3">{drugMap.get(l.drug_id)?.brand_name}<small className="block">{drugMap.get(l.drug_id)?.barcode}</small></td><td className="p-3">{l.batch_number}<small className="block">{l.expiry_date}</small></td><td className="p-3">{data.locations.find(x=>x.id===l.location_id)?.name}</td><td className="p-3">{l.quantity} · {stockStatus(l)}</td><td><button disabled={busy} className={button} onClick={()=>{setSelected(l);setQuantity(l.quantity);setReason('');}}>Count / transfer / hold</button></td></tr>)}</tbody></table></TableRegion>
   {selected&&<form className="p-4 border rounded space-y-3" onSubmit={e=>{e.preventDefault();void run(()=>stockCommand(action as 'lot_adjust'|'lot_transfer'|'lot_state',{lotId:selected.id,expectedRevision:selected.revision,quantity,reason,...(action==='lot_transfer'?{locationId:location}:{}),...(action==='lot_state'?{state}:{})}));}}>
    <h3>Batch {selected.batch_number} · count at revision {selected.revision}</h3>
    <Field label="Stock action"><select aria-label="Stock action" className={field} value={action} onChange={e=>setAction(e.target.value)}><option value="lot_adjust">Post reviewed physical count</option><option value="lot_transfer">Transfer quantity</option><option value="lot_state">Change restriction</option></select></Field>
    {action!=='lot_state'&&<Field label="Quantity"><input aria-label="Quantity" className={field} type="number" min={action==='lot_transfer'?1:0} step="1" required value={quantity} onChange={e=>setQuantity(Number(e.target.value))}/></Field>}
    {action==='lot_transfer'&&<Field label="Destination location"><select aria-label="Destination location" required className={field} value={location} onChange={e=>setLocation(e.target.value)}><option value="">Destination location</option>{data.locations.filter(x=>x.active&&x.id!==selected.location_id).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>}
    {action==='lot_state'&&<Field label="Restriction"><select aria-label="Restriction" className={field} value={state} onChange={e=>setState(e.target.value)}>{['quarantined','recalled','restricted','damaged','available'].map(s=><option key={s}>{s}</option>)}</select></Field>}
    <Field label="Reason"><input aria-label="Reason" required minLength={3} className={field+' w-full'} placeholder="Count evidence, transfer purpose or restriction reason" value={reason} onChange={e=>setReason(e.target.value)}/></Field>
    <button disabled={busy} className={button}>Save reviewed operation</button>
    {action==='lot_adjust'&&<button type="button" disabled={busy||!Number.isInteger(quantity)||quantity<0} className={button+' ml-2'} onClick={()=>{setCounts(old=>[...old.filter(c=>c.lotId!==selected.id),{lotId:selected.id,expectedRevision:selected.revision,quantity}]);setSelected(null);}}>Add to unsaved stocktake</button>}
    <button type="button" className="p-3" onClick={()=>setSelected(null)}>Cancel</button>
   </form>}
   {counts.length>0&&<form className="p-4 border space-y-2" onSubmit={e=>{e.preventDefault();void run(async()=>{await stockCommand('lot_reconcile',{counts,reason});setCounts([]);});}}>
    <h3 className="font-bold">Unsaved stocktake · {counts.length} batches</h3><p>All counts will post together. If any batch changed since it was counted, nothing will post. This draft is lost if you leave this screen.</p>
    {counts.map(c=><p key={c.lotId}>{data.lots.find(l=>l.id===c.lotId)?.batch_number}: counted {c.quantity} <button type="button" className="underline p-2" onClick={()=>setCounts(old=>old.filter(x=>x.lotId!==c.lotId))}>Remove</button></p>)}
    <Field label="Stocktake review evidence"><input aria-label="Stocktake review evidence" required minLength={3} className={field} placeholder="Review evidence / reason" value={reason} onChange={e=>setReason(e.target.value)}/></Field><button className={button} disabled={busy}>Post entire reviewed stocktake</button>
   </form>}
   <details className="border rounded p-4"><summary className="cursor-pointer min-h-12 font-semibold">Suppliers and storage locations</summary>
    <form className="flex flex-wrap gap-2 py-3" onSubmit={e=>{e.preventDefault();void run(()=>stockCommand('supplier_create',{name:supplierName,reference:supplierRef}));}}><Field label="Supplier name"><input className={field} placeholder="Supplier name" aria-label="Supplier name" required value={supplierName} onChange={e=>setSupplierName(e.target.value)}/></Field><Field label="Supplier reference"><input className={field} placeholder="Unique supplier reference" aria-label="Supplier reference" required value={supplierRef} onChange={e=>setSupplierRef(e.target.value)}/></Field><button className={button} disabled={busy}>Add supplier</button></form>
    <form className="flex flex-wrap gap-2" onSubmit={e=>{e.preventDefault();void run(()=>stockCommand('location_create',{name:locationName}));}}><Field label="Storage location name"><input className={field} placeholder="Storage location name" aria-label="Storage location name" required value={locationName} onChange={e=>setLocationName(e.target.value)}/></Field><button className={button} disabled={busy}>Add location</button></form>
   </details>
   <details className="border rounded p-4"><summary className="cursor-pointer min-h-12 font-semibold">Purchase order and goods receiving</summary>
    <form className="space-y-3" onSubmit={e=>{e.preventDefault();void run(()=>stockCommand('purchase_order_create',{supplierId:supplier,supplierName:data.suppliers.find(s=>s.id===supplier)?.name,supplierEmail:'',items:[{drugId:medicine,orderQty:receiveQty}]}));}}>
     <Field label="Order medicine"><select aria-label="Order medicine" required className={field} value={medicine} onChange={e=>setMedicine(e.target.value)}><option value="">Medicine</option>{data.medicines.filter(d=>!d.archived).map(d=><option value={d.id} key={d.id}>{d.brand_name} · {d.barcode}</option>)}</select></Field>
     <Field label="Order supplier"><select aria-label="Order supplier" required className={field} value={supplier} onChange={e=>setSupplier(e.target.value)}><option value="">Supplier</option>{data.suppliers.filter(s=>s.active).map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></Field>
     <Field label="Order quantity"><input aria-label="Order quantity" required className={field} type="number" min="1" step="1" value={receiveQty} onChange={e=>setReceiveQty(Number(e.target.value))}/></Field><button disabled={busy} className={button}>Save order draft</button><p>Drafts are recorded; supplier transmission and payment are separate actions.</p>
    </form>
    <form className="space-y-3 border-t pt-4 mt-4" onSubmit={e=>{e.preventDefault();void run(async()=>{await stockCommand('goods_receive',{orderId:order,reference,lines:receivingLines.length?receivingLines:[{orderItemId:orderItem,quantity:receiveQty,batchNumber:batch,expiryDate:expiry,locationId:location}]});setReceivingLines([]);});}}>
     <Field label="Receiving order"><select aria-label="Receiving order" disabled={receivingLines.length>0} required className={field} value={order} onChange={e=>{setOrder(e.target.value);setOrderItem('');}}><option value="">Open purchase order</option>{data.orders.filter(o=>!['cancelled','fulfilled'].includes(o.status)).map(o=><option key={o.id} value={o.id}>{o.po_number}</option>)}</select></Field>
     <Field label="Receiving line"><select aria-label="Receiving line" required className={field} value={orderItem} onChange={e=>setOrderItem(e.target.value)}><option value="">Order line</option>{selectedOrder?.purchase_order_items.map(i=><option key={i.id} value={i.id}>{i.brand_name} · {i.order_qty-i.received_quantity} outstanding</option>)}</select></Field>
     {selectedOrder&&!selectedOrder.stock_supplier_id&&<div className="p-3 bg-amber-50"><p>This existing order needs a reviewed supplier link before receiving.</p><Field label="Existing order supplier"><select aria-label="Existing order supplier" className={field} value={supplier} onChange={e=>setSupplier(e.target.value)}><option value="">Choose recorded supplier</option>{data.suppliers.filter(s=>s.active).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></Field><button type="button" disabled={busy||!supplier} className={button} onClick={()=>void run(()=>stockCommand('po_supplier',{orderId:order,supplierId:supplier}))}>Save reviewed supplier link</button></div>}
     <Field label="Delivery reference"><input aria-label="Delivery reference" required className={field} placeholder="Supplier delivery reference" value={reference} onChange={e=>setReference(e.target.value)}/></Field>
     <Field label="Manufacturer batch number"><input aria-label="Manufacturer batch number" required className={field} placeholder="Scan / enter manufacturer batch" value={batch} onChange={e=>setBatch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')e.preventDefault();}}/></Field>
     <Field label="Batch expiry"><input aria-label="Batch expiry" required className={field} type="date" value={expiry} onChange={e=>setExpiry(e.target.value)}/></Field>
     <Field label="Received quantity"><input aria-label="Received quantity" required className={field} type="number" min="1" step="1" value={receiveQty} onChange={e=>setReceiveQty(Number(e.target.value))}/></Field>
     <Field label="Receiving location"><select aria-label="Receiving location" required className={field} value={location} onChange={e=>setLocation(e.target.value)}><option value="">Receiving location</option>{data.locations.filter(l=>l.active).map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
     <button type="button" disabled={busy} className={button} onClick={()=>{if(!orderItem||!batch.trim()||!expiry||!location||!Number.isInteger(receiveQty)||receiveQty<=0){setError('Choose an order line, batch, expiry, location and positive whole quantity before adding a delivery line.');return;}setReceivingLines(old=>[...old,{orderItemId:orderItem,quantity:receiveQty,batchNumber:batch,expiryDate:expiry,locationId:location}]);}}>Add line to this delivery</button>
     {receivingLines.length>0&&<div><p>Only these {receivingLines.length} queued lines will be posted together:</p>{receivingLines.map((line,i)=><p key={i}>{selectedOrder?.purchase_order_items.find(x=>x.id===line.orderItemId)?.brand_name} · {line.batchNumber} · {line.quantity} units · expires {line.expiryDate}<button type="button" className="p-3 underline" onClick={()=>setReceivingLines(old=>old.filter((_,n)=>n!==i))}>Remove</button></p>)}</div>}
     <button disabled={busy} className={button}>Receive and record stock</button>
    </form>
   </details>
   <details className="border rounded p-4"><summary className="cursor-pointer min-h-12 font-semibold">Review legacy opening stock</summary><p>Only use this single-batch mapping after checking the physical manufacturer batch and expiry. Multi-batch legacy stock requires a reviewed itemized mapping through the stock command.</p>
    <form className="flex flex-wrap gap-2" onSubmit={e=>{e.preventDefault();if(!chosenMedicine)return;void run(()=>stockCommand('lot_adopt',{drugId:medicine,expectedStock:chosenMedicine.stock_qty,reason,lots:[{batchNumber:batch,expiryDate:expiry,locationId:location,quantity:chosenMedicine.stock_qty,state:'quarantined'}]}));}}>
     <Field label="Unmapped medicine"><select aria-label="Unmapped medicine" required className={field} value={medicine} onChange={e=>setMedicine(e.target.value)}><option value="">Unmapped medicine</option>{data.medicines.filter(d=>!data.lots.some(l=>l.drug_id===d.id)).map(d=><option key={d.id} value={d.id}>{d.brand_name} · physical {d.stock_qty}</option>)}</select></Field>
     <Field label="Opening batch number"><input aria-label="Opening batch number" required className={field} placeholder="Reviewed batch number" value={batch} onChange={e=>setBatch(e.target.value)}/></Field><Field label="Opening batch expiry"><input aria-label="Opening batch expiry" required type="date" className={field} value={expiry} onChange={e=>setExpiry(e.target.value)}/></Field>
     <Field label="Opening location"><select aria-label="Opening location" required className={field} value={location} onChange={e=>setLocation(e.target.value)}><option value="">Location</option>{data.locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
     <Field label="Opening count evidence"><input aria-label="Opening count evidence" required minLength={3} className={field} placeholder="Review evidence / reason" value={reason} onChange={e=>setReason(e.target.value)}/></Field><button disabled={busy} className={button}>Record mapping in quarantine</button>
    </form>
   </details>
   <details className="border rounded p-4"><summary className="cursor-pointer min-h-12 font-semibold">Archive zero-stock medicines</summary><p>Archiving removes a medicine from active inventory while preserving its transaction history.</p>{data.medicines.filter(d=>d.stock_qty===0&&!d.archived).map(d=><div key={d.id} className="py-2">{d.brand_name} <button disabled={busy} className={button} onClick={()=>void run(()=>stockCommand('inventory',{id:d.id,archived:true,reason:'Reviewed medicine archival'}))}>Archive</button></div>)}</details>
   <details className="border rounded p-4"><summary className="cursor-pointer min-h-12 font-semibold">Latest 200 auditable movements</summary>{data.movements.map(m=><p key={m.id} className="py-2 border-t">{new Date(m.created_at).toLocaleString()} · {m.kind} · {m.quantity_before} → {m.quantity_after} · {m.reason}<small className="block">Actor {m.actor_id} · lot {m.lot_id}</small></p>)}</details>
  </>}
 </section>;
}
