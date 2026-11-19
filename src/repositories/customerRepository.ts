import { requireTenant, commitIntent } from '../services/durableOperations';
/**
 * customerRepository.ts — ZenithRx Customer/Patient Profile Repository
 * Clean Architecture: Infrastructure Layer
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { CustomerProfile } from '../types';
import { DbCustomer } from '../lib/database.types';


function dbToDomain(row: DbCustomer): CustomerProfile {
  const genderCapitalized =
    row.gender === 'male' ? 'Male' : row.gender === 'female' ? 'Female' : 'Male';

  return {
    revision:row.revision,
    dateOfBirth:row.date_of_birth || undefined,
    chronicMedications:(row.chronic_medications || []) as CustomerProfile['chronicMedications'],
    loyaltyPoints:row.loyalty_points,
    id:                       row.id,
    name:                     row.name,
    phone:                    row.phone,
    email:                    row.email ?? '',
    age:                      row.age ?? 0,
    gender:                   genderCapitalized,
    bloodGroup:               row.blood_group ?? '',
    allergies:                row.allergies ?? [],
    chronicConditions:        row.chronic_conditions ?? [],
    activePrescriptionsCount: 0,
    totalPurchasesCount:      0,
    totalAmountSpent:         Number(row.total_purchases_ugx ?? 0),
    lastVisit:                row.last_visit ?? new Date().toISOString().split('T')[0],
    insuranceProvider:        row.insurance_provider ?? undefined,
    policyNumber:             row.policy_number ?? undefined,
  };
}

export async function getAllCustomers(tenantId: string): Promise<CustomerProfile[]> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Database unavailable; operation was not committed.');
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('name', { ascending: true });

  if (error) throw new Error(`[customerRepository.getAll] ${error.message}`);
  return ((data as DbCustomer[]) ?? []).map(dbToDomain);
}

export async function searchCustomers(tenantId: string, query: string): Promise<CustomerProfile[]> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Database unavailable; operation was not committed.');
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('tenant_id', tenantId)
    .or(`name.ilike.%${query}%,phone.ilike.%${query}%,email.ilike.%${query}%`);

  if (error) throw new Error(`[customerRepository.search] ${error.message}`);
  return ((data as DbCustomer[]) ?? []).map(dbToDomain);
}

function profilePayload(customer:Omit<CustomerProfile,'id'>) {
 const {name,phone,email,age,gender,bloodGroup,allergies,chronicConditions,insuranceProvider,policyNumber,dateOfBirth,chronicMedications}=customer;
 return {name,phone,email,age,gender,bloodGroup,allergies,chronicConditions,insuranceProvider,policyNumber,dateOfBirth,chronicMedications:chronicMedications||[]};
}
export async function upsertCustomer(customer:Omit<CustomerProfile,'id'>,tenantId:string):Promise<CustomerProfile> {
 return dbToDomain((await commitIntent('customer_save',profilePayload(customer),tenantId)).customer);
}
export async function updateCustomer(customer:CustomerProfile):Promise<CustomerProfile> {
 return dbToDomain((await commitIntent('customer_save',{...profilePayload(customer),id:customer.id,expectedRevision:customer.revision})).customer);
}
export async function updateLoyaltyPoints(_id:string,_points:number,_totalPurchasesIncrease:number):Promise<void> {
 throw new Error('Rewards must be derived from recorded purchases; no points were changed.');
}
