/**
 * collaboratorService.ts — Delegated Collaborator Management & Role-Based Access Control
 * Clean Architecture: Service Layer
 * Complies directly with technical.md §11.22.3 (Admin and Collaborator Role Matrix)
 */

import { logAuditEvent } from '../repositories/auditRepository';

export type SystemRole =
  | 'Super Admin'
  | 'Admin Collaborator'
  | 'Tenant Admin'
  | 'Supervisor / Pharmacist'
  | 'Inventory Manager'
  | 'Cashier / Dispenser'
  | 'Finance Officer'
  | 'External Auditor (NDA)';

export interface RoleMatrixEntry {
  role: SystemRole;
  tenantScope: string;
  userMgmt: 'Full' | 'Configurable' | 'Limited' | 'No';
  inventory: 'Full' | 'Configurable' | 'Read-only' | 'Limited' | 'No';
  prescriptions: 'Full' | 'Configurable' | 'Limited' | 'No';
  pos: 'Full' | 'Configurable' | 'Limited' | 'No';
  payments: 'Full' | 'Configurable' | 'Limited' | 'No';
  claims: 'Full' | 'Configurable' | 'Limited' | 'No';
  reports: 'Full' | 'Configurable' | 'Limited' | 'No';
  csvExport: 'Full' | 'Configurable' | 'Tenant only' | 'Limited' | 'No';
  collaboratorGrants: 'Full' | 'Limited' | 'No';
  systemSettings: 'Full' | 'Limited' | 'No';
}

/**
 * Exact specification from technical.md §11.22.3
 */
export const TECHNICAL_MD_11_22_3_ROLE_MATRIX: RoleMatrixEntry[] = [
  {
    role: 'Super Admin',
    tenantScope: 'All tenants',
    userMgmt: 'Full',
    inventory: 'Full',
    prescriptions: 'Full',
    pos: 'Full',
    payments: 'Full',
    claims: 'Full',
    reports: 'Full',
    csvExport: 'Full',
    collaboratorGrants: 'Full',
    systemSettings: 'Full',
  },
  {
    role: 'Admin Collaborator',
    tenantScope: 'Assigned scope',
    userMgmt: 'Configurable',
    inventory: 'Configurable',
    prescriptions: 'Configurable',
    pos: 'Configurable',
    payments: 'Configurable',
    claims: 'Configurable',
    reports: 'Configurable',
    csvExport: 'Configurable',
    collaboratorGrants: 'Limited',
    systemSettings: 'Limited',
  },
  {
    role: 'Tenant Admin',
    tenantScope: 'Own tenant',
    userMgmt: 'Full',
    inventory: 'Full',
    prescriptions: 'Full',
    pos: 'Full',
    payments: 'Full',
    claims: 'Full',
    reports: 'Full',
    csvExport: 'Tenant only',
    collaboratorGrants: 'No',
    systemSettings: 'No',
  },
  {
    role: 'Supervisor / Pharmacist',
    tenantScope: 'Own tenant',
    userMgmt: 'No',
    inventory: 'Full',
    prescriptions: 'Full',
    pos: 'Full',
    payments: 'Limited',
    claims: 'Limited',
    reports: 'Limited',
    csvExport: 'Tenant only',
    collaboratorGrants: 'No',
    systemSettings: 'No',
  },
  {
    role: 'Inventory Manager',
    tenantScope: 'Own tenant',
    userMgmt: 'No',
    inventory: 'Full',
    prescriptions: 'No',
    pos: 'No',
    payments: 'No',
    claims: 'No',
    reports: 'Limited',
    csvExport: 'Tenant only',
    collaboratorGrants: 'No',
    systemSettings: 'No',
  },
  {
    role: 'Cashier / Dispenser',
    tenantScope: 'Own tenant',
    userMgmt: 'No',
    inventory: 'Read-only',
    prescriptions: 'Limited',
    pos: 'Full',
    payments: 'Limited',
    claims: 'No',
    reports: 'No',
    csvExport: 'No',
    collaboratorGrants: 'No',
    systemSettings: 'No',
  },
  {
    role: 'Finance Officer',
    tenantScope: 'Own tenant',
    userMgmt: 'No',
    inventory: 'No',
    prescriptions: 'No',
    pos: 'Limited',
    payments: 'Full',
    claims: 'Full',
    reports: 'Full',
    csvExport: 'Tenant only',
    collaboratorGrants: 'No',
    systemSettings: 'No',
  },
];

export interface Collaborator {
  id: string;
  tenantId: string;
  tenantScope?: string;
  fullName: string;
  email: string;
  phone: string;
  role: SystemRole;
  psuRegistrationNo?: string;
  ndaLicenseNo?: string;
  status: 'Active' | 'Invited' | 'Suspended';
  expiresAt?: string; // Time-bound access rule (§11.22.3)
  lastActive: string;
  permissions: {
    canDispense: boolean;
    canOverrideStock: boolean;
    canQuarantine: boolean;
    canManagePricing: boolean;
    canViewFinancials: boolean;
    canInviteUsers: boolean;
    canExportData: boolean;
  };
}


const rankMap:Partial<Record<SystemRole,string>>={'Super Admin':'Super Admin','Tenant Admin':'Pharmacy Owner','Supervisor / Pharmacist':'Supervising Pharmacist','Inventory Manager':'Store & Inventory Manager','Cashier / Dispenser':'POS Cashier / Dispenser','Finance Officer':'Finance & Claims Officer','External Auditor (NDA)':'External Auditor (NDA)'};
async function api(path:string,body?:unknown) {
 const r=await fetch('/api/collaborators'+path,{method:body===undefined?'GET':'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 const d=await r.json();if(!r.ok || !d.success) throw new Error(d.error || 'Account management failed');return d;
}
function map(c:any):Collaborator {return {...c,phone:'',role:Object.entries(rankMap).find(([,rank])=>rank===c.rankRole)?.[0] as SystemRole,status:c.status==='ACTIVE'?'Active':c.status==='INVITATION_PENDING'?'Invited':'Suspended',lastActive:'Unavailable',permissions:{canDispense:false,canOverrideStock:false,canQuarantine:false,canManagePricing:false,canViewFinancials:false,canInviteUsers:false,canExportData:false}};}
export async function getCollaborators(tenantId?:string):Promise<Collaborator[]> {const list=(await api('')).collaborators.map(map);return !tenantId || tenantId==='all'?list:list.filter((c:Collaborator)=>c.tenantId===tenantId);}
export async function inviteCollaborator(data:Omit<Collaborator,'id'|'status'|'lastActive'>,_actor?:string):Promise<Collaborator> {
 const rankRole=rankMap[data.role];if(!rankRole) throw new Error('This role requires administrator review.');
 const d=await api('/invitations',{email:data.email,fullName:data.fullName,tenantId:data.tenantId,rankRole,expiresAt:data.expiresAt});
 await api('/send-invite-email',{id:d.collaborator.id,token:d.invitationToken});
 return map(d.collaborator);
}
export async function updateCollaboratorStatus(id:string,status:Collaborator['status'],_actor?:string):Promise<void> {
 if(status!=='Suspended') throw new Error('Activation requires a new verified invitation.');
 await api('/'+encodeURIComponent(id)+'/revoke',{});
}
