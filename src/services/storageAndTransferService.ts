/** Legacy simulation entry points are retired. Canonical stock commands are exported below. */
export {loadStockSnapshot,stockCommand} from './stockControlService';
import { supabase } from '../lib/supabase';
import {
  PharmacyBranch,
  BranchStorageLocation,
  StorageShelfBin,
  BatchBinAllocation,
  StockTransferRequest,
  StockTransferItem,
} from '../types/storageAndTransferTypes';

const MOCK_BRANCHES: PharmacyBranch[] = [];

const MOCK_LOCATIONS: BranchStorageLocation[] = [];

const MOCK_BINS: StorageShelfBin[] = [];

const MOCK_TRANSFERS: StockTransferRequest[] = [];

export class StorageAndTransferService {
  /**
   * Fetch All Pharmacy Branches
   */
  static async getBranches(): Promise<PharmacyBranch[]> {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  /**
   * Fetch Storage Locations for a Branch
   */
  static async getStorageLocations(branchId: string = 'br-001'): Promise<BranchStorageLocation[]> {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  /**
   * Fetch Shelves & Bins with Batch Allocations
   */
  static async getBins(locationId?: string): Promise<StorageShelfBin[]> {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  /**
   * Fetch Inter-Branch Stock Transfers
   */
  static async getStockTransfers(): Promise<StockTransferRequest[]> {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  /**
   * Create New Stock Transfer Request (STR)
   */
  static async createTransferRequest(params: {
    sourceBranchId: string;
    destinationBranchId: string;
    priority: 'URGENT_STOCKOUT' | 'NORMAL' | 'ROUTINE_REPLENISHMENT';
    reason: string;
    requesterName: string;
    items: Array<{
      medicineId: string;
      medicineName: string;
      requestedQuantity: number;
    }>;
  }): Promise<StockTransferRequest> {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  /**
   * Dispatch Transfer
   */
  static async dispatchTransfer(
    transferId: string,
    sealNumber: string,
    courierName: string,
    trackingCode: string,
    tempAtDispatch?: number
  ): Promise<boolean> {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}

  /**
   * Receive & Restock Transfer
   */
  static async receiveTransfer(
    transferId: string,
    receiverName: string,
    destBinCode: string,
    tempAtReceipt?: number
  ): Promise<boolean> {throw new Error('This legacy stock interface is retired. Use Inventory lots and stock control for a durable reviewed operation.');}
}
