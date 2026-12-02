/** Legacy simulation entry points are retired. Canonical stock commands are exported below. */
export {loadStockSnapshot,stockCommand} from './stockControlService';
/**
 * batchManagementService.ts — ZenithRx Enterprise Batch Lifecycle & Recall Service
 * Technical Specs: Complies with NDA Uganda Good Pharmacy Practice §11.6, §11.20
 * Covers: 7-State Lifecycle, PO/GRN traceability, Storage zone tracking, Recall Orchestration
 */

import {
  PharmacyBatchItem,
  BatchLifecycleState,
  BatchRecallStatus,
  BatchAuditTrailEntry,
  RecallPatientEntry,
} from '../types';

const INITIAL_BATCHES: PharmacyBatchItem[] = [];

const INITIAL_AUDIT_TRAIL: BatchAuditTrailEntry[] = [];

const INITIAL_RECALL_PATIENTS: RecallPatientEntry[] = [];

class BatchManagementService {
  private batches: PharmacyBatchItem[] = [...INITIAL_BATCHES];
  private auditTrail: BatchAuditTrailEntry[] = [...INITIAL_AUDIT_TRAIL];
  private recallPatients: RecallPatientEntry[] = [...INITIAL_RECALL_PATIENTS];

  public getAllBatches(): PharmacyBatchItem[] {
    return [...this.batches];
  }

  public getBatchById(id: string): PharmacyBatchItem | undefined {
    return this.batches.find((b) => b.id === id || b.batchNumber === id);
  }

  public getBatchesByDrugId(drugId: string): PharmacyBatchItem[] {
    return this.batches.filter((b) => b.drugId === drugId);
  }

  public getBatchesByState(state: BatchLifecycleState): PharmacyBatchItem[] {
    return this.batches.filter((b) => b.batchStatus === state);
  }

  public getBatchesByStorageZone(zone: string): PharmacyBatchItem[] {
    return this.batches.filter((b) => b.storageZone === zone);
  }

  public getBatchKPIs() {
    const totalBatches = this.batches.length;
    const availableCount = this.batches.filter((b) => b.batchStatus === 'available').length;
    const quarantinedCount = this.batches.filter((b) => b.batchStatus === 'quarantined').length;
    const recalledCount = this.batches.filter((b) => b.batchStatus === 'recalled').length;
    const expiredCount = this.batches.filter((b) => b.batchStatus === 'expired').length;
    const damagedCount = this.batches.filter((b) => b.batchStatus === 'damaged').length;
    const returnedCount = this.batches.filter((b) => b.batchStatus === 'returned').length;
    const destroyedCount = this.batches.filter((b) => b.batchStatus === 'destroyed').length;

    const totalValuationUgx = this.batches.reduce((sum, b) => sum + (b.quantityAvailable * b.sellingPriceUgx), 0);
    const quarantinedValuationUgx = this.batches.reduce((sum, b) => sum + (b.quantityQuarantined * b.purchasePriceUgx), 0);
    const damagedValuationUgx = this.batches.reduce((sum, b) => sum + (b.quantityDamaged * b.purchasePriceUgx), 0);

    return {
      totalBatches,
      availableCount,
      quarantinedCount,
      recalledCount,
      expiredCount,
      damagedCount,
      returnedCount,
      destroyedCount,
      totalValuationUgx,
      quarantinedValuationUgx,
      damagedValuationUgx,
    };
  }

  public transitionBatchState(
    batchId: string,
    newState: BatchLifecycleState,
    params: {
      reason: string;
      performedBy: string;
      witnessName?: string;
      regulatoryRef?: string;
      quantity?: number;
      newStorageLocation?: string;
      newRecallStatus?: BatchRecallStatus;
    }
  ): PharmacyBatchItem {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public initiateRecall(
    batchId: string,
    recallData: {
      reason: string;
      authority: string;
      referenceNumber: string;
      initiatedBy: string;
      witnessName?: string;
    }
  ): PharmacyBatchItem {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public dispatchRecallAlerts(batchId: string): number {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public logBatchAudit(entry: Omit<BatchAuditTrailEntry, 'id' | 'createdAt'>): BatchAuditTrailEntry {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public getBatchAuditTrail(batchId?: string): BatchAuditTrailEntry[] {
    if (batchId) {
      return this.auditTrail.filter((a) => a.batchId === batchId || a.batchNumber === batchId);
    }
    return [...this.auditTrail];
  }

  public getRecallPatientLedger(batchId?: string): RecallPatientEntry[] {
    if (batchId) {
      return this.recallPatients.filter((p) => p.batchId === batchId || p.batchNumber === batchId);
    }
    return [...this.recallPatients];
  }

  public createBatch(batchData: Omit<PharmacyBatchItem, 'id' | 'createdAt' | 'updatedAt'>): PharmacyBatchItem {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  public updateBatch(id: string, updates: Partial<PharmacyBatchItem>): PharmacyBatchItem {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}
}

export const batchManagementService = new BatchManagementService();
