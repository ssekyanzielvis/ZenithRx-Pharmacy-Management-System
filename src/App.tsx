import {useScreenNavigation} from './hooks/useScreenNavigation';
import {BackButton} from './components/ui/BackButton';
import {StockControlWorkspace} from './components/StockControlWorkspace';
import {commitIntent} from './services/durableOperations';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ModuleTab,
  DrugItem,
  Prescription,
  CustomerProfile,
  PurchaseOrder,
  POSTransaction,
  ClientSubscription,
} from './types';
import {
  INITIAL_DRUGS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_CUSTOMERS,
  INITIAL_INSURANCE_PROVIDERS,
  INITIAL_POS_TRANSACTIONS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_CLIENT_SUBSCRIPTIONS,
} from './data/mockData';
import { applyPackageTierToClient } from './lib/packageTierRules';

// ─── Repositories ─────────────────────────────────────────────────────────────
import { getAllDrugs, addDrug, updateDrug }             from './repositories/drugRepository';
import { getAllPrescriptions, createPrescription }     from './repositories/prescriptionRepository';
import { getAllCustomers, upsertCustomer, updateCustomer }         from './repositories/customerRepository';
import { getTransactions, insertTransaction } from './repositories/posRepository';
import { getAllPurchaseOrders, createPurchaseOrder } from './repositories/purchaseOrderRepository';
import { getAllInsuranceProviders }from './repositories/insuranceRepository';
import { logAuditEvent }          from './repositories/auditRepository';

// ─── Auth ─────────────────────────────────────────────────────────────────────
import { useAuth }   from './hooks/useAuth';
import { LoginPage } from './components/auth/LoginPage';
import { AdminLoginPage } from './components/auth/AdminLoginPage';
import { LandingPage } from './components/LandingPage';
import { SubscriptionPage } from './components/auth/SubscriptionPage';
import { AcceptCollaboratorInvitePage } from './components/auth/AcceptCollaboratorInvitePage';

// ─── Components ───────────────────────────────────────────────────────────────
import { ArrowLeft, LayoutDashboard } from 'lucide-react';
import { Header }                from './components/Header';
import { Sidebar }               from './components/Sidebar';
import { MainRoleDashboard }     from './components/MainRoleDashboard';
import { PromoBannerView }       from './components/PromoBannerView';

const getTabLabel = (tab: ModuleTab): string => {
  switch (tab) {
    case 'overview': return 'Main Dashboard';
    case 'pos': return 'Point of Sale';
    case 'prescriptions': return 'Prescriptions & Dispensing';
    case 'dispensingRegister': return 'NDA Dispensing Register';
    case 'prescriptionSubstitutions': return 'Generic Substitutions';
    case 'pharmacistInterventions': return 'Pharmacist Interventions';
    case 'adrReporting': return 'ADR & Pharmacovigilance';
    case 'inventory': return 'Stock Inventory';
    case 'batchManagement': return 'Batch Management & FEFO';
    case 'expiry': return 'Expiry Alerts';
    case 'reordering': return 'Automated Reordering';
    case 'stockReconciliation': return 'Stock Reconciliation';
    case 'returnsManagement': return 'Returns Management';
    case 'medicineRecall': return 'Medicine Recall & Quarantine';
    case 'storageAndTransfers': return 'Storage & Stock Transfers';
    case 'supplierManagement': return 'Supplier Directory';
    case 'customers': return 'Customer Profiles';
    case 'onlineOrders': return 'Online Orders Queue';
    case 'procureToPay': return 'Procure-to-Pay (P2P)';
    case 'invoiceReconciliation': return 'Invoice 3-Way Reconciliation';
    case 'financialAccounting': return 'Financial Accounting & P&L';
    case 'reports': return 'Sales & Revenue Reports';
    case 'insurance': return 'Insurance Schemes';
    case 'collaborators': return 'Staff & Collaborators';
    case 'ownerDashboard': return 'Owner Executive Cockpit';
    case 'adminControlPlane': return 'Superuser Control Plane';
    case 'adminInviteCollaborator': return 'Invite Delegated Collaborator';
    case 'adminDelegated': return 'Delegated Collaborators';
    case 'adminExecutive': return 'Executive Cockpit';
    case 'adminPolicies': return 'Global Policy Engine';
    case 'adminDualControl': return 'Dual-Control 4-Eyes Queue';
    case 'adminIncidents': return 'Security Incidents';
    case 'adminMatrix': return 'Tenant Feature Matrix';
    case 'adminUsers': return 'Branch Staff Accounts';
    case 'adminBilling': return 'Package & Billing Control';
    case 'adminRegister': return 'Register Pharmacy Tenant';
    case 'adminPharmacyRegistry': return 'Subscribed Pharmacies';
    case 'adminCapacity': return 'System Capacity & Upgrades';
    case 'adminMessagingHub': return 'Multi-Tenant Messaging Hub';
    case 'adminRevenueLedger': return 'Revenue & SaaS Ledger';
    case 'adminQuantumWorkbench': return 'Quantum Systems Workbench';
    case 'securityHardening': return 'Security & SIEM Radar';
    case 'backupDisasterRecovery': return 'Backup & Disaster Recovery';
    case 'dataPrivacy': return 'Data Privacy & PHI';
    case 'audit': return 'System Audit Logs';
    case 'adminConsultation': return 'Teleconsultation Hub';
    case 'adminAdherenceRefill': return 'Adherence Refill Tracker';
    case 'adminOrdersDelivery': return 'Delivery Logistics Hub';
    case 'pharmacyServices': return 'Pharmacy Services';
    case 'customerSupport': return 'Customer Support Desk';
    case 'adminNotifications': return 'Notification Center';
    default: return String(tab);
  }
};
import { PrescriptionProcessing }from './components/PrescriptionProcessing';
import { StockInventory }        from './components/StockInventory';
import { CustomerProfiles }      from './components/CustomerProfiles';
import { PointOfSale }           from './components/PointOfSale';
import { SalesReports }          from './components/SalesReports';
import { InsuranceSchemes }      from './components/InsuranceSchemes';
import { AdminPackages }         from './components/AdminPackages';
import { AuditLogViewer }        from './components/AuditLogViewer';
import { CollaboratorManagement }from './components/CollaboratorManagement';
import { SystemHealthDashboard } from './components/SystemHealthDashboard';
import { FinancialReconciliationView } from './components/FinancialReconciliationView';
import { NdaRegistryViewer }    from './components/NdaRegistryViewer';
import { MultiTenantDashboard } from './components/MultiTenantDashboard';
import { ExportArchiveModal }    from './components/ExportArchiveModal';
import { BarcodeScannerModal }   from './components/BarcodeScannerModal';
import { AICounselingModal }     from './components/AICounselingModal';
import { PharmacyFeedbackModal } from './components/PharmacyFeedbackModal';
import { PlanEnforcementGuard }   from './components/PlanEnforcementGuard';
import { RoleAccessGuard }        from './components/RoleAccessGuard';
import { DispensingRegister }     from './components/DispensingRegister';
import { AdrReportingModule }     from './components/AdrReportingModule';
import { SupplierManagement }     from './components/SupplierManagement';
import { DeliveryLogisticsModule }from './components/DeliveryLogisticsModule';
import { AdherenceRefillTracker } from './components/AdherenceRefillTracker';
import { TeleconsultationHub }    from './components/TeleconsultationHub';
import { AdminExecutiveCockpit }  from './components/admin/AdminExecutiveCockpit';
import { AdminPoliciesPanel }     from './components/admin/AdminPoliciesPanel';
import { AdminDualControl }       from './components/admin/AdminDualControl';
import { AdminControlPlane }      from './components/AdminControlPlane';
import { InviteCollaboratorPage }  from './components/admin/InviteCollaboratorPage';
import { AdminIncidentResponse }  from './components/admin/AdminIncidentResponse';
import { AdminAccessMatrix }      from './components/admin/AdminAccessMatrix';
import { AdminPharmacistVerification } from './components/admin/AdminPharmacistVerification';
import { AdminMedicineSafetyCatalogue }from './components/admin/AdminMedicineSafetyCatalogue';
import { AdminHealthEducationCMS }from './components/admin/AdminHealthEducationCMS';
import { AdminPrescriptionOCRQueue }  from './components/admin/AdminPrescriptionOCRQueue';
import { PharmacyOwnerDashboard } from './components/owner/PharmacyOwnerDashboard';
import { PharmacyServiceCatalogueConsole } from './components/owner/PharmacyServiceCatalogueConsole';
import { CustomerSupportDeskConsole } from './components/CustomerSupportDeskConsole';
import { NotificationCenterConsole } from './components/NotificationCenterConsole';
import { StockForecastingAndReservationsConsole } from './components/StockForecastingAndReservationsConsole';
import { PatientOnlineOrdersQueue } from './components/PatientOnlineOrdersQueue';
import { ReturnsManagementConsole } from './components/ReturnsManagementConsole';
import { PharmacistInterventionConsole } from './components/PharmacistInterventionConsole';
import { InvoiceReconciliationConsole } from './components/InvoiceReconciliationConsole';
import { FinancialAccountingConsole } from './components/FinancialAccountingConsole';
import { BackupDisasterRecoveryConsole } from './components/BackupDisasterRecoveryConsole';
import { SecurityHardeningConsole } from './components/SecurityHardeningConsole';
import { DataPrivacyConsole } from './components/DataPrivacyConsole';
import { PrescriptionSubstitutionConsole } from './components/PrescriptionSubstitutionConsole';

