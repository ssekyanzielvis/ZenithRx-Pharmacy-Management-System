/**
 * useCustomerProfiles.ts — ZenithRx Patient Profiles & WhatsApp Refill Engine Hook
 * Clean Architecture: Application Layer
 * Manages patient demographics, chronic medication cadence tracking, refill due alerts,
 * customer loyalty point accrual, and 1-click WhatsApp refill dispatch.
 */

import { useState, useMemo, useCallback, useEffect } from 'react';
import { CustomerProfile } from '../types';

export interface UseCustomerProfilesProps {
  initialCustomers: CustomerProfile[];
  pharmacyName?: string;
  pharmacyPhone?: string;
  onAddCustomer?: (customer: CustomerProfile) => Promise<void>;
  onUpdateCustomer?: (customer: CustomerProfile) => Promise<CustomerProfile>;
}

export function useCustomerProfiles({
  initialCustomers,
  pharmacyName = 'ZenithRx Pharmacy',
  pharmacyPhone = '+256 774 607782',
  onAddCustomer,
  onUpdateCustomer,
}: UseCustomerProfilesProps) {
  const [customers, setCustomers] = useState<CustomerProfile[]>(initialCustomers);
  useEffect(()=>{setCustomers(initialCustomers);},[initialCustomers]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    initialCustomers[0]?.id || ''
  );
  const [writeError,setWriteError]=useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'refillsDue' | 'chronic' | 'loyalty'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddMedModal, setShowAddMedModal] = useState(false);
  const [lastDispatchedInfo, setLastDispatchedInfo] = useState<{
    customerName: string;
    phone: string;
    drugName: string;
  } | null>(null);

  // Selected customer object
  const selectedCustomer = useMemo(() => {
    return customers.find((c) => c.id === selectedCustomerId) || customers[0] || null;
  }, [customers, selectedCustomerId]);

  // ─── Filtered Customers ───────────────────────────────────────────────────
  const filteredCustomers = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return customers.filter((customer) => {
      const matchesSearch =
        customer.name.toLowerCase().includes(q) ||
        customer.phone.includes(q) ||
        customer.email.toLowerCase().includes(q) ||
        customer.chronicConditions.some((c) => c.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (activeFilter === 'refillsDue') {
        return (
          customer.chronicMedications &&
          customer.chronicMedications.some((m) => m.status === 'Due')
        );
      }

      if (activeFilter === 'chronic') {
        return customer.chronicConditions.length > 0;
      }

      if (activeFilter === 'loyalty') {
        return (customer.loyaltyPoints || 0) > 200;
      }

      return true;
    });
  }, [customers, searchTerm, activeFilter]);

  // ─── Summary Statistics ───────────────────────────────────────────────────
  const stats = useMemo(() => {
    const totalPatients = customers.length;
    const totalChronicPatients = customers.filter((c) => c.chronicConditions.length > 0).length;
    const refillsDueCount = customers.filter((c) =>
      c.chronicMedications?.some((m) => m.status === 'Due')
    ).length;
    const totalLoyaltyPoints = customers.reduce((sum, c) => sum + (c.loyaltyPoints || 0), 0);

    return {
      totalPatients,
      totalChronicPatients,
      refillsDueCount,
      totalLoyaltyPoints,
    };
  }, [customers]);

  // ─── WhatsApp Refill Link Generator ────────────────────────────────────────
  const generateWhatsAppLink = useCallback(
    (customer: CustomerProfile, drugName?: string, nextRefillDate?: string, quantity?: number, posology?: string) => {
      const cleanPhone = customer.phone.replace(/[^0-9]/g, '');
      const medicationText = drugName ? `*${drugName}*` : 'your routine prescription refill';
      
      let countdownNotice = '🔔 Your routine medication supply is reaching its estimated depletion date.';
      if (nextRefillDate) {
        const today = new Date();
        const target = new Date(nextRefillDate);
        const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays < 0) {
          countdownNotice = `⚠️ *Alert:* Your routine supply ran out *${Math.abs(diffDays)} days ago*. To prevent missed doses, please refill immediately.`;
        } else if (diffDays === 0) {
          countdownNotice = `🔔 *Alert:* Your supply *runs out today* (${nextRefillDate}).`;
        } else if (diffDays === 1) {
          countdownNotice = `🔔 *Refill Notice:* Your supply *runs out tomorrow* (1 day remaining).`;
        } else {
          countdownNotice = `🔔 *Refill Notice:* *Refill due in ${diffDays} days* (Estimated Depletion: *${nextRefillDate}*).`;
        }
      }

      const message =
        `Hello *${customer.name}*! 👋\n\n` +
        `This is *${pharmacyName}* with your precision refill reminder regarding ${medicationText}.\n\n` +
        `${countdownNotice}\n\n` +
        (posology ? `📋 *Prescribed Posology:* ${posology}\n` : '') +
        (quantity ? `📦 *Original Pack Dispensed:* ${quantity} units\n` : '') +
        `⭐ *Loyalty Balance:* You have *${customer.loyaltyPoints || 0} ZenithPoints* available for instant discounts!\n\n` +
        `Reply *REFILL* to reserve for fast-track pharmacy pickup or confirm doorstep courier delivery.\n\n` +
        `📞 Call/WhatsApp us directly at ${pharmacyPhone} for any pharmacist counseling.`;

      return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    },
    [pharmacyName, pharmacyPhone]
  );

  // ─── Trigger WhatsApp Refill Dispatch ─────────────────────────────────────
  const handleDispatchWhatsAppRefill = useCallback(
    (customer: CustomerProfile, drugName?: string, nextRefillDate?: string) => {
      const link = generateWhatsAppLink(customer, drugName, nextRefillDate);
      window.open(link, '_blank');

      setLastDispatchedInfo({
        customerName: customer.name,
        phone: customer.phone,
        drugName: drugName || 'Routine Regimen',
      });

      setTimeout(() => setLastDispatchedInfo(null), 5000);
    },
    [generateWhatsAppLink]
  );

  // ─── Mark Medication as Refilled ──────────────────────────────────────────
  const handleMarkMedicationRefilled=useCallback((_customerId:string,_drugName:string)=>{
    setWriteError('Complete a refill through verified prescription dispensing. This action cannot confirm stock movement or award purchase points.');
  },[]);

  // ─── Add New Chronic Medication to Patient ─────────────────────────────────
  const handleAddChronicMedication=useCallback(async(customerId:string,medication:{drugName:string;dosage:string;frequency:string;daysSupply:number})=>{
    const customer=customers.find(c=>c.id===customerId);if(!customer)throw new Error('Patient is not loaded.');
    if(!Number.isInteger(medication.daysSupply)||medication.daysSupply<=0)throw new Error('Positive days supply required.');
    const nextDate=new Date();nextDate.setDate(nextDate.getDate()+medication.daysSupply);
    if(!onUpdateCustomer)throw new Error('Patient persistence is unavailable.');
    const saved=await onUpdateCustomer({...customer,chronicMedications:[...(customer.chronicMedications||[]),{...medication,nextRefillDate:nextDate.toISOString().split('T')[0],status:'Upcoming'}]});
    setCustomers(prev=>prev.map(c=>c.id===saved.id?saved:c));setShowAddMedModal(false);
  },[customers,onUpdateCustomer]);

  // ─── Add New Patient Profile ───────────────────────────────────────────────
  const handleCreateCustomer = useCallback(
    async (newCust: CustomerProfile) => {
      if (!onAddCustomer)throw new Error('Patient persistence is unavailable.');
      await onAddCustomer(newCust);
      setShowAddModal(false);
    },
    [onAddCustomer]
  );

  return {
    writeError,
    customers,
    selectedCustomer,
    setSelectedCustomerId,
    filteredCustomers,
    searchTerm,
    setSearchTerm,
    activeFilter,
    setActiveFilter,
    stats,
    showAddModal,
    setShowAddModal,
    showAddMedModal,
    setShowAddMedModal,
    lastDispatchedInfo,
    generateWhatsAppLink,
    handleDispatchWhatsAppRefill,
    handleMarkMedicationRefilled,
    handleAddChronicMedication,
    handleCreateCustomer,
  };
}
