import React, {useState} from 'react';
import {Bell, ChevronRight, ClipboardPlus, FileText, HeartPulse, PackageCheck, Pill, Search, ShieldCheck, Sparkles} from 'lucide-react';
import type {PatientProfile} from '../../services/patientAuthService';

interface Props {
  patient: PatientProfile;
  prescriptions: any[];
  orders: any[];
  notifications: any[];
  onNavigate: (route:string)=>void;
  onSearch: (query:string)=>void;
}

const statusLabel=(value:string)=>value==='Verified'?'Accepted for processing':value==='Delivered'?'Collected':value||'Status pending';

export function PatientHomeDashboard({patient,prescriptions,orders,notifications,onNavigate,onSearch}:Props){
  const [query,setQuery]=useState('');
  const hour=new Date().getHours();
  const greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
  const firstName=patient.fullName.trim().split(/\s+/)[0]||'there';
  const submit=(event:React.FormEvent)=>{event.preventDefault();const value=query.trim();if(value)onSearch(value);};
  const recentRx=prescriptions.slice(0,2),recentOrders=orders.slice(0,2),unread=notifications.filter(item=>!item.read_at).length;
  return <div className="pp-dashboard">
    <section className="pp-hero" aria-labelledby="patient-welcome-heading">
      <div className="pp-hero-copy"><p className="pp-eyebrow">ZenithRx Connected Care</p><h1 id="patient-welcome-heading">{greeting},<br/><strong>{firstName}</strong></h1><p>Your medicines, pharmacy requests and health information in one secure place.</p><form role="search" onSubmit={submit}><Search/><label className="sr-only" htmlFor="dashboard-medicine-search">Search medicines</label><input id="dashboard-medicine-search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search for a medicine or barcode"/><button type="submit">Search</button></form><p className="pp-search-note">Availability comes from eligible pharmacy stock and is not a reservation.</p></div>
      <div className="pp-care-illustration" aria-hidden="true"><span className="pp-care-orbit pp-care-orbit--one"/><span className="pp-care-orbit pp-care-orbit--two"/><div className="pp-care-shield"><ShieldCheck/></div><div className="pp-care-pill"><Pill/></div><div className="pp-care-heart"><HeartPulse/></div></div>
    </section>

    <section className="pp-quick-section" aria-labelledby="quick-actions-heading"><div className="pp-section-title"><div><p className="pp-eyebrow">Your next step</p><h2 id="quick-actions-heading">Quick actions</h2></div></div><div className="pp-action-grid">
      {[{route:'Medicines',title:'Find medicines',description:'Search participating pharmacy catalogues.',icon:Pill},{route:'Prescriptions',title:'Upload prescription',description:'Send a document for pharmacist review.',icon:ClipboardPlus},{route:'Orders',title:'View pickup requests',description:'Follow requests confirmed by your pharmacy.',icon:PackageCheck},{route:'AI assistance',title:'Ask Health Companion',description:'Explore general health and medicine information.',icon:Sparkles}].map(action=>{const Icon=action.icon;return <button type="button" key={action.route} onClick={()=>onNavigate(action.route)}><span><Icon/></span><strong>{action.title}</strong><small>{action.description}</small><ChevronRight aria-hidden="true"/></button>})}
    </div></section>

    <div className="pp-dashboard-grid">
      <div className="pp-dashboard-feed">
        <section className="pp-summary-card"><header><div><FileText/><h2>Recent prescriptions</h2></div><button type="button" onClick={()=>onNavigate('Prescriptions')}>View all <ChevronRight/></button></header>{recentRx.length?recentRx.map(item=><article key={item.id}><span className="pp-record-icon"><FileText/></span><div><strong>Prescription submission</strong><small>Submitted {item.created_at?new Date(item.created_at).toLocaleDateString():'date unavailable'}</small></div><span className={`pp-status pp-status--${item.status||'submitted'}`}>{item.status||'Submitted'}</span></article>):<div className="pp-inline-empty"><FileText/><div><strong>No prescription submissions yet</strong><p>Upload a prescription when a pharmacy needs to review it.</p></div><button type="button" onClick={()=>onNavigate('Prescriptions')}>Upload prescription</button></div>}</section>
        <section className="pp-summary-card"><header><div><PackageCheck/><h2>Recent pickup requests</h2></div><button type="button" onClick={()=>onNavigate('Orders')}>View all <ChevronRight/></button></header>{recentOrders.length?recentOrders.map(item=><article key={item.id}><span className="pp-record-icon"><PackageCheck/></span><div><strong>{item.order_number||'Pickup request'}</strong><small>UGX {Number(item.total_amount_ugx||0).toLocaleString()} estimated total</small></div><span className="pp-status">{statusLabel(item.fulfillment_status)}</span></article>):<div className="pp-inline-empty"><PackageCheck/><div><strong>No pickup requests yet</strong><p>Find medicines and create a request for pharmacy review.</p></div><button type="button" onClick={()=>onNavigate('Medicines')}>Find medicines</button></div>}</section>
      </div>
      <aside className="pp-dashboard-rail">
        <section className="pp-health-card"><header><HeartPulse/><h2>My health summary</h2></header><dl><div><dt>Reported allergies</dt><dd>{patient.allergies.length?`${patient.allergies.length} recorded`:'Not recorded'}</dd></div><div><dt>Reported conditions</dt><dd>{patient.chronicConditions.length?`${patient.chronicConditions.length} recorded`:'Not recorded'}</dd></div><div><dt>Unread notifications</dt><dd>{unread}</dd></div></dl><p>This information is patient-reported and has not been clinically verified.</p><button type="button" onClick={()=>onNavigate('Profile')}>Manage health profile</button></section>
        <section className="pp-companion-card"><Sparkles/><p className="pp-eyebrow">ZenithRx Health Companion</p><h2>Questions about health or medicines?</h2><p>Explore general guidance with clear privacy and clinical safety limits.</p><button type="button" onClick={()=>onNavigate('AI assistance')}>Start a conversation <ChevronRight/></button></section>
        {unread>0&&<button type="button" className="pp-notification-callout" onClick={()=>onNavigate('Notifications')}><Bell/><span><strong>{unread} unread notification{unread===1?'':'s'}</strong><small>Review updates from your pharmacy.</small></span><ChevronRight/></button>}
      </aside>
    </div>
  </div>;
}
