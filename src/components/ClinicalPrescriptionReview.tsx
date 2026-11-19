import {TableRegion} from './ui/DesignSystem';
import React,{useEffect,useState} from 'react';
import type {CustomerProfile,Prescription} from '../types';
import {getAllCustomers} from '../repositories/customerRepository';
import {requireTenant} from '../services/durableOperations';
import {prescriptionLifecycleService as lifecycle} from '../services/prescriptionLifecycleService';
import {getCurrentClinicalAuthorization} from '../services/pharmacistVerificationService';
import {loadStockSnapshot,availableQuantity,type StockSnapshot} from '../services/stockControlService';

/** All review decisions are human attestations committed by the database command. */
export function ClinicalPrescriptionReview({prescription:rx,onCommitted}:{key?:string;prescription:Prescription;onCommitted:()=>void}) {
 const [profiles,setProfiles]=useState<CustomerProfile[]>([]),[stock,setStock]=useState<StockSnapshot|null>(null);
 const [credential,setCredential]=useState('Loading reviewed credential…'),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false),[patientId,setPatientId]=useState(rx.customerId||''),[reason,setReason]=useState(''),[evidence,setEvidence]=useState('');
 const [review,setReview]=useState({patientIdentityChecked:false,allergiesReviewed:false,medicationReconciled:false,regimenReviewed:false,notes:''});
 const profile=profiles.find(p=>p.id===rx.customerId);
 async function load(){
  const tenant=await requireTenant();
  const [patients,lots,authorization]=await Promise.all([getAllCustomers(tenant),loadStockSnapshot(),getCurrentClinicalAuthorization()]);
  if(await requireTenant()!==tenant)throw new Error('Account changed. Reload the workbench.');
  setProfiles(patients);setStock(lots);
  setCredential(authorization?`${authorization.license_reference} · ${authorization.status} · expires ${authorization.expires_on}`:'No reviewed credential. Contact your credential verification administrator.');
 }
 useEffect(()=>{load().catch(e=>setError(e.message));},[rx.id,rx.revision]);
 useEffect(()=>{setReview({patientIdentityChecked:false,allergiesReviewed:false,medicationReconciled:false,regimenReviewed:false,notes:''});},[rx.revision,profile?.revision]);
 async function action(fn:()=>Promise<unknown>){
  if(busy)return;setBusy(true);setError('');setNotice('');
  try{await fn();onCommitted();setNotice('Confirmed by the database. Clinical history updated.');await load();}
  catch(e){setError(e instanceof Error?e.message:'Operation could not be confirmed. Reload before retrying.');}
  finally{setBusy(false);}
 }
 const input='zr-input';
 return <section aria-label="Clinical prescription review" className="zr-workspace zr-card space-y-4">
  <p role="note" className="p-3 border border-amber-500 rounded">AI, OCR and legacy interaction rules are unvalidated suggestions. A licensed pharmacist must review the original prescription, patient identity, allergies, medicines and regimen. No automated result authorizes dispensing.</p>
  <p>Current credential: {credential}</p>
  <p>Verification: {rx.verifiedBy?`Recorded by ${rx.verifiedBy} at ${rx.verifiedAt}`:'Not verified'} · Prescription revision {rx.revision}</p>
  {error&&<p role="alert" className="text-red-700 bg-red-50 p-3">{error}</p>}
  {notice&&<p role="status">{notice}</p>}
  <button disabled={busy} onClick={()=>{setBusy(true);setError('');void load().then(()=>setNotice('Latest records loaded.')).catch(e=>setError(e.message)).finally(()=>setBusy(false));}}>Reload confirmed records</button>
  <fieldset disabled={busy} className="space-y-3">
   <legend className="font-bold">Patient identity and clinical profile</legend>
   <label>Explicit patient link<select className={input} value={patientId} onChange={e=>setPatientId(e.target.value)}><option value="">Select an existing reviewed profile</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.name} · {p.phone} · {p.id}</option>)}</select></label>
   <label>Clinical rationale / intervention concern<textarea className={input} value={reason} onChange={e=>setReason(e.target.value)} /></label>
   <button disabled={!patientId||reason.trim().length<3} onClick={()=>action(()=>lifecycle.clinicalAction('prescription_link_patient',rx.id,{customerId:patientId,reason,evidenceReference:evidence}))}>Confirm patient link (invalidates prior review)</button>
   {profile?<div className="border p-3 space-y-1"><p>{profile.name} · {profile.phone} · profile revision {profile.revision}</p><p>Allergies: {profile.allergies.join(', ')||'Not recorded — confirm with patient'}</p><p>Conditions: {profile.chronicConditions.join(', ')||'Not recorded'}</p><p>Recorded medicines: {profile.chronicMedications?.map(m=>`${m.drugName}: ${m.dosage}`).join('; ')||'Not recorded'}</p></div>:<p role="alert">Link an exact patient profile before clinical verification. Create or update it in Patient Profiles if needed.</p>}
   <TableRegion label="Prescription medicines and stock"><table className="w-full text-left"><caption>Prescribed medicines and current batch availability (rechecked at commit)</caption><thead><tr><th>Medicine / regimen</th><th>Prescribed</th><th>Dispensed</th><th>Remaining</th><th>Eligible stock</th></tr></thead><tbody>{rx.medications.map(m=><tr key={m.id}><td>{m.drugName}<br/>{m.dosage} · {m.frequency} · {m.duration}</td><td>{m.quantity}</td><td>{m.dispensedQty}</td><td>{m.quantity-m.dispensedQty}</td><td>{stock?availableQuantity(stock.lots,m.drugId):'Unavailable'}</td></tr>)}</tbody></table></TableRegion>
   {stock&&rx.medications.map(m=><details key={m.id}><summary>{m.drugName}: batches and expiry</summary><ul>{stock.lots.filter(l=>l.drug_id===m.drugId).map(l=><li key={l.id}>{l.batch_number} · expires {l.expiry_date} · {l.effective_state} · {l.quantity} units</li>)}</ul></details>)}
   <button disabled={reason.trim().length<3} onClick={()=>action(()=>lifecycle.clinicalAction('clinical_intervention',rx.id,{concern:reason,blocking:true}))}>Record blocking intervention</button>
   <label>Evidence reference for supervised resolution<input className={input} value={evidence} onChange={e=>setEvidence(e.target.value)} /></label>
   {(rx.clinicalInterventions||[]).map(i=><div key={i.id} className="border p-3"><p>{i.resolved_at?'Resolved':'OPEN HOLD'}: {i.concern}</p>{i.resolved_at?<p>{i.resolution} · {i.evidence_reference}</p>:<button disabled={reason.trim().length<10||evidence.trim().length<3} onClick={()=>action(()=>lifecycle.clinicalAction('clinical_override',rx.id,{interventionId:i.id,reason,evidenceReference:evidence}))}>Record supervisor resolution — new review still required</button>}</div>)}
   {([['patientIdentityChecked','I confirmed patient identity and the original prescription/prescriber.'],['allergiesReviewed','I reviewed allergies and relevant clinical conditions.'],['medicationReconciled','I reconciled current medicines, interactions and duplication.'],['regimenReviewed','I reviewed the medicine, strength, dose, route, frequency and duration.']] as const).map(([key,label])=><label key={key} className="block"><input type="checkbox" checked={review[key]} onChange={e=>setReview({...review,[key]:e.target.checked})}/> {label}</label>)}
   <label>Pharmacist clinical assessment and rationale<textarea className={input} value={review.notes} onChange={e=>setReview({...review,notes:e.target.value})}/></label>
   <button disabled={!profile||!review.patientIdentityChecked||!review.allergiesReviewed||!review.medicationReconciled||!review.regimenReviewed||review.notes.trim().length<10} onClick={()=>action(()=>lifecycle.verifyPrescription(rx.id,profile!.revision!,review))}>Confirm my clinical review</button>
  </fieldset>
  <details><summary>Confirmed clinical audit trail ({rx.clinicalEvents?.length||0})</summary><ol>{rx.clinicalEvents?.map(e=><li key={e.id} className="border-b p-2">{e.created_at} · {e.kind} · {e.source==='ai_suggestion'?'UNVERIFIED AI SUGGESTION':'Human action'} · actor {e.actor_id}<pre className="whitespace-pre-wrap text-xs">{JSON.stringify(e.details,null,2)}</pre></li>)}</ol></details>
 </section>;
}
