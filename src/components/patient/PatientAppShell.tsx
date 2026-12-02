import React, {useState, type ReactNode} from 'react';
import {
  Bell, ChevronDown, ChevronLeft, CircleUserRound, FileText, HeartPulse,
  Home, Menu, PackageCheck, PanelLeftClose, PanelLeftOpen, Pill, Search,
  Settings, ShoppingCart, Sparkles, X,
} from 'lucide-react';
import type {PatientProfile} from '../../services/patientAuthService';
import './patientPlatform.css';

type PatientRoute = 'Home'|'Medicines'|'Cart'|'Prescriptions'|'Orders'|'Notifications'|'Profile'|'AI assistance'|'Account';

interface Props {
  active: string;
  patient: PatientProfile|null;
  cartCount: number;
  unreadCount: number;
  busy: boolean;
  onNavigate: (route: PatientRoute)=>void;
  onBack: ()=>void;
  onSearch: (query: string)=>void;
  onSignOut: ()=>void;
  children: ReactNode;
}

const groups = [
  {label:'Overview', items:[{route:'Home',label:'Home',icon:Home}]},
  {label:'Pharmacy', items:[
    {route:'Medicines',label:'Medicines',icon:Pill},
    {route:'Cart',label:'Pickup list',icon:ShoppingCart,count:'cart'},
    {route:'Prescriptions',label:'Prescriptions',icon:FileText},
    {route:'Orders',label:'Orders',icon:PackageCheck},
  ]},
  {label:'My health', items:[
    {route:'Profile',label:'Health profile',icon:HeartPulse},
    {route:'AI assistance',label:'Health Companion',icon:Sparkles},
  ]},
  {label:'Preferences', items:[
    {route:'Notifications',label:'Notifications',icon:Bell,count:'unread'},
    {route:'Account',label:'Account settings',icon:Settings},
  ]},
] as const;

const pageLabels: Record<string,string> = {
  Home:'Home', Medicines:'Medicines', Cart:'Pickup list', Prescriptions:'Prescriptions',
  Orders:'Orders', Notifications:'Notifications', Profile:'Health profile',
  'AI assistance':'Health Companion', Account:'Account settings',
};

