import type {PrescriptionVerificationItem} from '../types';
import {commitIntent} from './durableOperations';
export const getOcrQueueItems=(_tenantId?:string):PrescriptionVerificationItem[]=>[];
export function submitPrescriptionForOcrVerification(_item:Omit<PrescriptionVerificationItem,'id'|'queueNumber'|'createdAt'|'verificationStatus'>):PrescriptionVerificationItem {
 throw new Error('Use the prescription workbench to create a pending prescription. OCR does not verify identity or authorize dispensing.');
}
export function updatePrescriptionVerificationStatus(_id:string,_status:PrescriptionVerificationItem['verificationStatus'],_name:string,_notes?:string):PrescriptionVerificationItem|null {
 throw new Error('Clinical decisions require a verified pharmacist review in the prescription workbench.');
}
export const recordOcrSuggestion=(prescriptionId:string,suggestion:string)=>commitIntent('clinical_suggestion',{id:prescriptionId,suggestion});
