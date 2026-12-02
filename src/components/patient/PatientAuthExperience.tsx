import React,{useState} from 'react';
import {ArrowLeft,Check,Eye,EyeOff,HeartPulse,KeyRound,Lock,Mail,MapPin,Phone,RefreshCw,ShieldCheck,UserRound} from 'lucide-react';
import './patientAuth.css';

export type PatientAuthMode='login'|'register'|'recovery'|'reset';
interface Props{
 mode:PatientAuthMode;busy:boolean;error:string;notice:string;
 identifier:string;password:string;name:string;phone:string;email:string;address:string;resetToken:string;
 setIdentifier:(value:string)=>void;setPassword:(value:string)=>void;setName:(value:string)=>void;setPhone:(value:string)=>void;setEmail:(value:string)=>void;setAddress:(value:string)=>void;setResetToken:(value:string)=>void;
 setMode:(mode:PatientAuthMode)=>void;onBack:()=>void;onSubmit:(event:React.FormEvent)=>void;
}
const content:Record<PatientAuthMode,{eyebrow:string;title:string;description:string;action:string}>={
 login:{eyebrow:'Welcome back',title:'Sign in to your patient account',description:'Access your prescriptions, pickup requests and pharmacy updates securely.',action:'Sign in securely'},
 register:{eyebrow:'Create your account',title:'Your care journey starts here',description:'Create a private patient account to work with participating pharmacies.',action:'Create patient account'},
 recovery:{eyebrow:'Account recovery',title:'Recover access safely',description:'Enter the phone number or email registered to your account. We will return the same response whether or not an account exists.',action:'Request recovery'},
 reset:{eyebrow:'Secure password reset',title:'Set a new password',description:'Use the single-use recovery token issued through the verified recovery process.',action:'Reset password'},
};

