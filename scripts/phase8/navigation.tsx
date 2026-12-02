import React from 'react';
import {createRoot} from 'react-dom/client';
import {useScreenNavigation} from '../../src/hooks/useScreenNavigation';
import {BackButton} from '../../src/components/ui/BackButton';
import '../../src/index.css';
function Fixture(){
 const {screen,navigate,back}=useScreenNavigation('pharmacy',()=>new URLSearchParams(location.search).get('view')||'Overview','Overview',view=>location.pathname+'?view='+encodeURIComponent(view));
 return <main><BackButton onBack={back}/><h1>{screen}</h1>{['Inventory','Revenue','Billing'].map(name=><button key={name} onClick={()=>navigate(name)}>{name}</button>)}</main>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
