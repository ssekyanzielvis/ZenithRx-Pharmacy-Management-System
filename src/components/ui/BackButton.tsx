import React from 'react';
import {ArrowLeft} from 'lucide-react';
export function BackButton({onBack,disabled=false,ariaLabel='Back to previous page'}:{onBack:()=>void;disabled?:boolean;ariaLabel?:string}){
 return <button type="button" className="zr-button zr-button--secondary" onClick={onBack} disabled={disabled} aria-label={ariaLabel} title={ariaLabel}><ArrowLeft size={18} aria-hidden="true"/>Back</button>;
}
