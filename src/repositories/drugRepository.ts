import { requireTenant, commitOperation, commitIntent } from '../services/durableOperations';
/**
 * drugRepository.ts — ZenithRx Drug/Inventory Data Repository
 * All drug CRUD operations, stock adjustments, and expiry queries.
 * Clean Architecture: Infrastructure Layer
 * Database failures propagate; inventory mutations use the atomic ledger operation.
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { DrugItem } from '../types';
import { DbDrug } from '../lib/database.types';

// ─── Mappers ─────────────────────────────────────────────────────────────────

function dbToDomain(row: DbDrug): DrugItem {
  return {
    id:                   row.id,
    brandName:            row.brand_name,
    genericName:          row.generic_name,
    barcode:              row.barcode,
    batchNumber:          row.batch_number,
    category:             row.category as DrugItem['category'],
    shelfLocation:        row.shelf_location,
    costPrice:            Number(row.cost_price),
    sellingPrice:         Number(row.selling_price),
    stockQty:             row.stock_qty,
    reorderLevel:         row.reorder_level,
    expiryDate:           row.expiry_date,
    manufacturer:         row.manufacturer,
    prescriptionRequired: row.prescription_required,
    unit:                 row.unit,
  };
}

function domainToInsert(drug: Omit<DrugItem, 'id'>, tenantId: string) {
  return {
    tenant_id:             tenantId,
    brand_name:            drug.brandName,
    generic_name:          drug.genericName,
    barcode:               drug.barcode,
    batch_number:          drug.batchNumber,
    category:              drug.category,
    shelf_location:        drug.shelfLocation,
    cost_price:            drug.costPrice,
    selling_price:         drug.sellingPrice,
    stock_qty:             drug.stockQty,
    reorder_level:         drug.reorderLevel,
    expiry_date:           drug.expiryDate,
    manufacturer:          drug.manufacturer,
    prescription_required: drug.prescriptionRequired,
    unit:                  drug.unit,
  };
}

// ─── Repository ───────────────────────────────────────────────────────────────

/** Fetch all drugs for a given tenant */
export async function getAllDrugs(tenantId: string): Promise<DrugItem[]> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Database unavailable; operation was not committed.');
  const { data, error } = await supabase
    .from('drugs')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('archived', false)
    .order('brand_name', { ascending: true });

  if (error) throw new Error(`[drugRepository.getAllDrugs] ${error.message}`);
  return ((data as DbDrug[]) ?? []).map(dbToDomain);
}

/** Fetch drugs expiring within a given number of days */
export async function getExpiringDrugs(tenantId: string, withinDays = 90): Promise<DrugItem[]> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Database unavailable; operation was not committed.');
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + withinDays);
  const { data, error } = await supabase
    .from('drugs')
    .select('*')
    .eq('tenant_id', tenantId)
    .lte('expiry_date', cutoff.toISOString().split('T')[0])
    .order('expiry_date', { ascending: true });

  if (error) throw new Error(`[drugRepository.getExpiringDrugs] ${error.message}`);
  return ((data as DbDrug[]) ?? []).map(dbToDomain);
}

/** Fetch drugs at or below reorder level */
export async function getLowStockDrugs(tenantId: string): Promise<DrugItem[]> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Database unavailable; operation was not committed.');
  const { data, error } = await supabase
    .from('drugs')
    .select('*')
    .eq('tenant_id', tenantId)
    ;

  if (error) throw new Error(`[drugRepository.getLowStockDrugs] ${error.message}`);
  return ((data as DbDrug[]) ?? []).map(dbToDomain).filter(d=>d.stockQty<=d.reorderLevel);
}

/** Search drugs by name or barcode */
export async function searchDrugs(tenantId: string, query: string): Promise<DrugItem[]> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Database unavailable; operation was not committed.');
  const { data, error } = await supabase
    .from('drugs')
    .select('*')
    .eq('tenant_id', tenantId)
    .or(`brand_name.ilike.%${query}%,generic_name.ilike.%${query}%,barcode.eq.${query}`);

  if (error) throw new Error(`[drugRepository.searchDrugs] ${error.message}`);
  return ((data as DbDrug[]) ?? []).map(dbToDomain);
}

/** Add a new drug */
export async function addDrug(drug:Omit<DrugItem,'id'>,tenantId:string,operationId?:string):Promise<DrugItem> {
 const {id:_draftId,...fields}=drug as DrugItem;
 const payload={...fields,reason:'Opening stock'};
 const result=operationId?await commitOperation('inventory',payload,operationId,tenantId):await commitIntent('inventory',payload,tenantId);return dbToDomain(result.drug);
}
export async function updateDrug(id:string,updates:Partial<DrugItem>,expectedStock?:number,operationId?:string,reason='Reviewed inventory edit'):Promise<DrugItem> {
 const payload={...updates,id,expectedStock,reason};
 const result=operationId?await commitOperation('inventory',payload,operationId):await commitIntent('inventory',payload);return dbToDomain(result.drug);
}
export async function decrementStock(_drugId:string,_quantity:number,_tenantId:string,_referenceId:string,_performedBy:string):Promise<void> {throw new Error('Stock deduction must be part of the atomic sale or dispensing operation.');}
export async function deleteDrug(id:string):Promise<void> {await commitIntent('inventory',{id,archived:true,reason:'Reviewed medicine archival'});}
