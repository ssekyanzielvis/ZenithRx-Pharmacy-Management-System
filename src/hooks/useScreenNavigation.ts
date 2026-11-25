import {useEffect,useRef,useState,type SetStateAction} from 'react';

/** History stores screen names only, never form values, credentials or patient records. */
export function useScreenNavigation<T extends string>(scope:string,initial:()=>T,home:T,url:(screen:T)=>string){
 const read=()=>{const entry=window.history.state?.zenithrxNavigation;return entry?.scope===scope&&typeof entry.screen==='string'?entry.screen as T:initial();};
 const [entry,setEntry]=useState(()=>({screen:read()}));
 const screen=entry.screen;
 const current=useRef(screen);const config=useRef({initial,home,url});config.current={initial,home,url};
 const apply=(next:T)=>{current.current=next;setEntry({screen:next});};
 useEffect(()=>{
  if(window.history.state?.zenithrxNavigation?.scope!==scope)window.history.replaceState({...window.history.state,zenithrxNavigation:{scope,screen:current.current,depth:0}},'');
  const restore=()=>apply(read());
  window.addEventListener('popstate',restore);
  return()=>window.removeEventListener('popstate',restore);
 },[scope]);
 const navigate=(action:SetStateAction<T>,replace=false)=>{
  const next=typeof action==='function'?action(current.current):action;
  if(next===current.current&&!replace)return;
  const previous=window.history.state?.zenithrxNavigation;
  const depth=previous?.scope===scope&&Number.isSafeInteger(previous.depth)?previous.depth:0;
  window.history[replace?'replaceState':'pushState']({...window.history.state,zenithrxNavigation:{scope,screen:next,depth:replace?depth:depth+1}},'',config.current.url(next));
  apply(next);
 };
 const back=()=>{
  const entry=window.history.state?.zenithrxNavigation;
  if(entry?.scope===scope&&entry.depth>0)window.history.back();
  else navigate(config.current.home,true);
 };
 return {screen,navigate,back};
}
