import type {Prescription,PartialDispensingRecord} from '../types';
import {commitIntent,requireTenant,type PharmacyOperation} from './durableOperations';
import {getAllPrescriptions,dbToDomain} from '../repositories/prescriptionRepository';
class PrescriptionLifecycleService {
 private prescriptions:Prescription[]=[];
 hydrate(rows:Prescription[]){this.prescriptions=structuredClone(rows);}
 getAll(){return structuredClone(this.prescriptions);}
 getById(id:string){return this.getAll().find(r=>r.id===id);}
 async refresh(){const rows=await getAllPrescriptions(await requireTenant());this.hydrate(rows);return this.getAll();}
 private cache(result:any) {
  const rx=dbToDomain(result.prescription);
  this.prescriptions=[rx,...this.prescriptions.filter(r=>r.id!==rx.id)];return rx;
 }
 private async write(kind:PharmacyOperation,payload:Record<string,unknown>) {
  return this.cache(await commitIntent(kind,payload));
 }
 private current(id:string){const rx=this.getById(id);if(!rx)throw new Error('Prescription not loaded. Refresh and retry.');return rx;}
 async verifyPrescription(id:string,profileRevision:number,review:{patientIdentityChecked:boolean;allergiesReviewed:boolean;medicationReconciled:boolean;regimenReviewed:boolean;notes:string}){const rx=this.current(id);return this.write('prescription_verify',{id,expectedRevision:rx.revision,profileRevision,review});}
 async clinicalAction(kind:PharmacyOperation,id:string,payload:Record<string,unknown>){const rx=this.current(id);return this.write(kind,{...payload,id,expectedRevision:rx.revision});}
 async rejectPrescription(id:string,reason:string,_name:string){const rx=this.current(id);return this.write('prescription_cancel',{id,reason,decision:'rejected',expectedRevision:(rx as any).revision});}
 async cancelPrescription(id:string,reason:string,_name:string){const rx=this.current(id);return this.write('prescription_cancel',{id,reason,expectedRevision:(rx as any).revision});}
 async addPrescription(rx:Prescription){return this.write('prescription_create',rx as any);}
 async updatePrescription(_rx:Prescription):Promise<Prescription>{throw new Error('Medication substitutions require a reviewed prescription amendment; no change was saved.');}
 async amendPrescription(params:{rxId:string;fieldChanged:string;oldValue:string;newValue:string;clinicalJustification:string;amendedBy:string;psuNo:string;prescriberContacted:boolean;prescriberNotes?:string}){
  const rx=this.current(params.rxId);
  if(!/note/i.test(params.fieldChanged))throw new Error('Choose clinical notes. Medication or dose changes require a new reviewed prescription.');
  return this.write('prescription_amend',{id:rx.id,expectedRevision:(rx as any).revision,reason:params.clinicalJustification,notes:params.newValue,prescriberContacted:params.prescriberContacted});
 }
 async executePartialDispense(params:{rxId:string;itemId?:string;drugName:string;batchNumber:string;batchExpiry:string;quantityToDispense:number;pharmacistName:string;pharmacistPsu:string;branchName:string;reasonForPartial:string;nextExpectedDate?:string;notes?:string}):Promise<{rx:Prescription;event:PartialDispensingRecord}> {
  const prior=this.current(params.rxId);const item=prior.medications.find(m=>m.id===params.itemId);if(!item)throw new Error('Select an exact prescription line.');
  const result=await commitIntent('dispense',{prescriptionId:prior.id,expectedRevision:(prior as any).revision,items:[{drugId:item.drugId,quantity:params.quantityToDispense}],reason:params.reasonForPartial});
  const rx=this.cache(result);const movement=result.movements.find((m:any)=>m.drug_id===item.drugId);
  const saved=rx.medications.find(m=>m.id===params.itemId)!;
  const allocations=movement?.lot_allocations||[];
  const event:PartialDispensingRecord={id:result.operationId,sessionNumber:rx.clinicalEvents?.filter(e=>e.kind==='dispense'||e.kind==='sale').length||1,prescriptionItemId:item.id,drugName:item.drugName,batchNumber:allocations.map((a:any)=>`${a.batchNumber} (${a.quantity})`).join(', ')||movement?.batch_number||'',batchExpiry:allocations.map((a:any)=>a.expiryDate).join(', ')||movement?.batch_expiry||'',quantityDispensed:params.quantityToDispense,remainingAfter:saved.quantity-saved.dispensedQty,unitPriceUgx:saved.unitPrice,totalChargedUgx:0,dispensingPharmacist:result.actorId,dispensingPharmacistPsu:'',dispensingBranch:'Recorded lot locations',reasonForPartial:params.reasonForPartial,timestamp:result.committedAt};
  return {rx,event};
 }
}
export const prescriptionLifecycleService=new PrescriptionLifecycleService();