export default function App() {
  const auth = useAuth();

  const getInitialTab = (): ModuleTab => {
    const hash = (typeof window !== 'undefined' ? window.location.hash : '').toLowerCase();
    const pathname = (typeof window !== 'undefined' ? window.location.pathname : '').toLowerCase();
    const path = (pathname + hash).toLowerCase();

    // Priority 1: Direct action hashes
    if (hash.includes('invite-collaborator') || hash.includes('invitecollaborator') || path.includes('admininvitecollaborator')) return 'adminInviteCollaborator';
    if (hash.includes('accept-invite') || hash.includes('token=inv-')) return 'adminDelegated';

    // Priority 2: Specific Admin modules
    if (path.includes('adminquantumworkbench') || path.includes('quantum')) return 'adminQuantumWorkbench';
    if (path.includes('adminpharmacyregistry')) return 'adminPharmacyRegistry';
    if (path.includes('admincapacity')) return 'adminCapacity';
    if (path.includes('adminmessaginghub')) return 'adminMessagingHub';
    if (path.includes('adminrevenueledger') || path.includes('revenue')) return 'adminRevenueLedger';
    if (path.includes('adminexecutive')) return 'adminExecutive';
    if (path.includes('adminpolicies')) return 'adminPolicies';
    if (path.includes('admindelegated')) return 'adminDelegated';
    if (path.includes('admindualcontrol')) return 'adminDualControl';
    if (path.includes('adminincidents')) return 'adminIncidents';
    if (path.includes('adminmatrix')) return 'adminMatrix';
    if (path.includes('admincontrolplane')) return 'adminControlPlane';
    if (path.includes('adminusers')) return 'adminUsers';
    if (path.includes('adminbilling')) return 'adminBilling';
    if (path.includes('adminregister')) return 'adminRegister';
    if (path.includes('adminfeedback')) return 'adminFeedback';
    if (path.includes('financialaccounting') || path.includes('accounting') || path.includes('pnl')) return 'financialAccounting';
    if (path.includes('backupdisasterrecovery') || path.includes('backup') || path.includes('disaster') || path.includes('recovery')) return 'backupDisasterRecovery';
    if (path.includes('securityhardening') || path.includes('mfa') || path.includes('security') || path.includes('siem') || path.includes('threats')) return 'securityHardening';
    if (path.includes('dataprivacy') || path.includes('privacy') || path.includes('consent') || path.includes('phi') || path.includes('retention')) return 'dataPrivacy';
    if (path.includes('prescriptionsubstitutions') || path.includes('substitutions') || path.includes('interchange')) return 'prescriptionSubstitutions';
    if (path.includes('storageandtransfers') || path.includes('transfers') || path.includes('bins') || path.includes('stocktransfer')) return 'storageAndTransfers';
    if (path.includes('invoicereconciliation') || path.includes('3waymatch') || path.includes('invoicematching')) return 'invoiceReconciliation';
    if (path.includes('procuretopay') || path.includes('p2p') || path.includes('procurement')) return 'procureToPay';
    if (path.includes('pharmacistinterventions') || path.includes('interventions') || path.includes('clinicalinterventions')) return 'pharmacistInterventions';
    if (path.includes('medicinerecall') || path.includes('recall')) return 'medicineRecall';
    if (path.includes('returnsmanagement') || path.includes('returns')) return 'returnsManagement';
    if (path.includes('stockreconciliation') || path.includes('stocktake') || path.includes('stockadjustment')) return 'stockReconciliation';
    if (path.includes('batchmanagement') || path.includes('batches')) return 'batchManagement';
    if (path.includes('admin')) return 'adminControlPlane';
    if (path.includes('tenancy')) return 'tenancy';
    if (path.includes('pos')) return 'pos';
    if (path.includes('inventory')) return 'inventory';
    if (path.includes('expiry')) return 'expiry';
    if (path.includes('customers')) return 'customers';
    if (path.includes('reordering')) return 'reordering';
    if (path.includes('reports')) return 'reports';
    if (path.includes('insurance')) return 'insurance';
    if (path.includes('audit')) return 'audit';
    if (path.includes('collaborators') || path.includes('staff')) return 'collaborators';
    if (path.includes('health')) return 'health';
    if (path.includes('nda')) return 'nda';
    return 'overview';
  };

  const {screen:activeTab,navigate:setActiveTab,back:goBack} = useScreenNavigation<ModuleTab>('pharmacy',getInitialTab,'overview',tab=>`/${tab}`);
  const [showLanding, setShowLanding]     = useState<boolean>(() => {
    const p = (window.location.pathname + window.location.hash + window.location.search).toLowerCase();
    if (p.includes('app') || p.includes('accept-invite') || p.includes('auth/confirm') || p.includes('token=') || p.includes('invite') || p.includes('admin')) return false;
    return true;
  });
  const [showPromoFlyer, setShowPromoFlyer] = useState<boolean>(false);
  const [dataLoading, setDataLoading]     = useState(false);
  const [isR2ArchiveOpen, setIsR2ArchiveOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen]     = useState(true);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);

  const handleTabChange = (tab: ModuleTab) => {
    setActiveTab(tab);
    setShowPromoFlyer(false);
  };
  const handleGoBack = () => {setShowPromoFlyer(false);goBack();};

  // ─── Active client (Admin context) ──────────────────────────────────────────
  const [activeClient, setActiveClient] = useState<ClientSubscription>(
    INITIAL_CLIENT_SUBSCRIPTIONS[0]
  );

  // ─── App Data State — seeded with mock, overwritten by real data ──────────
  const [drugs,             setDrugs]             = useState<DrugItem[]>([]);
  const [prescriptions,     setPrescriptions]     = useState<Prescription[]>([]);
  const [customers,         setCustomers]         = useState<CustomerProfile[]>([]);
  const [insuranceProviders,setInsuranceProviders]= useState<typeof INITIAL_INSURANCE_PROVIDERS>([]);
  const [posTransactions,   setPosTransactions]   = useState<POSTransaction[]>([]);
  const [purchaseOrders,    setPurchaseOrders]    = useState<PurchaseOrder[]>([]);

  // ─── Modal States ────────────────────────────────────────────────────────────
  const [isBarcodeOpen, setIsBarcodeOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  useEffect(() => {
    document.title = 'ZenithRx Pharmacy Management System';

    const handleLocationChange = () => {
      const p = (window.location.pathname + window.location.hash + window.location.search).toLowerCase();
      if (p.includes('invite') || p.includes('admin') || p.includes('app') || p.includes('auth/confirm') || p.includes('accept-invite')) {
        setShowLanding(false);
      }

    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // ─── Load real data from Supabase once the user is authenticated ─────────
  const [dataError,setDataError]=useState<string|null>(null);
  const dataGeneration=useRef(0);
  const loadData = useCallback(async (tenantId: string) => {
    const generation=++dataGeneration.current;
    setDataLoading(true);setDataError(null);
    try {
      const [
        dbDrugs,
        dbPrescriptions,
        dbCustomers,
        dbTransactions,
        dbPurchaseOrders,
        dbInsurance,
      ] = await Promise.allSettled([
        getAllDrugs(tenantId),
        getAllPrescriptions(tenantId),
        getAllCustomers(tenantId),
        getTransactions(tenantId, 200),
        getAllPurchaseOrders(tenantId),
        getAllInsuranceProviders(tenantId),
      ]);

      if(generation!==dataGeneration.current)return;
      const failures=[dbDrugs,dbPrescriptions,dbCustomers,dbTransactions,dbPurchaseOrders,dbInsurance].filter(r=>r.status==='rejected');
      if(failures.length) setDataError('Some records could not be loaded. Reconnect and reload before performing operations.');
      if (dbDrugs.status           === 'fulfilled') setDrugs(dbDrugs.value);
      if (dbPrescriptions.status   === 'fulfilled') setPrescriptions(dbPrescriptions.value);
      if (dbCustomers.status       === 'fulfilled') setCustomers(dbCustomers.value);
      if (dbTransactions.status    === 'fulfilled') setPosTransactions(dbTransactions.value);
      if (dbPurchaseOrders.status  === 'fulfilled') setPurchaseOrders(dbPurchaseOrders.value);
      if (dbInsurance.status       === 'fulfilled') setInsuranceProviders(dbInsurance.value);
    } catch (err) {
      setDataError('Database records could not be loaded.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    setDrugs([]);setPrescriptions([]);setCustomers([]);setPosTransactions([]);setPurchaseOrders([]);setInsuranceProviders([]);
    ++dataGeneration.current;
    if (auth.user?.tenantId) {
      void loadData(auth.user.tenantId);
    }
  }, [auth.user?.tenantId, loadData]);

  // ─── Computed badge counters ─────────────────────────────────────────────
  const lowStockCount  = drugs.filter(d => d.stockQty <= d.reorderLevel).length;
  const expiringCount  = drugs.filter(d => {
    const diff = new Date(d.expiryDate).getTime() - Date.now();
    return Math.ceil(diff / 86400000) <= 90;
  }).length;
  const pendingRxCount = prescriptions.filter(rx => rx.status === 'Pending').length;

  // ─── Handlers ────────────────────────────────────────────────────────────
  const handleSelectFeatureFromPoster = (tab: ModuleTab) => {
    setActiveTab(tab);
    setShowPromoFlyer(false);
  };

  const requireAccount=()=>{if(!auth.user?.tenantId)throw new Error('Verified pharmacy required');return auth.user;};
  const handleAddDrug=async(draft:DrugItem)=>{const u=requireAccount();const saved=await addDrug(draft,u.tenantId);setDrugs(prev=>[saved,...prev]);};
  const handleUpdateDrug=async(draft:DrugItem,reason?:string,expectedStock?:number)=>{requireAccount();const prior=drugs.find(d=>d.id===draft.id);const saved=await updateDrug(draft.id,draft,expectedStock??prior?.stockQty,undefined,reason);setDrugs(prev=>prev.map(d=>d.id===saved.id?saved:d));};
  const handleDispenseRx=async(id:string,reviewed?:Prescription)=>{
    const u=requireAccount();const rx=reviewed||prescriptions.find(r=>r.id===id);if(!rx)throw new Error('Prescription unavailable');
    await commitIntent('dispense',{prescriptionId:id,expectedRevision:(rx as any).revision,items:rx.medications.filter(m=>m.quantity>m.dispensedQty).map(m=>({drugId:m.drugId,quantity:m.quantity-m.dispensedQty}))},u.tenantId);
    await loadData(u.tenantId);
  };
  const handleAddPrescription=async(draft:Prescription)=>{const u=requireAccount();const saved=await createPrescription(draft,u.tenantId,u.id);setPrescriptions(prev=>[saved,...prev]);};
  const handleAddCustomer=async(draft:CustomerProfile)=>{const u=requireAccount();const saved=await upsertCustomer(draft,u.tenantId);setCustomers(prev=>[saved,...prev.filter(c=>c.id!==saved.id)]);};
  const handleUpdateCustomer=async(draft:CustomerProfile)=>{requireAccount();const saved=await updateCustomer(draft);setCustomers(prev=>prev.map(c=>c.id===saved.id?saved:c));return saved;};
  const handleCreatePO=async(draft:PurchaseOrder)=>{const u=requireAccount();const saved=await createPurchaseOrder(draft,u.tenantId,u.id);setPurchaseOrders(prev=>[saved,...prev]);};
  // Sale has already committed through the POS service. Refresh canonical state, never insert twice.
  const handleCompleteSale=async(_transaction:POSTransaction)=>{const u=requireAccount();await loadData(u.tenantId);};
  const handleApplyClearanceDiscount=async(id:string)=>{const drug=drugs.find(d=>d.id===id);if(drug)await handleUpdateDrug({...drug,sellingPrice:Math.round(drug.sellingPrice*0.7)});};
  const handleQuarantineStock=async(id:string)=>{const drug=drugs.find(d=>d.id===id);if(drug)await handleUpdateDrug({...drug,shelfLocation:'Quarantine Rack Q-01'});};

  // ─── Unauthenticated Landing & Auth Gate ─────────────────────────────────
  if (auth.loading) {
    return (
      <div className="min-h-screen bg-[#070F1C] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 mx-auto flex items-center justify-center shadow-lg shadow-sky-500/30 animate-pulse">
            <span className="text-white font-black text-xl">Rx</span>
          </div>
          <p className="text-sky-300/60 text-sm font-medium">Loading ZenithRx…</p>
        </div>
      </div>
    );
  }

  const confirmationSearch = new URLSearchParams(window.location.search);
  const confirmationHash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const confirmationErrorCode = confirmationSearch.get('error_code') || confirmationHash.get('error_code');
  const confirmationErrorDescription = confirmationSearch.get('error_description') || confirmationHash.get('error_description');
  const isAuthConfirmationRoute =
    window.location.pathname.toLowerCase().includes('/auth/confirm') ||
    Boolean(confirmationErrorCode || confirmationSearch.get('error') || confirmationHash.get('error'));
  const confirmationErrorMessage = confirmationErrorCode === 'otp_expired'
    ? 'This email confirmation link is invalid or has expired. Return to sign in, choose Verify email / resend confirmation, and use only the newest email.'
    : confirmationErrorDescription?.replace(/\+/g, ' ') || auth.error;
  const confirmationSucceeded = Boolean(auth.session?.user.email_confirmed_at && !confirmationErrorCode && !confirmationSearch.get('error') && !confirmationHash.get('error'));

  if (isAuthConfirmationRoute && !auth.user) {
    return (
      <main className="min-h-screen bg-[#070F1C] flex items-center justify-center p-4">
        <section className={`w-full max-w-lg rounded-3xl border bg-[#132032] p-7 text-center shadow-2xl ${confirmationSucceeded?'border-emerald-500/40':'border-rose-500/30'}`} aria-labelledby="confirmation-title">
          <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${confirmationSucceeded?'bg-emerald-500/15 text-emerald-300':'bg-rose-500/15 text-rose-300'}`} aria-hidden="true">{confirmationSucceeded?'✓':'!'}</div>
          <h1 id="confirmation-title" className="text-2xl font-black text-white">{confirmationSucceeded?'Email address verified':'Email confirmation was not completed'}</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {confirmationSucceeded
              ? 'Your email is confirmed. Your pharmacy registration is now pending platform administrator review. After approval, return to sign in with the same email and password.'
              : confirmationErrorMessage || 'No verified session was restored from this link. Your email may already be confirmed. Sign in with your email and password to continue; request another confirmation only if sign-in says your email is unverified.'}
          </p>
          <button type="button" onClick={() => { void auth.signOut().finally(()=>{window.history.replaceState({}, '', '/');window.location.reload();}); }} className="mt-6 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-400/40">
            Return to ZenithRx sign in
          </button>
        </section>
      </main>
    );
  }

  // ─── Dedicated Delegated Collaborator Invitation Acceptance Page ─────────
  const isAcceptingInviteRoute =
    window.location.pathname.toLowerCase().includes('accept-invite') ||
    window.location.hash.toLowerCase().includes('accept-invite') ||
    window.location.search.toLowerCase().includes('token=inv-') ||
    window.location.hash.toLowerCase().includes('token=inv-');

  if (isAcceptingInviteRoute) {
    return (
      <><div className="p-3"><BackButton onBack={handleGoBack}/></div><AcceptCollaboratorInvitePage
        onNavigateHome={() => {
          setActiveTab('overview',true);
        }}
        onNavigateLogin={() => {
          setActiveTab('adminControlPlane');
        }}
        onSuccessLaunch={() => {
          setActiveTab('adminControlPlane');
        }}
      /></>
    );
  }

  // ─── Direct Admin Route Gate (/admin) ────────────────────────────────────
  const isVisitingAdminRoute =
    activeTab.startsWith('admin') ||
    window.location.pathname.toLowerCase().includes('admin') ||
    window.location.hash.toLowerCase().includes('admin');

  if (isVisitingAdminRoute && (!auth.user || (!auth.user.isSuperAdmin && !auth.user.isPlatformAdmin))) {
    return (
      <><div className="p-3"><BackButton onBack={handleGoBack}/></div><AdminLoginPage
        auth={auth}
        onSuccess={() => {
          handleTabChange('adminControlPlane');
        }}
        onBackToStaff={() => {
          handleTabChange('overview');
        }}
      /></>
    );
  }

  if (!auth.user) {
    return (
      <><div className="p-3"><BackButton onBack={handleGoBack}/></div><LandingPage
        auth={auth}
        onOpenAdmin={() => handleTabChange('adminControlPlane')}
      /></>
    );
  }

  // ─── Pending Pharmacy Regulatory Approval Gate ─────────────────────────
  if (
    auth.user &&
    !auth.user.isSuperAdmin && !auth.user.isPlatformAdmin &&
    auth.user.pharmacyApprovalStatus &&
    auth.user.pharmacyApprovalStatus !== 'Approved'
  ) {
    return (
      <div className="min-h-screen bg-[#070F1C] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-[#132032] border border-amber-500/40 rounded-3xl p-6 sm:p-9 shadow-2xl text-left space-y-6">
          <BackButton onBack={handleGoBack}/>
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
              <span className="text-xl font-black">⏳</span>
            </div>
            <div>
              <span className="bg-amber-400/10 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-400/30 uppercase tracking-widest">
                Regulatory Review Pending
              </span>
              <h2 className="text-xl font-black text-white mt-0.5">
                NDA Premise Verification in Progress
              </h2>
            </div>
          </div>

          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <p>
              Your registered pharmacy entity{' '}
              <strong className="text-white font-bold">{auth.user.tenantName}</strong> (License{' '}
              <strong className="font-mono text-amber-300 font-bold">{auth.user.ndaLicenseNo || 'NDA Pending'}</strong>) has been successfully submitted and is under regulatory inspection by the{' '}
              <strong className="text-white">Platform System Administrator</strong>.
            </p>
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Supervising Pharmacist:</span>
                <span className="font-bold text-white">{auth.user.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">PSU Reg Number:</span>
                <span className="font-mono text-emerald-400 font-bold">{auth.user.psuRegNo || 'PSU Pending'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Subscribed Tier:</span>
                <span className="font-bold text-indigo-400">{auth.user.selectedTier || 'Professional'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Application Status:</span>
                <span className="font-bold text-amber-400">{auth.user.pharmacyApprovalStatus}</span>
              </div>
            </div>
            <p className="text-slate-400 text-[11px]">
              National Drug Authority (NDA) statutory regulations require verified administrative licensing before live retail dispensing, prescription verification, or inventory management can begin.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              onClick={() => {
                window.location.reload();
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <span>Refresh Verification Status</span>
            </button>
            <button
              onClick={auth.signOut}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Subscription Gate ───────────────────────────────────────────────────
  if (auth.user.subscriptionStatus !== 'active' && !auth.user.isSuperAdmin && !auth.user.isPlatformAdmin) {
    return <><div className="p-3"><BackButton onBack={handleGoBack}/></div><SubscriptionPage auth={auth}/></>;
  }

  // ─── Authenticated app shell ─────────────────────────────────────────────
  return (
    <div className="zr-page min-h-screen bg-[#F4F7FB] dark:bg-[#0B131F] text-slate-900 dark:text-slate-100 font-sans flex flex-col transition-colors duration-200">

      <a className="zr-skip" href="#main-content">Skip to main content</a>
      {/* Loading overlay during data fetch */}
      {dataError && <div role="alert" className="p-4 bg-red-50 text-red-800">{dataError}<button onClick={()=>auth.user?.tenantId && void loadData(auth.user.tenantId)}>Retry loading</button></div>}
      {dataLoading && (
        <div role="status" aria-label="Loading pharmacy records" className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-sky-900/50">
          <div className="h-full bg-sky-500 animate-pulse" style={{ width: '60%' }} />
        </div>
      )}

      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        showPromoFlyer={showPromoFlyer}
        setShowPromoFlyer={setShowPromoFlyer}
        clients={INITIAL_CLIENT_SUBSCRIPTIONS}
        activeClient={activeClient}
        setActiveClient={setActiveClient}
        lowStockCount={lowStockCount}
        expiringCount={expiringCount}
        pendingRxCount={pendingRxCount}
        onOpenAiCounseling={() => setIsAiModalOpen(true)}
        onOpenBarcodeScanner={() => setIsBarcodeOpen(true)}
        openR2Archive={() => setIsR2ArchiveOpen(true)}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        user={auth.user}
        onSignOut={auth.signOut}
      />

      {/* Main Layout Container with Left Sidebar */}
      <div className="flex flex-1 relative min-h-[calc(100vh-57px)]">
        {!showPromoFlyer && (
          <Sidebar
            activeTab={activeTab}
            setActiveTab={handleTabChange}
            lowStockCount={lowStockCount}
            expiringCount={expiringCount}
            pendingRxCount={pendingRxCount}
            isOpen={sidebarOpen}
            setIsOpen={setSidebarOpen}
            onOpenFeedbackModal={() => setIsFeedbackModalOpen(true)}
            user={auth.user}
            onSignOut={auth.signOut}
          />
        )}

        {/* Main View Area (Guaranteed at least 0.8cm lateral and vertical margin across all viewports) */}
        <main id="main-content" tabIndex={-1}
          className="zr-workspace flex-1 max-w-7xl w-full mx-auto min-w-0"
          style={{
            paddingLeft: 'var(--zr-space)',
            paddingRight: 'var(--zr-space)',
            paddingTop: 'var(--zr-space)',
            paddingBottom: 'var(--zr-space)',
          }}
        >
        {showPromoFlyer ? (
          <><div className="mb-4"><BackButton onBack={()=>setShowPromoFlyer(false)}/></div><PromoBannerView
            onSelectFeature={handleSelectFeatureFromPoster}
            openBarcodeScanner={() => setIsBarcodeOpen(true)}
            activeClient={activeClient}
            setActiveClient={setActiveClient}
            onOpenFeedbackModal={() => setIsFeedbackModalOpen(true)}
          /></>
        ) : (
          <div>
            {/* Back Button Navigation Bar on every subpage/module */}
            {(
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0D1A2A] border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 px-4 shadow-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BackButton onBack={handleGoBack}/>

                  <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1 hidden sm:block" />

                  {/* Breadcrumbs */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                    <button
                      onClick={() => handleTabChange('overview')}
                      className="hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <LayoutDashboard className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      <span className="hidden sm:inline">Dashboard</span>
                    </button>
                    <span>/</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 truncate">
                      {getTabLabel(activeTab)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleTabChange('overview')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Return to Main Dashboard"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="hidden sm:inline">Main Dashboard</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'overview' && (
              <MainRoleDashboard
                user={auth.user}
                activeClient={activeClient}
                clients={INITIAL_CLIENT_SUBSCRIPTIONS}
                onNavigateTab={handleTabChange}
                lowStockCount={lowStockCount}
                expiringCount={expiringCount}
                pendingRxCount={pendingRxCount}
                onOpenBarcodeScanner={() => setIsBarcodeOpen(true)}
                onOpenAiCounseling={() => setIsAiModalOpen(true)}
                onOpenFeedbackModal={() => setIsFeedbackModalOpen(true)}
              />
            )}

            {activeTab === 'prescriptions' && (
              <RoleAccessGuard user={auth.user} tab="prescriptions" onNavigateTab={handleTabChange}>
                <PrescriptionProcessing
                  prescriptions={prescriptions}
                  drugs={drugs}
                  tenantId={auth.user?.tenantId || activeClient.id}
                  onDispensePrescription={handleDispenseRx}
                  onAddPrescription={handleAddPrescription}
                  onRecordsChanged={()=>loadData(requireAccount().tenantId)}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'inventory' && (
              <RoleAccessGuard user={auth.user} tab="inventory" onNavigateTab={handleTabChange}>
                <StockInventory
                  drugs={drugs}
                  onAddDrug={handleAddDrug}
                  onUpdateDrug={handleUpdateDrug}
                  onManageBatches={()=>handleTabChange('batchManagement')}
                  openBarcodeScanner={() => setIsBarcodeOpen(true)}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'batchManagement' && (
              <RoleAccessGuard user={auth.user} tab="batchManagement" onNavigateTab={handleTabChange}>
                <StockControlWorkspace onChanged={loadData} />
              </RoleAccessGuard>
            )}

            {activeTab === 'stockReconciliation' && (
              <RoleAccessGuard user={auth.user} tab="stockReconciliation" onNavigateTab={handleTabChange}>
                <StockControlWorkspace onChanged={loadData} />
              </RoleAccessGuard>
            )}

            {activeTab === 'returnsManagement' && (
              <RoleAccessGuard user={auth.user} tab="returnsManagement" onNavigateTab={handleTabChange}>
                <ReturnsManagementConsole />
              </RoleAccessGuard>
            )}

            {activeTab === 'medicineRecall' && (
              <RoleAccessGuard user={auth.user} tab="medicineRecall" onNavigateTab={handleTabChange}>
                <StockControlWorkspace onChanged={loadData} />
              </RoleAccessGuard>
            )}

            {activeTab === 'expiry' && (
              <RoleAccessGuard user={auth.user} tab="expiry" onNavigateTab={handleTabChange}>
                <StockControlWorkspace onChanged={loadData} />
              </RoleAccessGuard>
            )}

            {activeTab === 'customers' && (
              <RoleAccessGuard user={auth.user} tab="customers" onNavigateTab={handleTabChange}>
                <CustomerProfiles
                  onUpdateCustomer={handleUpdateCustomer}
                  customers={customers}
                  onAddCustomer={handleAddCustomer}
                  pharmacyName={activeClient.clientName}
                  pharmacyPhone={activeClient.contactPhone}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'reordering' && (
              <RoleAccessGuard user={auth.user} tab="reordering" onNavigateTab={handleTabChange}>
                <StockControlWorkspace onChanged={loadData} />
              </RoleAccessGuard>
            )}

            {activeTab === 'stockForecasting' && (
              <RoleAccessGuard user={auth.user} tab="reordering" onNavigateTab={handleTabChange}>
                <StockForecastingAndReservationsConsole
                  tenantId={auth.user?.tenantId || activeClient.id}
                  onNavigateTab={handleTabChange}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'pos' && (
              <RoleAccessGuard user={auth.user} tab="pos" onNavigateTab={handleTabChange}>
                <PointOfSale
                  drugs={drugs}
                  prescriptions={prescriptions}
                  transactions={posTransactions}
                  onCompleteSale={handleCompleteSale}
                  openBarcodeScanner={() => setIsBarcodeOpen(true)}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'financialAccounting' && (
              <RoleAccessGuard user={auth.user} tab="financialAccounting" onNavigateTab={handleTabChange}>
                <FinancialAccountingConsole
                  tenantId={auth.user?.tenantId || activeClient.id}
                  pharmacyName={activeClient.clientName}
                  currentUserName={auth.user?.fullName}
                  currentUserRole={auth.user?.rankRole}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'payments' && (
              <RoleAccessGuard user={auth.user} tab="payments" onNavigateTab={handleTabChange}>
                <FinancialReconciliationView
                  tenantId={auth.user?.tenantId || activeClient.id}
                  tenantName={activeClient.clientName}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'reports' && (
              <RoleAccessGuard user={auth.user} tab="reports" onNavigateTab={handleTabChange}>
                <PlanEnforcementGuard
                  feature="salesAnalytics"
                  currentTier={activeClient.packageTier}
                  billingStatus={activeClient.billingStatus}
                  tenantId={activeClient.id}
                  tenantName={activeClient.clientName}
                  userName={auth.user?.fullName}
                  onNavigateTab={handleTabChange}
                >
                  <SalesReports
                    transactions={posTransactions}
                    drugs={drugs}
                    prescriptions={prescriptions}
                    customers={customers}
                  />
                </PlanEnforcementGuard>
              </RoleAccessGuard>
            )}

            {activeTab === 'insurance' && (
              <RoleAccessGuard user={auth.user} tab="insurance" onNavigateTab={handleTabChange}>
                <PlanEnforcementGuard
                  feature="insuranceClaims"
                  currentTier={activeClient.packageTier}
                  billingStatus={activeClient.billingStatus}
                  tenantId={activeClient.id}
                  tenantName={activeClient.clientName}
                  userName={auth.user?.fullName}
                  onNavigateTab={handleTabChange}
                >
                  <InsuranceSchemes
                    providers={insuranceProviders}
                    tenantId={auth.user?.tenantId || activeClient.id}
                  />
                </PlanEnforcementGuard>
              </RoleAccessGuard>
            )}

            {activeTab === 'audit' && (
              <RoleAccessGuard user={auth.user} tab="audit" onNavigateTab={handleTabChange}>
                <AuditLogViewer
                  tenantId={auth.user?.tenantId || activeClient.id}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'collaborators' && (
              <RoleAccessGuard user={auth.user} tab="collaborators" onNavigateTab={handleTabChange}>
                <CollaboratorManagement
                  tenantId={auth.user?.tenantId || activeClient.id}
                  tenantName={activeClient.clientName}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'health' && (
              <RoleAccessGuard user={auth.user} tab="health" onNavigateTab={handleTabChange}>
                <SystemHealthDashboard />
              </RoleAccessGuard>
            )}

            {activeTab === 'backupDisasterRecovery' && (
              <RoleAccessGuard user={auth.user} tab="backupDisasterRecovery" onNavigateTab={handleTabChange}>
                <BackupDisasterRecoveryConsole />
              </RoleAccessGuard>
            )}

            {activeTab === 'securityHardening' && (
              <RoleAccessGuard user={auth.user} tab="securityHardening" onNavigateTab={handleTabChange}>
                <SecurityHardeningConsole />
              </RoleAccessGuard>
            )}

            {activeTab === 'dataPrivacy' && (
              <RoleAccessGuard user={auth.user} tab="dataPrivacy" onNavigateTab={handleTabChange}>
                <DataPrivacyConsole />
              </RoleAccessGuard>
            )}

            {activeTab === 'nda' && (
              <NdaRegistryViewer />
            )}

            {activeTab === 'tenancy' && (
              <RoleAccessGuard user={auth.user} tab="tenancy" onNavigateTab={handleTabChange}>
                <MultiTenantDashboard />
              </RoleAccessGuard>
            )}

            {activeTab === 'dispensingRegister' && (
              <RoleAccessGuard user={auth.user} tab="dispensingRegister" onNavigateTab={handleTabChange}>
                <DispensingRegister
                  tenantId={auth.user?.tenantId || activeClient.id}
                  pharmacyName={activeClient.clientName}
                  currentPharmacistName={auth.user?.fullName}
                  currentPharmacistRole={auth.user?.rankRole}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'prescriptionSubstitutions' && (
              <RoleAccessGuard user={auth.user} tab="prescriptionSubstitutions" onNavigateTab={handleTabChange}>
                <PrescriptionSubstitutionConsole
                  tenantId={auth.user?.tenantId || activeClient.id}
                  pharmacyName={activeClient.clientName}
                  currentPharmacistName={auth.user?.fullName}
                  currentPharmacistRole={auth.user?.rankRole}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'pharmacistInterventions' && (
              <RoleAccessGuard user={auth.user} tab="pharmacistInterventions" onNavigateTab={handleTabChange}>
                <PharmacistInterventionConsole
                  tenantId={auth.user?.tenantId || activeClient.id}
                  pharmacyName={activeClient.clientName}
                  currentPharmacistName={auth.user?.fullName}
                  currentPharmacistRole={auth.user?.rankRole}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'adrReporting' && (
              <RoleAccessGuard user={auth.user} tab="adrReporting" onNavigateTab={handleTabChange}>
                <AdrReportingModule
                  tenantId={auth.user?.tenantId || activeClient.id}
                  pharmacyName={activeClient.clientName}
                  currentUser={{
                    name: auth.user?.fullName,
                    role: auth.user?.rankRole,
                    phone: auth.user?.phone,
                  }}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'procureToPay' && (
              <RoleAccessGuard user={auth.user} tab="procureToPay" onNavigateTab={handleTabChange}>
                <StockControlWorkspace onChanged={loadData} />
              </RoleAccessGuard>
            )}

            {activeTab === 'storageAndTransfers' && (
              <RoleAccessGuard user={auth.user} tab="storageAndTransfers" onNavigateTab={handleTabChange}>
                <StockControlWorkspace onChanged={loadData} />
              </RoleAccessGuard>
            )}

            {activeTab === 'invoiceReconciliation' && (
              <RoleAccessGuard user={auth.user} tab="procureToPay" onNavigateTab={handleTabChange}>
                <InvoiceReconciliationConsole
                  tenantId={auth.user?.tenantId || activeClient.id}
                  currentUser={{
                    name: auth.user?.fullName,
                    role: auth.user?.rankRole,
                  }}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'supplierManagement' && (
              <RoleAccessGuard user={auth.user} tab="supplierManagement" onNavigateTab={handleTabChange}>
                <SupplierManagement
                  tenantId={auth.user?.tenantId || activeClient.id}
                  pharmacyName={activeClient.clientName}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminOrdersDelivery' && (
              <RoleAccessGuard user={auth.user} tab="pos" onNavigateTab={handleTabChange}>
                <DeliveryLogisticsModule
                  tenantId={auth.user?.tenantId || activeClient.id}
                  pharmacyName={activeClient.clientName}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'onlineOrders' && (
              <RoleAccessGuard user={auth.user} tab="pos" onNavigateTab={handleTabChange}>
                <PatientOnlineOrdersQueue />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminAdherenceRefill' && (
              <RoleAccessGuard user={auth.user} tab="prescriptions" onNavigateTab={handleTabChange}>
                <AdherenceRefillTracker
                  tenantId={auth.user?.tenantId || activeClient.id}
                  pharmacyName={activeClient.clientName}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminConsultation' && (
              <RoleAccessGuard user={auth.user} tab="prescriptions" onNavigateTab={handleTabChange}>
                <TeleconsultationHub
                  tenantId={auth.user?.tenantId || activeClient.id}
                  pharmacyName={activeClient.clientName}
                  currentPharmacistName={auth.user?.fullName}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminExecutive' && (
              <RoleAccessGuard user={auth.user} tab="adminExecutive" onNavigateTab={handleTabChange}>
                <AdminExecutiveCockpit />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminPolicies' && (
              <RoleAccessGuard user={auth.user} tab="adminPolicies" onNavigateTab={handleTabChange}>
                <AdminPoliciesPanel />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminDelegated' && (
              <RoleAccessGuard user={auth.user} tab="adminDelegated" onNavigateTab={handleTabChange}>
                <AdminControlPlane governanceTab="adminDelegated" onNavigateTab={handleTabChange} />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminInviteCollaborator' && (
              <RoleAccessGuard user={auth.user} tab="adminDelegated" onNavigateTab={handleTabChange}>
                <InviteCollaboratorPage
                  currentSuperAdminName={auth.user?.fullName || 'Dr. Arthur Ssenabulya'}
                  onBack={() => handleTabChange('adminDelegated')}
                  onSuccess={() => handleTabChange('adminDelegated')}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminDualControl' && (
              <RoleAccessGuard user={auth.user} tab="adminDualControl" onNavigateTab={handleTabChange}>
                <AdminDualControl />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminIncidents' && (
              <RoleAccessGuard user={auth.user} tab="adminIncidents" onNavigateTab={handleTabChange}>
                <AdminIncidentResponse />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminMatrix' && (
              <RoleAccessGuard user={auth.user} tab="adminMatrix" onNavigateTab={handleTabChange}>
                <AdminAccessMatrix />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminPharmacistVerification' && (
              <RoleAccessGuard user={auth.user} tab="adminPharmacistVerification" onNavigateTab={handleTabChange}>
                <AdminPharmacistVerification />
              </RoleAccessGuard>
            )}

            {(activeTab === 'adminMedicineCatalogue' || activeTab === 'adminMedicineSafety') && (
              <RoleAccessGuard user={auth.user} tab="adminMedicineCatalogue" onNavigateTab={handleTabChange}>
                <AdminMedicineSafetyCatalogue />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminHealthEducation' && (
              <RoleAccessGuard user={auth.user} tab="adminHealthEducation" onNavigateTab={handleTabChange}>
                <AdminHealthEducationCMS />
              </RoleAccessGuard>
            )}

            {(activeTab === 'adminOCR' || activeTab === 'adminRxVerification') && (
              <RoleAccessGuard user={auth.user} tab="adminOCR" onNavigateTab={handleTabChange}>
                <AdminPrescriptionOCRQueue />
              </RoleAccessGuard>
            )}

            {(activeTab === 'ownerDashboard' || activeTab === 'ownerSales' || activeTab === 'ownerStock' || activeTab === 'ownerReports') && (
              <RoleAccessGuard user={auth.user} tab="ownerDashboard" onNavigateTab={handleTabChange}>
                <PharmacyOwnerDashboard onNavigateTab={handleTabChange} />
              </RoleAccessGuard>
            )}

            {activeTab === 'pharmacyServices' && (
              <RoleAccessGuard user={auth.user} tab="pharmacyServices" onNavigateTab={handleTabChange}>
                <PharmacyServiceCatalogueConsole />
              </RoleAccessGuard>
            )}

            {activeTab === 'customerSupport' && (
              <RoleAccessGuard user={auth.user} tab="customerSupport" onNavigateTab={handleTabChange}>
                <CustomerSupportDeskConsole
                  currentStaffName={auth.user?.fullName || 'Sarah Namubiru'}
                  currentStaffRole={auth.user?.rankRole || 'Customer Support & Billing Agent'}
                />
              </RoleAccessGuard>
            )}

            {activeTab === 'adminNotifications' && (
              <RoleAccessGuard user={auth.user} tab="adminNotifications" onNavigateTab={handleTabChange}>
                <NotificationCenterConsole
                  tenantId={auth.user?.tenantId || activeClient.id}
                  onNavigateTab={handleTabChange}
                />
              </RoleAccessGuard>
            )}

            {(activeTab === 'adminPackages' ||
              activeTab === 'adminControlPlane' ||
              activeTab === 'adminQuantumWorkbench' ||
              activeTab === 'adminPharmacyRegistry' ||
              activeTab === 'adminCapacity' ||
              activeTab === 'adminMessagingHub' ||
              activeTab === 'adminRevenueLedger' ||
              activeTab === 'adminUsers' ||
              activeTab === 'adminBilling' ||
              activeTab === 'adminRegister' ||
              activeTab === 'adminFeedback') && (
              <RoleAccessGuard user={auth.user} tab={activeTab} onNavigateTab={handleTabChange}>
                <AdminPackages
                  activeClient={activeClient}
                  setActiveClient={setActiveClient}
                  subTab={activeTab}
                  onNavigateTab={handleTabChange}
                />
              </RoleAccessGuard>
            )}
          </div>
        )}
      </main>
      </div>

      {/* Clinical Footer */}
      <footer className="bg-white dark:bg-[#0D1A2A] text-slate-600 dark:text-slate-400 py-6 px-4 border-t border-slate-200 dark:border-slate-700 text-center text-xs space-y-1.5 shadow-xs">
        <p className="text-slate-900 dark:text-slate-100 font-extrabold tracking-wide">
          ZENITHRX – CLINICAL PHARMACY MANAGEMENT SYSTEM
        </p>
        <p className="text-slate-600 dark:text-slate-400">
          WhatsApp: <span className="text-emerald-700 dark:text-emerald-400 font-bold">+256-755091826</span> | Call:{' '}
          <span className="text-blue-700 dark:text-blue-400 font-bold">0200 913 555</span> | Email:{' '}
          <span className="text-slate-800 dark:text-slate-300 font-medium">quantumnetworks@gmail.com</span>
        </p>
        <p className="text-slate-500 dark:text-slate-500 text-[11px] pt-0.5">
          Official Web: www.quantumnetworks.com • Powered by Gemini AI Clinical Engine
          {auth.user && (
            <span className="ml-2 text-slate-500 dark:text-slate-400 font-medium">
              | {auth.user.fullName} ({auth.user.rankRole})
              {!auth.isConfigured && <span className="text-amber-600 dark:text-amber-400 ml-1 font-semibold">[Demo Mode]</span>}
            </span>
          )}
        </p>
      </footer>

      {/* Modals */}
      {isR2ArchiveOpen && (
        <ExportArchiveModal
          tenantId={auth.user?.tenantId || activeClient.id}
          tenantName={activeClient.clientName}
          onClose={() => setIsR2ArchiveOpen(false)}
        />
      )}

      <BarcodeScannerModal
        drugs={drugs}
        isOpen={isBarcodeOpen}
        onClose={() => setIsBarcodeOpen(false)}
        onScanResult={(_drug) => {
          setActiveTab('pos');
          setShowPromoFlyer(false);
        }}
      />

      <AICounselingModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        drugs={drugs}
      />

      <PharmacyFeedbackModal
        isOpen={isFeedbackModalOpen || activeTab === 'feedback'}
        onClose={() => {
          setIsFeedbackModalOpen(false);
          if (activeTab === 'feedback') {
            setActiveTab('overview');
          }
        }}
        activeClient={activeClient}
        onActivatePlan={(tier) => {
          const updatedClient = applyPackageTierToClient(activeClient, tier);
          setActiveClient(updatedClient);
        }}
      />
    </div>
  );
}
