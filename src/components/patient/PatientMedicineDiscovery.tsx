import React,{useState} from 'react';
import {ArrowLeft,Building2,Check,ChevronRight,FileCheck2,PackageSearch,Pill,Search,ShieldCheck,ShoppingCart} from 'lucide-react';

export interface PatientCatalogueMedicine {id:string;tenant_id:string;brand_name:string;generic_name:string;unit:string;selling_price:number;prescription_required:boolean;pharmacy_name:string;available_quantity:number}
export interface PatientPharmacy {tenant_id:string;accepting_requests:boolean;service_notice?:string;tenants:{name:string;location?:string;contact_phone?:string}}

interface Props {medicines:PatientCatalogueMedicine[];pharmacies:PatientPharmacy[];query:string;pharmacyId:string;busy:boolean;hasLoaded:boolean;cartIds:Set<string>;onQuery:(value:string)=>void;onPharmacy:(value:string)=>void;onSearch:()=>void;onAdd:(medicine:PatientCatalogueMedicine)=>void}

const money=(value:number)=>`UGX ${Number(value||0).toLocaleString()}`;

export function PatientMedicineDiscovery({medicines,pharmacies,query,pharmacyId,busy,hasLoaded,cartIds,onQuery,onPharmacy,onSearch,onAdd}:Props){
 const [selected,setSelected]=useState<PatientCatalogueMedicine|null>(null);
 const submit=(event:React.FormEvent)=>{event.preventDefault();onSearch();};
 if(selected)return <MedicineDetail medicine={selected} pharmacy={pharmacies.find(item=>item.tenant_id===selected.tenant_id)} inCart={cartIds.has(selected.id)} onBack={()=>setSelected(null)} onAdd={()=>onAdd(selected)}/>;
 return <div className="pp-catalogue">
  <section className="pp-page-intro"><div><p className="pp-eyebrow">Pharmacy catalogue</p><h1>Find medicines near you</h1><p>Search current eligible stock from participating pharmacies. Availability can change until the pharmacy confirms your request.</p></div><span><PackageSearch/></span></section>
  <form className="pp-catalogue-search" role="search" onSubmit={submit}>
   <label className="pp-field pp-field--search"><span>Medicine name or barcode</span><div><Search/><input value={query} onChange={event=>onQuery(event.target.value)} placeholder="e.g. paracetamol or barcode"/></div></label>
   <label className="pp-field"><span>Pharmacy</span><select value={pharmacyId} onChange={event=>onPharmacy(event.target.value)}><option value="">All participating pharmacies</option>{pharmacies.map(item=><option key={item.tenant_id} value={item.tenant_id}>{item.tenants.name}{item.accepting_requests?'':' - unavailable'}</option>)}</select></label>
   <button className="pp-primary-button" disabled={busy} type="submit"><Search/>{busy?'Searching...':'Search medicines'}</button>
  </form>
  <div className="pp-catalogue-meta"><p><ShieldCheck/> Quantities include only eligible, unexpired pharmacy stock.</p>{hasLoaded&&<strong>{medicines.length} result{medicines.length===1?'':'s'}</strong>}</div>
  {!hasLoaded&&!busy&&<div className="pp-page-empty"><Search/><h2>Search participating pharmacy catalogues</h2><p>Enter a medicine name, generic name, or barcode. You may also browse all currently published records.</p><button type="button" onClick={onSearch}>Browse catalogue</button></div>}
  {hasLoaded&&!busy&&!medicines.length&&<div className="pp-page-empty"><PackageSearch/><h2>No matching medicines</h2><p>Try a different name, barcode, or pharmacy. Contact the pharmacy if the medicine is urgent.</p></div>}
  <div className="pp-medicine-grid">{medicines.map(medicine=>{const available=Number(medicine.available_quantity)>0,inCart=cartIds.has(medicine.id);return <article key={medicine.id} className="pp-medicine-card">
   <div className="pp-medicine-card-head"><span><Pill/></span><div>{medicine.prescription_required&&<b><FileCheck2/> Prescription required</b>}<h2>{medicine.brand_name}</h2><p>{medicine.generic_name||'Generic name not provided'}</p></div></div>
   <dl><div><dt>Pharmacy</dt><dd>{medicine.pharmacy_name}</dd></div><div><dt>Price</dt><dd>{money(medicine.selling_price)} / {medicine.unit}</dd></div><div><dt>Availability</dt><dd className={available?'is-available':'is-unavailable'}>{available?`${medicine.available_quantity} ${medicine.unit}${Number(medicine.available_quantity)===1?'':'s'} available`:'Currently unavailable'}</dd></div></dl>
   <div className="pp-card-actions"><button type="button" className="pp-secondary-button" onClick={()=>setSelected(medicine)}>View details <ChevronRight/></button><button type="button" className="pp-primary-button" disabled={!available||inCart} onClick={()=>onAdd(medicine)}>{inCart?<><Check/>Added</>:<><ShoppingCart/>Add to pickup</>}</button></div>
  </article>})}</div>
 </div>;
}

function MedicineDetail({medicine,pharmacy,inCart,onBack,onAdd}:{medicine:PatientCatalogueMedicine;pharmacy?:PatientPharmacy;inCart:boolean;onBack:()=>void;onAdd:()=>void}){
 const available=Number(medicine.available_quantity)>0;
 return <div className="pp-medicine-detail">
  <button type="button" className="pp-text-back" onClick={onBack}><ArrowLeft/>Back to medicine results</button>
  <div className="pp-detail-grid"><section className="pp-detail-main"><div className="pp-detail-icon"><Pill/></div><p className="pp-eyebrow">Verified catalogue record</p><h1>{medicine.brand_name}</h1><p className="pp-detail-generic">{medicine.generic_name||'Generic name not provided'}</p>{medicine.prescription_required&&<div className="pp-safety-note"><FileCheck2/><div><strong>Reviewed prescription required</strong><p>A pharmacist must review your submitted prescription before this medicine can be included in a pickup request.</p></div></div>}<div className="pp-detail-facts"><div><span>Dispensing unit</span><strong>{medicine.unit}</strong></div><div><span>Current listed price</span><strong>{money(medicine.selling_price)} per {medicine.unit}</strong></div><div><span>Eligible quantity</span><strong className={available?'is-available':'is-unavailable'}>{available?medicine.available_quantity:'Unavailable'}</strong></div></div><div className="pp-clinical-boundary"><ShieldCheck/><p>This page reports catalogue and stock information only. It does not provide dosage, diagnosis, suitability, or permission to use this medicine. Ask a licensed pharmacist for clinical advice.</p></div></section>
  <aside className="pp-detail-side"><Building2/><p className="pp-eyebrow">Supplying pharmacy</p><h2>{medicine.pharmacy_name}</h2>{pharmacy?.tenants.location&&<p>{pharmacy.tenants.location}</p>}{pharmacy?.service_notice&&<p>{pharmacy.service_notice}</p>}{pharmacy?.tenants.contact_phone&&<a href={`tel:${pharmacy.tenants.contact_phone}`}>{pharmacy.tenants.contact_phone}</a>}<div className={`pp-stock-panel ${available?'is-available':'is-unavailable'}`}><strong>{available?'Available for request':'Not currently available'}</strong><p>{available?'Stock is checked again when the pharmacy reviews your request.':'Return to results to choose another available record.'}</p></div><button type="button" className="pp-primary-button" disabled={!available||inCart} onClick={onAdd}>{inCart?<><Check/>Already in pickup list</>:<><ShoppingCart/>Add to pickup list</>}</button></aside></div>
 </div>;
}
