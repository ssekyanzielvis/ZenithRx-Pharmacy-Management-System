import { commitIntent, commitOperation } from '../services/durableOperations';
/**
 * prescriptionRepository.ts — ZenithRx Prescription Repository
 * Prescription queue CRUD, status lifecycle, and item management.
 * Clean Architecture: Infrastructure Layer
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Prescription } from '../types';
import { DbPrescription, DbPrescriptionItem } from '../lib/database.types';

// ─── Mapper ───────────────────────────────────────────────────────────────────

export function dbToDomain(
  row: DbPrescription & { prescription_items?: DbPrescriptionItem[] }
): Prescription {
  return {
    ...(row as any).metadata,
    revision:(row as any).revision,
    customerId:(row as any).customer_id ?? undefined,
    reviewedProfileRevision:(row as any).reviewed_profile_revision ?? undefined,
    clinicalEvents:(row as any).clinical_events ?? [],
    clinicalInterventions:(row as any).clinical_interventions ?? [],
    partialDispensingHistory:[],
    amendmentHistory:[],
    verifiedByPsu:undefined,
    verifiedAt:(row as any).verified_at,
    verifiedBy:(row as any).verified_by,
    id:            row.id,
    rxNumber:      row.rx_number,
    patientName:   row.patient_name,
    patientAge:    row.patient_age ?? 0,
    patientGender: (row.patient_gender === 'female' ? 'Female' : 'Male') as Prescription['patientGender'],
    patientPhone:  row.patient_phone,
    doctorName:    row.doctor_name,
    doctorLicence: row.doctor_licence,
    hospitalName:  row.hospital_name,
    date:          row.date,
    status:        row.status==='pending' && (row as any).verified_by ? 'Verified / Approved' : mapStatus(row.status),
    medications:   (row.prescription_items ?? []).map(item => ({
      ...((row.metadata as any)?.medications||[]).find((m:any)=>m.drugId===item.drug_id),
      id:           item.id,
      drugId:       item.drug_id ?? '',
      drugName:     item.drug_name,
      dosage:       item.dosage,
      frequency:    item.frequency,
      duration:     item.duration,
      quantity:     item.quantity,
      unitPrice:    Number(item.unit_price),
      dispensedQty: item.dispensed_qty,
      remainingQty: item.quantity-item.dispensed_qty,
      status:       (item.status === 'dispensed' ? 'Dispensed' : 'Pending') as 'Pending' | 'Dispensed',
    })),
    totalCost:   Number(row.total_cost),
    notes:       row.notes ?? undefined,
  };
}

function mapStatus(s: string): Prescription['status'] {
  switch (s) {
    case 'dispensed':           return 'Dispensed';
    case 'partially_dispensed': return 'Partially Dispensed';
    case 'cancelled':           return 'Cancelled';
    default:                    return 'Pending';
  }
}

function domainStatusToDb(s: Prescription['status']): string {
  switch (s) {
    case 'Dispensed':           return 'dispensed';
    case 'Partially Dispensed': return 'partially_dispensed';
    case 'Cancelled':           return 'cancelled';
    default:                    return 'pending';
  }
}

// ─── Repository ───────────────────────────────────────────────────────────────

export async function getAllPrescriptions(tenantId: string): Promise<Prescription[]> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Database unavailable; operation was not committed.');
  const { data, error } = await supabase
    .from('prescriptions')
    .select('*, prescription_items(*), clinical_events(*), clinical_interventions(*)')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`[prescriptionRepository.getAll] ${error.message}`);
  return (data ?? []).map(row => dbToDomain(row as any));
}

export async function getPendingPrescriptions(tenantId: string): Promise<Prescription[]> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Database unavailable; operation was not committed.');
  const { data, error } = await supabase
    .from('prescriptions')
    .select('*, prescription_items(*), clinical_events(*), clinical_interventions(*)')
    .eq('tenant_id', tenantId)
    .eq('status', 'pending')
    .order('date', { ascending: true });

  if (error) throw new Error(`[prescriptionRepository.getPending] ${error.message}`);
  return (data ?? []).map(row => dbToDomain(row as any));
}

export async function createPrescription(rx:Omit<Prescription,'id'>,tenantId:string,_createdBy:string,operationId?:string):Promise<Prescription> {
 const result=operationId?await commitOperation('prescription_create',rx as any,operationId,tenantId):await commitIntent('prescription_create',rx as any,tenantId);return dbToDomain(result.prescription);
}
export async function updatePrescriptionStatus(_id:string,_status:Prescription['status']):Promise<void> {throw new Error('Use a verified prescription lifecycle operation.');}
