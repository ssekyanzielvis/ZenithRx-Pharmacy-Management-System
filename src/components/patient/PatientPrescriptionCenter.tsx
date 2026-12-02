import React from 'react';
import {AlertCircle,CheckCircle2,Clock3,FileText,RefreshCw,ShieldCheck,UploadCloud,XCircle} from 'lucide-react';
import type {PatientProfile} from '../../services/patientAuthService';
import type {PatientPharmacy} from './PatientMedicineDiscovery';

export interface PatientPrescriptionRecord{id:string;pharmacy_id:string;status:'submitted'|'reviewed'|'rejected';review_notes?:string|null;created_at?:string;reviewed_at?:string|null}
interface Props{patient:PatientProfile|null;records:PatientPrescriptionRecord[];pharmacies:PatientPharmacy[];pharmacyId:string;file:File|null;busy:boolean;onPharmacy:(id:string)=>void;onFile:(file:File|null)=>void;onSubmit:()=>void;onRefresh:()=>void;onAccount:()=>void}
const statusCopy={submitted:{label:'Under review',detail:'The pharmacy received this document and has not recorded a decision.',icon:Clock3},reviewed:{label:'Reviewed',detail:'The pharmacy recorded its document review. Dispensing still requires pharmacist checks.',icon:CheckCircle2},rejected:{label:'Needs attention',detail:'The pharmacy could not accept this document. Read the recorded note before trying again.',icon:XCircle}};
const when=(value?:string|null)=>value?new Intl.DateTimeFormat('en-UG',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value)):'Not recorded';

export function PatientPrescriptionCenter({patient,records,pharmacies,pharmacyId,file,busy,onPharmacy,onFile,onSubmit,onRefresh,onAccount}:Props){
 const eligible=pharmacies.filter(item=>item.accepting_requests);
 return <div className="pp-prescriptions">
  <section className="pp-page-intro"><div><p className="pp-eyebrow">Protected clinical documents</p><h1>Prescriptions</h1><p>Send a clear prescription to one participating pharmacy, then follow the pharmacy&apos;s recorded review status.</p></div><span><FileText/></span></section>
  {!patient&&<div className="pp-access-banner"><AlertCircle/><div><strong>Sign in to manage prescriptions</strong><p>Your prescription history and document uploads are private.</p></div><button type="button" className="pp-primary-button" onClick={onAccount}>Sign in</button></div>}
  <div className="pp-prescription-grid">
   <section className="pp-upload-card" aria-labelledby="upload-prescription-heading"><header><UploadCloud/><div><h2 id="upload-prescription-heading">Upload a prescription</h2><p>JPEG, PNG or PDF · maximum 10 MB</p></div></header>
    <label className="pp-field"><span>Receiving pharmacy</span><select disabled={!patient||busy} value={pharmacyId} onChange={event=>onPharmacy(event.target.value)}><option value="">Choose a participating pharmacy</option>{eligible.map(item=><option key={item.tenant_id} value={item.tenant_id}>{item.tenants.name}</option>)}</select></label>
    <label className={`pp-file-drop ${file?'has-file':''}`}><UploadCloud/><strong>{file?'Document selected':'Choose a prescription document'}</strong><span>{file?`${file.name} · ${(file.size/1024/1024).toFixed(2)} MB`:'Select a clear image or PDF from this device.'}</span><input disabled={!patient||busy} type="file" accept="image/jpeg,image/png,application/pdf" onChange={event=>onFile(event.target.files?.[0]||null)}/></label>
    {file&&<button type="button" className="pp-clear-file" disabled={busy} onClick={()=>onFile(null)}>Remove selected document</button>}
    <div className="pp-privacy-note"><ShieldCheck/><p>The document is stored as a protected clinical file and shared only with the selected pharmacy. Upload does not approve or dispense medicine.</p></div>
    <button type="button" className="pp-primary-button pp-upload-submit" disabled={busy||!patient||!pharmacyId||!file} onClick={onSubmit}>{busy?'Submitting securely...':'Submit for pharmacy review'}</button>
   </section>
   <section className="pp-history-card" aria-labelledby="prescription-history-heading"><header><div><FileText/><div><h2 id="prescription-history-heading">Prescription history</h2><p>Up to 200 recent submissions</p></div></div><button type="button" className="pp-secondary-button" disabled={busy||!patient} onClick={onRefresh}><RefreshCw/>Refresh</button></header>
    {!patient?<div className="pp-section-empty"><ShieldCheck/><h3>Private history</h3><p>Sign in to view your submitted documents.</p></div>:!records.length?<div className="pp-section-empty"><FileText/><h3>No prescriptions submitted</h3><p>Your durable pharmacy submissions will appear here.</p></div>:<div className="pp-history-list">{records.map(record=>{const config=statusCopy[record.status]||statusCopy.submitted,Icon=config.icon;return <article key={record.id}><div className={`pp-record-icon is-${record.status}`}><Icon/></div><div><div className="pp-record-title"><strong>Prescription {record.id.slice(0,8).toUpperCase()}</strong><span className={`pp-status is-${record.status}`}>{config.label}</span></div><p>{record.review_notes||config.detail}</p><dl><div><dt>Submitted</dt><dd>{when(record.created_at)}</dd></div>{record.reviewed_at&&<div><dt>Reviewed</dt><dd>{when(record.reviewed_at)}</dd></div>}</dl></div></article>})}</div>}
   </section>
  </div>
 </div>;
}
