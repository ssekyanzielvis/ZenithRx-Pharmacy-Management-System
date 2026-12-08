import React,{useEffect,useState} from 'react';
import {Download,Plus,Share2,X} from 'lucide-react';

interface InstallPromptEvent extends Event {
 prompt:()=>Promise<void>;
 userChoice:Promise<{outcome:'accepted'|'dismissed';platform:string}>;
}

function isStandalone(){
 return window.matchMedia('(display-mode: standalone)').matches||Boolean((navigator as Navigator&{standalone?:boolean}).standalone);
}

function isAppleMobile(){
 return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
}

export function PatientInstallButton(){
 const [prompt,setPrompt]=useState<InstallPromptEvent|null>(null);
 const [installed,setInstalled]=useState(false);
 const [showIosHelp,setShowIosHelp]=useState(false);

 useEffect(()=>{
  const checkInstalled=()=>setInstalled(isStandalone());
  const capture=(event:Event)=>{event.preventDefault();setPrompt(event as InstallPromptEvent);};
  const complete=()=>{setInstalled(true);setPrompt(null);};
  checkInstalled();
  window.addEventListener('beforeinstallprompt',capture);
  window.addEventListener('appinstalled',complete);
  return()=>{window.removeEventListener('beforeinstallprompt',capture);window.removeEventListener('appinstalled',complete);};
 },[]);

 if(installed||(!prompt&&!isAppleMobile()))return null;

 const install=async()=>{
  if(!prompt){setShowIosHelp(true);return;}
  await prompt.prompt();
  const choice=await prompt.userChoice;
  setPrompt(null);
  if(choice.outcome==='accepted')setInstalled(true);
 };

 return <>
  <button type="button" className="zr-button zr-button--secondary inline-flex items-center gap-2" onClick={()=>void install()}>
   {isAppleMobile()?<Share2 size={16} aria-hidden="true"/>:<Download size={16} aria-hidden="true"/>}
   {isAppleMobile()?'Add to Home Screen':'Install app'}
  </button>
  {showIosHelp&&<div className="fixed inset-0 z-[100] grid place-items-end bg-slate-950/45 p-4 sm:place-items-center" onClick={event=>{if(event.target===event.currentTarget)setShowIosHelp(false);}}>
   <section role="dialog" aria-modal="true" aria-labelledby="patient-install-title" className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl">
    <header className="mb-4 flex items-center justify-between gap-4"><h2 id="patient-install-title" className="text-lg font-bold">Add ZenithRx to your Home Screen</h2><button type="button" className="grid size-9 place-items-center rounded-lg hover:bg-slate-100" aria-label="Close install instructions" onClick={()=>setShowIosHelp(false)}><X size={18}/></button></header>
    <ol className="grid gap-3 text-sm leading-6"><li className="flex items-center gap-3"><Share2 size={18} aria-hidden="true"/><span>Tap <strong>Share</strong> in your browser toolbar.</span></li><li className="flex items-center gap-3"><Plus size={18} aria-hidden="true"/><span>Choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</span></li></ol>
   </section>
  </div>}
 </>;
}