export function PatientAppShell({active,patient,cartCount,unreadCount,busy,onNavigate,onBack,onSearch,onSignOut,children}:Props){
  const [collapsed,setCollapsed]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const [query,setQuery]=useState('');
  const navigate=(route:PatientRoute)=>{setMobileOpen(false);onNavigate(route);};
  const submit=(event:React.FormEvent)=>{event.preventDefault();const value=query.trim();if(value)onSearch(value);};
  const count=(kind?:string)=>kind==='cart'?cartCount:kind==='unread'?unreadCount:0;
  const initials=patient?.fullName.split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]).join('').toUpperCase()||'P';
  return <div className={`pp-shell${collapsed?' is-collapsed':''}`}>
    <a className="zr-skip" href="#patient-main">Skip to patient content</a>
    <aside className="pp-sidebar" aria-label="Patient navigation">
      <div className="pp-brand"><span className="pp-brand-mark"><HeartPulse aria-hidden="true"/></span><span className="pp-brand-copy"><strong>ZenithRx</strong><small>Patient Portal</small></span><button className="pp-collapse" type="button" onClick={()=>setCollapsed(value=>!value)} aria-label={collapsed?'Expand navigation':'Collapse navigation'}>{collapsed?<PanelLeftOpen/>:<PanelLeftClose/>}</button></div>
      <nav>
        {groups.map(group=><div className="pp-nav-group" key={group.label}><p>{group.label}</p>{group.items.map(item=>{const Icon=item.icon;const badge=count('count' in item?item.count:undefined);return <button type="button" key={item.route} className="pp-nav-item" aria-current={active===item.route?'page':undefined} onClick={()=>navigate(item.route)} title={collapsed?item.label:undefined}><Icon aria-hidden="true"/><span>{item.label}</span>{badge>0&&<b aria-label={`${badge} ${item.label.toLowerCase()}`}>{badge>99?'99+':badge}</b>}</button>})}</div>)}
      </nav>
      <div className="pp-sidebar-foot"><span className="pp-security-dot"/><span>Secure patient access</span></div>
    </aside>

    <header className="pp-topbar">
      <button type="button" className="pp-mobile-menu" onClick={()=>setMobileOpen(true)} aria-label="Open navigation"><Menu/></button>
      <button type="button" className="pp-back" onClick={onBack} disabled={busy} aria-label="Back to previous page"><ChevronLeft/><span>Back</span></button>
      <div className="pp-page-name"><span className="pp-mobile-mark"><HeartPulse/></span><strong>{pageLabels[active]||'ZenithRx Patient'}</strong></div>
      <form className="pp-global-search" role="search" onSubmit={submit}><Search aria-hidden="true"/><label className="sr-only" htmlFor="patient-global-search">Search medicines</label><input id="patient-global-search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search medicines by name or barcode"/><button type="submit">Search</button></form>
      <button type="button" className="pp-icon-action" onClick={()=>navigate('Cart')} aria-label={`Pickup list, ${cartCount} items`}><ShoppingCart/>{cartCount>0&&<b>{cartCount}</b>}</button>
      <button type="button" className="pp-icon-action" onClick={()=>navigate('Notifications')} aria-label={`${unreadCount} unread notifications`}><Bell/>{unreadCount>0&&<b>{unreadCount>9?'9+':unreadCount}</b>}</button>
      <details className="pp-account-menu"><summary><span>{initials}</span><span className="pp-account-name"><strong>{patient?.fullName||'Guest'}</strong><small>{patient?'Patient':'Sign in for private records'}</small></span><ChevronDown/></summary><div><button type="button" onClick={()=>navigate(patient?'Profile':'Account')}><CircleUserRound/> {patient?'View health profile':'Sign in or register'}</button>{patient&&<><button type="button" onClick={()=>navigate('Account')}><Settings/> Account settings</button><button type="button" onClick={onSignOut}>Sign out</button></>}</div></details>
    </header>

    <main id="patient-main" tabIndex={-1} className="pp-main">{children}</main>

    <nav className="pp-bottom-nav" aria-label="Primary mobile navigation">
      {[{route:'Home',label:'Home',icon:Home},{route:'Medicines',label:'Medicines',icon:Pill},{route:'Cart',label:'Pickup',icon:ShoppingCart},{route:'AI assistance',label:'Companion',icon:Sparkles}].map(item=>{const Icon=item.icon;return <button type="button" key={item.route} aria-current={active===item.route?'page':undefined} onClick={()=>navigate(item.route as PatientRoute)}><span><Icon/>{item.route==='Cart'&&cartCount>0&&<b>{cartCount}</b>}</span>{item.label}</button>})}
      <button type="button" aria-expanded={mobileOpen} onClick={()=>setMobileOpen(true)}><Menu/>More</button>
    </nav>

    {mobileOpen&&<div className="pp-mobile-overlay" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setMobileOpen(false)}}><section className="pp-mobile-drawer" role="dialog" aria-modal="true" aria-label="Patient navigation"><header><div className="pp-brand"><span className="pp-brand-mark"><HeartPulse/></span><span className="pp-brand-copy"><strong>ZenithRx</strong><small>Patient Portal</small></span></div><button type="button" onClick={()=>setMobileOpen(false)} aria-label="Close navigation"><X/></button></header><nav>{groups.map(group=><div className="pp-nav-group" key={group.label}><p>{group.label}</p>{group.items.map(item=>{const Icon=item.icon;const badge=count('count' in item?item.count:undefined);return <button type="button" key={item.route} className="pp-nav-item" aria-current={active===item.route?'page':undefined} onClick={()=>navigate(item.route)}><Icon/><span>{item.label}</span>{badge>0&&<b>{badge}</b>}</button>})}</div>)}</nav></section></div>}
  </div>;
}
