import {commitOperation} from '../services/durableOperations';
/**
 * posRepository.ts — ZenithRx POS Transaction Repository
 * Insert completed sales, fetch transaction history, and analytics queries.
 * Clean Architecture: Infrastructure Layer
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { POSTransaction } from '../types';
import { DbPOSTransaction, DbPOSTransactionItem } from '../lib/database.types';

// ─── Mapper ───────────────────────────────────────────────────────────────────

export function dbToDomain(row: DbPOSTransaction & { pos_transaction_items?: DbPOSTransactionItem[] }): POSTransaction {
  return {
    id:                     row.id,
    receiptNo:              row.receipt_no,
    customerName:           row.customer_name,
    customerPhone:          row.customer_phone ?? undefined,
    subtotal:               Number(row.subtotal),
    taxAmount:              Number(row.tax_amount),
    discountAmount:         Number(row.discount_amount),
    insuranceCopayAmount:   Number(row.insurance_copay_amount),
    insuranceCoveredAmount: Number(row.insurance_covered_amount),
    totalPaid:              Number(row.total_paid),
    paymentMethod:          row.payment_method as POSTransaction['paymentMethod'],
    mpesaRef:               row.mpesa_ref ?? undefined,
    cashierName:            row.cashier_name,
    timestamp:              row.timestamp,
    items: (row.pos_transaction_items ?? []).map(item => ({
      drugId:        item.drug_id ?? '',
      brandName:     item.brand_name,
      unitPrice:     Number(item.unit_price),
      quantity:      item.quantity,
      total:         Number(item.total),
      isPrescription: item.is_prescription,
    })),
  };
}

// ─── Repository ───────────────────────────────────────────────────────────────

/** Fetch all transactions for a tenant (optionally limited) */
export async function getTransactions(tenantId: string, limit = 200): Promise<POSTransaction[]> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Database unavailable; operation was not committed.');
  const { data, error } = await supabase
    .from('pos_transactions')
    .select('*, pos_transaction_items(*)')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(`[posRepository.getTransactions] ${error.message}`);
  return (data ?? []).map(row => dbToDomain(row as any));
}

/** Insert a completed POS transaction with all its items (as a DB transaction) */
export async function insertTransaction(tx:POSTransaction,tenantId:string):Promise<void> {
 if(!/^[0-9a-f-]{36}$/i.test(tx.id)) throw new Error('Stable UUID operation ID required.');
 await commitOperation('sale',{items:tx.items.map(i=>({drugId:i.drugId,quantity:i.quantity,unitPrice:i.unitPrice})),customerName:tx.customerName,customerPhone:tx.customerPhone,paymentMethod:tx.paymentMethod,cashTendered:tx.totalPaid,discount:tx.discountAmount},tx.id,tenantId);
}

/** Fetch transactions within a date range */
export async function getTransactionsByDateRange(
  tenantId: string,
  from: string,
  to: string
): Promise<POSTransaction[]> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Database unavailable; operation was not committed.');
  const { data, error } = await supabase
    .from('pos_transactions')
    .select('*, pos_transaction_items(*)')
    .eq('tenant_id', tenantId)
    .gte('created_at', from)
    .lte('created_at', to)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`[posRepository.getTransactionsByDateRange] ${error.message}`);
  return (data ?? []).map(row => dbToDomain(row as any));
}
