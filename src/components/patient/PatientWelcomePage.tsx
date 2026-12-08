import {BackButton} from '../ui/BackButton';
import React from 'react';
import {ArrowRight, Pill, FileText, Bell, ShieldCheck, HeartPulse, Search, ClipboardCheck, Store} from 'lucide-react';
import {PatientInstallButton} from './PatientInstallButton';
import './patientLanding.css';

interface Props {onBack:()=>void;onBrowse:()=>void;onAccount:(mode:'login'|'register')=>void;serviceError?:string}
export function PatientWelcomePage({onBrowse,onAccount,onBack,serviceError}:Props){
 return <div className="patient-welcome">
  <a className="zr-skip" href="#welcome-main">Skip to main content</a>
  <header className="pw-header pw-wrap">
   <a href="#welcome-main" className="pw-brand" aria-label="ZenithRx Patient home"><span className="pw-mark"><HeartPulse aria-hidden="true"/></span><span>ZenithRx<small>PATIENT CARE</small></span></a>
    <nav aria-label="Welcome navigation"><BackButton onBack={onBack}/><a href="#how-it-works">How it works</a><PatientInstallButton/><button className="zr-button zr-button--secondary" onClick={()=>onAccount('login')}>Sign in</button></nav>
  </header>
  <main id="welcome-main" tabIndex={-1}>
   {serviceError&&<div className="pw-wrap mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-red-900" role="alert"><strong>Medicine service unavailable</strong><p>{serviceError}</p></div>}
   <section className="pw-hero pw-wrap" aria-labelledby="welcome-title">
    <div><p className="pw-eyebrow">YOUR PHARMACY, A LITTLE CLOSER</p><h1 id="welcome-title">Less searching.<br/>More peace of mind.</h1><p className="pw-intro">Find medicines, share your prescription with a pharmacy, and keep track of your pickup request — all in one place.</p>
     <div className="pw-actions"><button className="zr-button zr-button--primary" onClick={onBrowse}>Find a medicine <ArrowRight size={18} aria-hidden="true"/></button><button className="zr-button zr-button--secondary" onClick={()=>onAccount('register')}>Create an account</button></div><p className="pw-note">Explore medicine availability without signing in.</p>
    </div>
    <aside className="pw-journey" aria-label="Your pharmacy journey"><div className="pw-journey-heading"><span className="pw-icon"><Pill aria-hidden="true"/></span><span>A clearer path to your medicines<small>From your first search to pharmacy pickup</small></span></div>
     <ol>{[{icon:Search,title:'Find what you need',text:'Search medicines and published pharmacies.'},{icon:ClipboardCheck,title:'Let your pharmacy review',text:'Share a prescription when one is required.'},{icon:Store,title:'Plan your pickup',text:'Follow updates and pay at the pharmacy.'}].map(({icon:Icon,title,text},i)=><li key={title}><span className="pw-step-icon"><Icon size={20} aria-hidden="true"/></span><div><span className="pw-step-number">0{i+1}</span><h2>{title}</h2><p>{text}</p></div></li>)}</ol>
     <p className="pw-journey-note"><ShieldCheck size={18} aria-hidden="true"/>Your pharmacist makes the clinical decisions.</p>
    </aside>
   </section>
   <section className="pw-benefits" aria-labelledby="benefits-title"><div className="pw-wrap"><p className="pw-eyebrow">BUILT AROUND YOUR NEXT STEP</p><h2 id="benefits-title">A simpler way to connect with your pharmacy.</h2><div className="pw-grid">{[{icon:Pill,title:'Know where to start',text:'Check published medicine availability and listed prices before making a trip. Stock and final pricing are confirmed by the pharmacy.'},{icon:FileText,title:'Keep your prescription together',text:'Sign in to send your own prescription to a selected pharmacy for review and follow its progress.'},{icon:Bell,title:'Stay informed',text:'See your pickup requests and pharmacy updates in your account, without losing track of what happens next.'}].map(({icon:Icon,title,text})=><article key={title}><span className="pw-icon"><Icon aria-hidden="true"/></span><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>
   <section id="how-it-works" className="pw-wrap pw-details" aria-labelledby="how-title"><div><p className="pw-eyebrow">BEFORE YOU GET STARTED</p><h2 id="how-title">You stay informed.<br/>Your pharmacy stays involved.</h2><p>Browsing is open to everyone. An account lets you submit pickup requests, share prescriptions and view your personal records.</p><button className="zr-button zr-button--primary" onClick={()=>onAccount('register')}>Get started <ArrowRight size={18} aria-hidden="true"/></button></div><div className="pw-faq">
    <details><summary>Do I pay online?</summary><p>Current pickup requests are paid at the pharmacy after stock and clinical checks. Submitting a request does not charge you or reserve stock.</p></details>
    <details><summary>Can I request prescription medicines?</summary><p>Yes, where offered by the pharmacy. A prescription and pharmacist review are required. Uploading a document does not authorize dispensing.</p></details>
    <details><summary>Who can see my health information?</summary><p>Your personal records require sign-in. A prescription you submit is shared with the selected pharmacy for review. Never share your password or recovery token.</p></details>
    <details><summary>Is AI assistance medical advice?</summary><p>No. AI suggestions can be wrong and do not replace a licensed healthcare professional. For urgent symptoms, seek urgent medical care.</p></details>
   </div></section>
  </main>
  <footer className="pw-wrap pw-footer"><span>ZenithRx Patient Care</span><p>Helping you take the next step, with your pharmacy.</p><button className="zr-button zr-button--quiet" onClick={()=>onAccount('login')}>Already have an account? Sign in</button></footer>
 </div>;
}
