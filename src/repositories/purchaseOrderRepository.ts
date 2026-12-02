import { requireTenant, commitIntent } from '../services/durableOperations';
/**
 * purchaseOrderRepository.ts — ZenithRx Purchase Order Repository
 * Clean Architecture: Infrastructure Layer
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { PurchaseOrder } from '../types';
import { DbPurchaseOrder, DbPurchaseOrderItem } from '../lib/database.types';
import { INITIAL_PURCHASE_ORDERS } from '../data/mockData';

function dbToDomain(
  row: DbPurchaseOrder & { purchase_order_items?: DbPurchaseOrderItem[] }
): PurchaseOrder {
  return {
    id:            row.id,
    poNumber:      row.po_number,
    supplierName:  row.supplier_name,
    supplierEmail: row.supplier_email,
    dateCreated:   row.created_at ? row.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
    status:        mapStatus(row.status),
    totalAmount:   Number(row.total_amount),
    items: (row.purchase_order_items ?? []).map(item => ({
      drugId:       item.drug_id ?? '',
      brandName:    item.brand_name,
      currentStock: item.current_stock,
      orderQty:     item.order_qty,
      unitCost:     Number(item.unit_cost),
    })),
  };
}

function mapStatus(s: string): PurchaseOrder['status'] {
  switch (s) {
    case 'sent_to_supplier': return 'Sent to Supplier';
    case 'fulfilled':        return 'Fulfilled';
    case 'cancelled':        return 'Cancelled';
    default:                 return 'Draft';
  }
}

function domainStatusToDb(s: PurchaseOrder['status']): string {
  switch (s) {
    case 'Sent to Supplier': return 'sent_to_supplier';
    case 'Fulfilled':        return 'fulfilled';
    case 'Cancelled':        return 'cancelled';
    default:                 return 'draft';
  }
}

export async function getAllPurchaseOrders(tenantId: string): Promise<PurchaseOrder[]> {
  if (!isSupabaseConfigured || !supabase) throw new Error('Database unavailable; operation was not committed.');
  const { data, error } = await supabase
    .from('purchase_orders')
    .select('*, purchase_order_items(*)')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`[purchaseOrderRepository.getAll] ${error.message}`);
  return (data ?? []).map(row => dbToDomain(row as any));
}

export async function createPurchaseOrder(po:PurchaseOrder,tenantId:string,_createdBy:string):Promise<PurchaseOrder> {
 const result=await commitIntent('purchase_order_create',{supplierName:po.supplierName,supplierEmail:po.supplierEmail,items:po.items.map(i=>({drugId:i.drugId,orderQty:i.orderQty}))},tenantId);
 return dbToDomain(result.purchaseOrder);
}
export async function updatePOStatus(_id:string,_status:PurchaseOrder['status']):Promise<void> {
 throw new Error('Purchase order status requires confirmed supplier delivery or goods receipt; no status was changed.');
}
