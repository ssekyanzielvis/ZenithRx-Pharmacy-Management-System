/** Legacy simulation entry points are retired. Canonical stock commands are exported below. */
export {loadStockSnapshot,stockCommand} from './stockControlService';
/**
 * stockReconciliationService.ts — ZenithRx Stock Adjustment & Physical Stocktake Service
 * Technical Specs: Complies with NDA Good Pharmacy Practice §11.6, §11.20 & Statutory Audit Rules
 * Provides rigorous tracking for: User → Date/time → Medicine → Batch → Previous Qty → New Qty → Diff → Reason → Approval
 */

import {
  StockAdjustmentRecord,
  StockAdjustmentReason,
  StockAdjustmentStatus,
  StocktakeSession,
  StocktakeCountItem,
  StocktakeScopeType,
} from '../types';

const INITIAL_ADJUSTMENTS: StockAdjustmentRecord[] = [];

const INITIAL_STOCKTAKE_SESSIONS: StocktakeSession[] = [];

class StockReconciliationService {
  private adjustments: StockAdjustmentRecord[] = [...INITIAL_ADJUSTMENTS];
  private stocktakes: StocktakeSession[] = [...INITIAL_STOCKTAKE_SESSIONS];

  // ─── Stock Adjustments ──────────────────────────────────────────────────────

  public getAllAdjustments(): StockAdjustmentRecord[] {
    return [...this.adjustments];
  }

  public getAdjustmentById(id: string): StockAdjustmentRecord | undefined {
    return this.adjustments.find((a) => a.id === id || a.adjustmentNumber === id);
  }

  public createAdjustment(
    params: Omit<
      StockAdjustmentRecord,
      'id' | 'adjustmentNumber' | 'financialImpactUgx' | 'quantityDifference' | 'createdAt' | 'updatedAt'
    >
  ): StockAdjustmentRecord {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public approveAdjustment(
    id: string,
    reviewer: { id: string; name: string; role: string }
  ): StockAdjustmentRecord {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public rejectAdjustment(
    id: string,
    reviewer: { id: string; name: string; role: string },
    rejectionReason: string
  ): StockAdjustmentRecord {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  // ─── Physical Stocktake Sessions ──────────────────────────────────────────

  public getAllStocktakes(): StocktakeSession[] {
    return [...this.stocktakes];
  }

  public getStocktakeById(id: string): StocktakeSession | undefined {
    return this.stocktakes.find((s) => s.id === id || s.stocktakeNumber === id);
  }

  public createStocktakeSession(data: {
    title: string;
    scopeType: StocktakeScopeType;
    targetCategory?: string;
    targetStorageZone?: string;
    initiatedByName: string;
    initiatedByRole: string;
    supervisorPharmacistName?: string;
    initialCountItems?: Array<{
      drugId: string;
      drugName: string;
      batchNumber: string;
      expiryDate?: string;
      storageLocation?: string;
      systemExpectedQty: number;
      unitCostPriceUgx: number;
    }>;
  }): StocktakeSession {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public recordPhysicalCount(
    stocktakeId: string,
    countItemId: string,
    params: {
      physicalCountedQty: number;
      counterUserName: string;
      reconciliationReason?: StockAdjustmentReason;
      notes?: string;
    }
  ): StocktakeSession {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public submitStocktakeForReconciliation(stocktakeId: string): StocktakeSession {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public approveAndPostStocktake(stocktakeId: string, supervisorName: string): StocktakeSession {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public getStocktakeKPIs() {
    const pendingAdjustments = this.adjustments.filter((a) => a.status === 'pending_approval').length;
    const approvedAdjustments = this.adjustments.filter((a) => a.status === 'approved').length;
    const activeStocktakes = this.stocktakes.filter(
      (s) => s.status === 'in_progress' || s.status === 'reconciliation_pending'
    ).length;
    const completedStocktakes = this.stocktakes.filter((s) => s.status === 'approved_and_posted').length;

    const netAdjustmentLossUgx = this.adjustments
      .filter((a) => a.status === 'approved' && a.financialImpactUgx < 0)
      .reduce((sum, a) => sum + Math.abs(a.financialImpactUgx), 0);

    const netAdjustmentGainUgx = this.adjustments
      .filter((a) => a.status === 'approved' && a.financialImpactUgx > 0)
      .reduce((sum, a) => sum + a.financialImpactUgx, 0);

    return {
      pendingAdjustments,
      approvedAdjustments,
      activeStocktakes,
      completedStocktakes,
      netAdjustmentLossUgx,
      netAdjustmentGainUgx,
    };
  }
}

export const stockReconciliationService = new StockReconciliationService();