export function PatientAuthExperience(props:Props){
 const [showPassword,setShowPassword]=useState(false);const copy=content[props.mode];
 const field=(id:string,label:string,icon:React.ReactNode,input:React.ReactNode,help?:string)=><div className="pa-field"><label htmlFor={id}>{label}</label><div className="pa-input-wrap">{icon}{input}</div>{help&&<p className="pa-help">{help}</p>}</div>;
 return <main className="patient-auth-shell">
  <a className="zr-skip" href="#patient-auth-form">Skip to authentication form</a>
  <section className="pa-brand" aria-labelledby="patient-auth-brand-title">
   <div className="pa-brand-top"><button type="button" className="pa-back" onClick={props.onBack}><ArrowLeft aria-hidden="true"/>Back to patient home</button><div className="pa-logo"><span><HeartPulse aria-hidden="true"/></span><div><strong>ZenithRx</strong><small>PATIENT CARE</small></div></div></div>
   <div className="pa-brand-copy"><p className="pa-kicker">PRIVATE · CONNECTED · PHARMACY-LED</p><h1 id="patient-auth-brand-title">Your health,<br/>within reach.</h1><p>Find medicines, share prescriptions securely and follow your pharmacy requests from one trusted place.</p></div>
   <ul className="pa-benefits" aria-label="Patient account benefits">
    <li><Check aria-hidden="true"/><span><strong>Find medicines easily</strong><small>Search published pharmacy availability and prices.</small></span></li>
    <li><Check aria-hidden="true"/><span><strong>Manage prescriptions securely</strong><small>Send documents to a selected pharmacy for review.</small></span></li>
    <li><Check aria-hidden="true"/><span><strong>Track every next step</strong><small>Follow pickup requests and pharmacy updates.</small></span></li>
   </ul>
   <p className="pa-privacy"><ShieldCheck aria-hidden="true"/> Your private records require verified account access.</p>
  </section>
  <section className="pa-form-panel" id="patient-auth-form" aria-labelledby="patient-auth-title">
   <div className="pa-form-card">
    <div className="pa-mobile-logo"><HeartPulse aria-hidden="true"/><strong>ZenithRx Patient</strong></div>
    <header><p className="pa-eyebrow">{copy.eyebrow}</p><h2 id="patient-auth-title">{copy.title}</h2><p>{copy.description}</p></header>
    {props.error&&<div className="pa-alert pa-alert--error" role="alert"><strong>Action not completed</strong><span>{props.error}</span></div>}
    {props.notice&&<div className="pa-alert pa-alert--notice" role="status"><strong>Request received</strong><span>{props.notice}</span></div>}
    <form onSubmit={props.onSubmit} noValidate>
     <fieldset disabled={props.busy}>
      {props.mode==='register'&&<>
       {field('patient-name','Full name',<UserRound aria-hidden="true"/>,<input id="patient-name" required autoComplete="name" value={props.name} onChange={e=>props.setName(e.target.value)} placeholder="Your full legal name"/>)}
       <div className="pa-field-grid">
        {field('patient-phone','Phone number',<Phone aria-hidden="true"/>,<input id="patient-phone" required type="tel" autoComplete="tel" value={props.phone} onChange={e=>props.setPhone(e.target.value)} placeholder="e.g. 0772 123 456"/>)}
        {field('patient-email','Email (optional)',<Mail aria-hidden="true"/>,<input id="patient-email" type="email" autoComplete="email" value={props.email} onChange={e=>props.setEmail(e.target.value)} placeholder="you@example.com"/>)}
       </div>
       {field('patient-address','Address (optional)',<MapPin aria-hidden="true"/>,<input id="patient-address" autoComplete="street-address" value={props.address} onChange={e=>props.setAddress(e.target.value)} placeholder="Your area or pickup address"/>)}
      </>}
      {props.mode!=='register'&&props.mode!=='reset'&&field('patient-identifier','Phone number or email',<UserRound aria-hidden="true"/>,<input id="patient-identifier" required autoComplete="username" value={props.identifier} onChange={e=>props.setIdentifier(e.target.value)} placeholder="Your registered phone or email"/>)}
      {props.mode==='reset'&&field('patient-token','Single-use recovery token',<KeyRound aria-hidden="true"/>,<input id="patient-token" required autoComplete="one-time-code" value={props.resetToken} onChange={e=>props.setResetToken(e.target.value)} placeholder="Enter the recovery token"/>,'Recovery tokens are sensitive and can be used only once.')}
      {props.mode!=='recovery'&&field('patient-password',props.mode==='login'?'Password':'Create password',<Lock aria-hidden="true"/>,<><input id="patient-password" required type={showPassword?'text':'password'} minLength={8} maxLength={128} autoComplete={props.mode==='login'?'current-password':'new-password'} value={props.password} onChange={e=>props.setPassword(e.target.value)} placeholder="Enter your password"/><button type="button" className="pa-password-toggle" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Hide password':'Show password'}>{showPassword?<EyeOff aria-hidden="true"/>:<Eye aria-hidden="true"/>}</button></>,props.mode==='login'?undefined:'Use at least 8 characters, including a letter and a number.')}
      {props.mode==='login'&&<button type="button" className="pa-text-action pa-forgot" onClick={()=>props.setMode('recovery')}>Forgot your password?</button>}
      <button className="pa-submit" type="submit" disabled={props.busy}>{props.busy?<><RefreshCw className="pa-spin" aria-hidden="true"/>Please wait…</>:copy.action}</button>
     </fieldset>
    </form>
    <div className="pa-switch">
     {props.mode==='login'?<p>New to ZenithRx? <button type="button" onClick={()=>props.setMode('register')}>Create an account</button></p>:<p>Already have an account? <button type="button" onClick={()=>props.setMode('login')}>Return to sign in</button></p>}
     {props.mode==='recovery'&&<button type="button" className="pa-token-link" onClick={()=>props.setMode('reset')}>I already have a recovery token</button>}
    </div>
    <p className="pa-legal">By continuing, you acknowledge that ZenithRx protects access to patient records and that pharmacy staff make all clinical decisions.</p>
   </div>
  </section>
 </main>;
}
