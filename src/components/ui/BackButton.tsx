import React from 'react';
import {ArrowLeft} from 'lucide-react';
export function BackButton({onBack,disabled=false}:{onBack:()=>void;disabled?:boolean}){
 return <button type="button" className="zr-button zr-button--secondary" onClick={onBack} disabled={disabled} aria-label="Back to previous page" title="Previous page, or home if this is your first page"><ArrowLeft size={18} aria-hidden="true"/>Back</button>;
}
