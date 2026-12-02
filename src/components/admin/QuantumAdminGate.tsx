import React, { useState } from 'react';
import { verifyQuantumEngineerAccess } from '../../services/quantumAuthService';
interface QuantumAdminGateProps {onSuccessAuth:()=>void;onReturnToPharmacy:()=>void;}
export const QuantumAdminGate:React.FC<QuantumAdminGateProps>=({onSuccessAuth,onReturnToPharmacy})=>{
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('Administrator access requires a verified account and an active administrator assignment.');
 const verify=async()=>{setBusy(true);try {const result=await verifyQuantumEngineerAccess('');setMessage(result.message);if(result.success) onSuccessAuth();}finally {setBusy(false);}};
 return <section className="max-w-xl mx-auto my-8 p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200"><h1 className="text-xl font-bold">Administrator access</h1><p className="my-4" role="status">{message}</p><button className="p-3 rounded bg-emerald-700 text-white" disabled={busy} onClick={verify}>{busy?'Verifying…':'Verify current session'}</button><button className="p-3" onClick={onReturnToPharmacy}>Return to sign in</button></section>;
};
