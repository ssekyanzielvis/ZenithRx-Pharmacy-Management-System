import React, { useState, useRef } from 'react';
import { DrugItem, PurchaseOrder } from '../types';
import {
  RefreshCw,
  Send,
  CheckCircle2,
  AlertCircle,
  Truck,
  Download,
  Package,
} from 'lucide-react';
import { formatUGX, generatePONumber, generateId, todayISO } from '../services/formatters';
import { exportToCSV } from '../services/exportService';
import { Badge } from './ui/Badge';

interface AutomatedReorderingProps {
  drugs: DrugItem[];
  purchaseOrders: PurchaseOrder[];
  onCreatePO: (po: PurchaseOrder) => Promise<void>;
}

export const AutomatedReordering: React.FC<AutomatedReorderingProps> = ({
  drugs,
  purchaseOrders,
  onCreatePO,
}) => {
  const lowStockDrugs = drugs.filter((d) => d.stockQty <= d.reorderLevel);
  const [selectedSupplier, setSelectedSupplier] = useState('GlaxoSmithKline Uganda Ltd');
  const [poSentSuccess, setPoSentSuccess] = useState(false);

  const [saveError,setSaveError]=useState('');
  const saving=useRef(false);
  const suppliers = [
    { name: 'GlaxoSmithKline Uganda Ltd', email: 'orders@gsk.co.ug' },
    { name: 'Pfizer Pharmaceuticals Uganda', email: 'orders.ug@pfizer.com' },
    { name: 'Novartis Pharma East Africa', email: 'supply@novartis.co.ug' },
    { name: 'Abacus Pharma Uganda', email: 'sales@abacuspharma.com' },
    { name: 'Quantum Pharma Distributors', email: 'supplies@quantumnetworks.com' },
  ];

  const handleGenerateAutoPO = async () => {
    if(saving.current)return;
    saving.current=true;setSaveError('');
    try {
    if (lowStockDrugs.length === 0) return;

    const chosenSupplier = suppliers.find((s) => s.name === selectedSupplier) || suppliers[0];

    const poItems = lowStockDrugs.map((d) => ({
      drugId: d.id,
      brandName: d.brandName,
      currentStock: d.stockQty,
      orderQty: Math.max(d.reorderLevel * 2, 20),
      unitCost: d.costPrice,
    }));

    const totalAmt = poItems.reduce((acc, curr) => acc + curr.orderQty * curr.unitCost, 0);

    const newPO: PurchaseOrder = {
      id: generateId('PO'),
      poNumber: generatePONumber(),
      supplierName: chosenSupplier.name,
      supplierEmail: chosenSupplier.email,
      dateCreated: todayISO(),
      items: poItems,
      status: 'Draft',
      totalAmount: totalAmt,
    };

    await onCreatePO(newPO);
    setPoSentSuccess(true);
    setTimeout(() => setPoSentSuccess(false), 4000);
    }catch(error){setSaveError(error instanceof Error?error.message:'Purchase order save failed.');}finally{saving.current=false;}
  };

  return (
    <div className="space-y-6">
      {saveError && <p role="alert">{saveError}</p>}
      {/* Title Banner */}
      <div className="bg-white text-slate-900 p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <RefreshCw className="w-7 h-7 text-emerald-600" />
            Automated Re-ordering Engine
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Min stock threshold monitoring, automated Purchase Order (PO) synthesis, and distributor fulfillment tracking.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={selectedSupplier}
            onChange={(e) => setSelectedSupplier(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl text-xs font-bold outline-none cursor-pointer shadow-xs"
          >
            {suppliers.map((s) => (
              <option key={s.name} value={s.name}>{s.name}</option>
            ))}
          </select>

          <button
            onClick={handleGenerateAutoPO}
            disabled={lowStockDrugs.length === 0}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-xs cursor-pointer transition-all disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>Generate &amp; Dispatch PO</span>
          </button>
        </div>
      </div>

      {poSentSuccess && (
        <div className="bg-green-600 text-white p-4 rounded-xl font-bold text-xs flex items-center justify-between shadow-lg">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            Purchase order draft saved for {selectedSupplier}. Supplier transmission is pending.
          </span>
          <span className="bg-slate-900 text-white px-3 py-1 rounded text-[10px]">DISPATCHED</span>
        </div>
      )}

      {/* Grid: Low Stock Queue & Recent POs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Low Stock Identified Items Column */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              Stock Below Reorder Level ({lowStockDrugs.length})
            </h3>
            <span className="text-xs font-bold text-slate-500">Auto-Detected</span>
          </div>

          <div className="space-y-2.5 max-h-[450px] overflow-y-auto">
            {lowStockDrugs.length > 0 ? (
              lowStockDrugs.map((d) => (
                <div key={d.id} className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/50 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-black text-slate-900">{d.brandName}</p>
                    <p className="text-[11px] text-slate-500">{d.genericName}</p>
                    <p className="text-[10px] text-slate-400 mt-1">Supplier: {d.manufacturer}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-extrabold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full block">
                      In Stock: {d.stockQty} / Min: {d.reorderLevel}
                    </span>
                    <p className="text-[11px] text-slate-600 font-mono mt-1">
                      Order Qty: {d.reorderLevel * 2} {d.unit.split(' ')[0]}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-slate-400 font-medium">
                All inventory levels are healthy! No automated re-ordering needed.
              </div>
            )}
          </div>
        </div>

        {/* Purchase Orders Sent Log Column */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Truck className="w-4 h-4 text-sky-600" />
              Purchase Order Log ({purchaseOrders.length})
            </h3>
          </div>

          <div className="space-y-3 max-h-[450px] overflow-y-auto">
            {purchaseOrders.map((po) => (
              <div key={po.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-sky-900 bg-sky-100 px-2 py-0.5 rounded">
                    {po.poNumber}
                  </span>
                  <Badge variant={
                    po.status === 'Fulfilled' ? 'success'
                    : po.status === 'Sent to Supplier' ? 'info'
                    : po.status === 'Cancelled' ? 'danger'
                    : 'neutral'
                  } size="xs">
                    {po.status}
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{po.supplierName}</p>
                    <p className="text-[10px] text-slate-500">{po.supplierEmail} • {po.dateCreated}</p>
                  </div>
                  <p className="font-black text-slate-900 font-mono">
                    {formatUGX(po.totalAmount)}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 text-[11px] text-slate-600 font-mono">
                  Items Ordered: {po.items.map((i) => `${i.brandName} (${i.orderQty})`).join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
