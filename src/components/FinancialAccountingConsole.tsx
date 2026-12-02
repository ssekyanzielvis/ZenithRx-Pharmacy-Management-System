import React, {useEffect,useState} from 'react';
import {loadFinancialSnapshot,summarizeFinancialEntries,openCashDrawer,closeCashDrawer,recordCashMovement} from '../services/financialAccountingService';
import {prepareProviderRefund,startProviderRefund,reconcileProviderRefund} from '../services/posPaymentService';
import {commitIntent} from '../services/durableOperations';
import {formatUGX} from '../services/formatters';
interface FinancialAccountingConsoleProps {tenantId?:string;pharmacyName?:string;currentUserName?:string;currentUserRole?:string}
export const FinancialAccountingConsole:React.FC<FinancialAccountingConsoleProps>=({pharmacyName})=>{
 const [data,setData]=useState<Awaited<ReturnType<typeof loadFinancialSnapshot>>|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [till,setTill]=useState('Main till'),[amount,setAmount]=useState('0'),[reason,setReason]=useState(''),[session,setSession]=useState('');
 const refresh=async()=>setData(await loadFinancialSnapshot());
 useEffect(()=>{refresh().catch(e=>setError(e.message));},[]);
 async function run(action:()=>Promise<unknown>){if(busy)return;setBusy(true);setError('');setNotice('');try{await action();setNotice('Operation confirmed.');try{await refresh();}catch(e){setError('Operation confirmed, but records could not refresh. Reload before continuing.');}}catch(e){setError(e instanceof Error?e.message:'Operation not confirmed.');}finally{setBusy(false);}}
 const summary=data?summarizeFinancialEntries(data.entries):null;
 return <section className="p-6 space-y-5" aria-label="Financial accounting">
 <h1 className="text-xl font-bold">{pharmacyName} Financial accounting</h1>
 <p>Recorded ledger activity since the financial ledger migration. Historical sales require reviewed migration. These figures are not bank settlement or a complete tax statement.</p>
 {error&&<p role="alert" className="text-red-700">{error}</p>}{notice&&<p role="status">{notice}</p>}
 <button disabled={busy} onClick={()=>run(refresh)}>Refresh records</button>
 {summary&&<dl className="grid grid-cols-2 gap-2"><dt>Net recorded sales</dt><dd>{formatUGX(summary.netSales)}</dd><dt>Refunds and voids</dt><dd>{formatUGX(summary.reversals)}</dd><dt>Recorded cost of sales</dt><dd>{formatUGX(summary.costOfSales)}</dd><dt>Recorded cash expenses</dt><dd>{formatUGX(summary.recordedExpenses)}</dd></dl>}
 <fieldset disabled={busy} className="border p-4 space-y-3"><legend>Cash drawer</legend>
 <label>Till name<input className="border p-2" value={till} onChange={e=>setTill(e.target.value)}/></label>
 <label>Counted cash / movement amount (UGX)<input className="border p-2" type="number" min="0" step="1" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
 <label>Reason<input className="border p-2" value={reason} onChange={e=>setReason(e.target.value)}/></label>
 <button onClick={()=>run(()=>openCashDrawer(till,Number(amount)))}>Open my drawer with counted float</button>
 <label>Open drawer<select value={session} onChange={e=>setSession(e.target.value)}><option value="">Select your drawer</option>{data?.sessions.filter(s=>!s.closed_at).map(s=><option key={s.id} value={s.id}>{s.till} ? {s.actor_id}</option>)}</select></label>
 <button disabled={!session} onClick={()=>run(()=>closeCashDrawer(session,Number(amount),reason))}>Close my drawer with counted cash</button>
 {['cash_in','cash_out','expense'].map(kind=><button disabled={!session} key={kind} onClick={()=>run(()=>recordCashMovement(session,kind,Number(amount),reason))}>Record {kind.replace('_',' ')}</button>)}
 <p>Only the drawer operator can change it. Cash outflows require supervisor authorization. Cash counts and variances are retained.</p></fieldset>
 <table className="w-full"><caption>Cash reconciliation</caption><thead><tr><th>Till</th><th>Status</th><th>Expected</th><th>Counted</th><th>Variance</th></tr></thead><tbody>{data?.sessions.map(s=><tr key={s.id}><td>{s.till}</td><td>{s.closed_at?'Closed':'Open'}</td><td>{s.expected_cash??'Pending count'}</td><td>{s.counted_cash??'Pending count'}</td><td>{s.variance??'Not reconciled'}</td></tr>)}</tbody></table>
 <h2 className="font-bold">Unfulfilled electronic payments</h2>
 <p>Verified payments without a sale remain unfulfilled. A supervisor can request a full provider refund using the reason above. Ambiguous provider requests must be reconciled before any new request.</p>
 {data?.payments.filter(p=>!p.sale_id).map(p=><div className="border p-2" key={p.id}>{p.id} ? {p.status} ? {formatUGX(Number(p.amount))}<button disabled={busy||p.status!=='verified'||reason.trim().length<3||data.refunds.some(r=>r.intent_id===p.id)} onClick={()=>run(()=>prepareProviderRefund({paymentId:p.id,reason}))}>Request full refund</button></div>)}
 <h2 className="font-bold">Provider refunds</h2>
 {data?.refunds.map(r=><div className="border p-2" key={r.id}>{r.id} ? {r.status} ? {formatUGX(Number(r.amount))}
 {r.status==='prepared'&&<button disabled={busy} onClick={()=>run(()=>startProviderRefund(r.id))}>Send existing refund request</button>}
 {['pending','initiating','review_required'].includes(r.status)&&<button disabled={busy} onClick={()=>run(()=>reconcileProviderRefund(r.id))}>Check provider refund</button>}
 {r.status==='verified'&&r.sale_id&&<button disabled={busy} onClick={()=>run(()=>commitIntent('sale_reverse',{id:r.sale_id,refundId:r.id,action:r.action,disposition:r.disposition,reason:r.reason}))}>Commit confirmed refund and stock disposition</button>}</div>)}
 <table className="w-full"><caption>Durable financial entries</caption><thead><tr><th>Date</th><th>Kind</th><th>Channel</th><th>UGX</th><th>Sale</th><th>Reason</th></tr></thead><tbody>{data?.entries.map(e=><tr key={e.id}><td>{new Date(e.created_at).toLocaleString()}</td><td>{e.kind}</td><td>{e.channel}</td><td>{formatUGX(Number(e.amount))}</td><td>{e.sale_id||'Drawer movement'}</td><td>{e.reason}</td></tr>)}</tbody></table>
 </section>;
};
