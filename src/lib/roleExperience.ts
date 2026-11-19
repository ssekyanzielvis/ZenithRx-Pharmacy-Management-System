import type {AuthUser} from '../hooks/useAuth';
import type {ModuleTab} from '../types';
import {canUserAccessTab} from './rolePermissions';
const priorities:Record<string,ModuleTab[]>={
 'Pharmacy Owner':['ownerDashboard','pos','inventory','reports','collaborators'],
 'Supervising Pharmacist':['prescriptions','onlineOrders','dispensingRegister','inventory'],
 'Assistant Pharmacist':['prescriptions','pos','inventory'],
 'Intern Pharmacist':['prescriptions','inventory'],
 'Pharmacy Technician':['inventory','prescriptions','pos'],
 'POS Cashier / Dispenser':['pos','onlineOrders','inventory'],
 'Store & Inventory Manager':['inventory','batchManagement','procureToPay','stockReconciliation','storageAndTransfers'],
 'Finance & Claims Officer':['financialAccounting','invoiceReconciliation','reports','insurance'],
};
/** Presentation only: existing verified grants remain the authorization boundary. */
export function priorityTabs(user?:AuthUser|null):ModuleTab[]{const tabs:ModuleTab[]=user?.isSuperAdmin?['adminControlPlane','adminPharmacyRegistry','adminIncidents','adminPharmacistVerification']:priorities[user?.rankRole||'']||['overview'];return tabs.filter(tab=>canUserAccessTab(user,tab).allowed);}
export const taskLabels:Partial<Record<ModuleTab,string>>={ownerDashboard:'Business overview',pos:'Start checkout',prescriptions:'Review prescriptions',onlineOrders:'Patient requests',inventory:'Find medicines',batchManagement:'Receive and manage batches',procureToPay:'Manage procurement',stockReconciliation:'Count and reconcile stock',storageAndTransfers:'Transfer stock',financialAccounting:'Review accounts',invoiceReconciliation:'Match invoices',reports:'View reports',insurance:'Insurance claims',collaborators:'Manage staff',dispensingRegister:'Dispensing register',adminControlPlane:'Platform overview',adminPharmacyRegistry:'Pharmacy registry',adminIncidents:'Security incidents',adminPharmacistVerification:'Review clinical credentials'};
