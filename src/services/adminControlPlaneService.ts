import { supabase } from '../lib/supabase';
/**
 * adminControlPlaneService.ts — ZenithRx Enterprise Superuser & Governance Control Plane
 * Clean Architecture: Application & Governance Service Layer
 * Complies directly with technical.md §11.17 (Admin System, Delegated Collaborators & Superuser Control)
 */

import { logAuditEvent } from '../repositories/auditRepository';

export interface GlobalSystemPolicies {
  // Inventory & FEFO Pricing Policy
  defaultMarkupPercent: number;
  fefoMarkdown30DaysDiscount: number; // e.g. 25% discount for < 30 days
  fefoMarkdown60DaysDiscount: number; // e.g. 15% discount for < 60 days
  autoQuarantineExpiredStock: boolean;
  quarantineHoldingArea: string;

  // Clinical & Dispensing Overrides
  emergencyDispensingOverrideEnabled: boolean;
  ndaControlledDrugsSchedule1Lock: boolean;
  requireDualPharmacistSignoffForOpiates: boolean;
  maxDailyDispenseQuotaUnits: number;

  // POS & Taxes Policy
  vatRatePercent: number; // 18% in Uganda
  cashierMaxDiscountPercent: number; // e.g. 5%
  enforceCashDrawerVarianceLock: boolean;
  receiptHeaderBranding: string;
  receiptFooterComplianceText: string;

  // AI Safety & Clinical Decision Support
  aiClinicalAssistantEnabled: boolean;
  aiDrugInteractionStrictness: 'CRITICAL_ONLY' | 'MODERATE_AND_CRITICAL' | 'ALL_INTERACTIONS';
  aiHallucinationFilterEnabled: boolean;
  aiPatientPromptRedaction: boolean;

  // Insurance & Payer Tariffs
  defaultCopayRatioPercent: number;
  autoBatchClaimsSubmission: boolean;
  maxClaimDiscrepancyToleranceUgx: number;
}

export interface DualControlApprovalRequest {
  id: string;
  actionType: 
    | 'TENANT_SUSPENSION'
    | 'GLOBAL_PRICE_OVERRIDE'
    | 'DISPENSING_QUOTA_OVERRIDE'
    | 'COLLABORATOR_ELEVATION'
    | 'DATA_PURGE_REQUEST';
  targetTenantId?: string;
  targetTenantName?: string;
  targetEntityId: string;
  requestedBy: string;
  requestedByRole: string;
  requestDetails: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  riskLevel: 'HIGH' | 'CRITICAL';
}

export interface DelegatedCollaborator {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'Super Admin' | 'Admin Collaborator' | 'Domain Admin';
  domainScope?: 'FINANCE' | 'INVENTORY' | 'CLINICAL_OVERSIGHT' | 'SECURITY_COMPLIANCE' | 'FULL_PLATFORM';
  assignedTenants: string[]; // 'ALL' or specific client IDs
  grantedBy: string;
  grantedAt: string;
  expiresAt: string; // ISO string for time-bound access
  status: 'INVITATION_PENDING' | 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  sessionTokenStatus: 'VALID' | 'PENDING_INVITE' | 'FORCE_REVOKED';
  invitationToken?: string;
  invitationSentAt?: string;
  invitationAcceptedAt?: string;
  passwordSet?: boolean;
  password?: string;
  emailDeliveryStatus?: 'SENT' | 'FAILED' | 'PENDING_SMTP';
  emailDeliveryMessage?: string;
  emailDeliveredAt?: string;
  engineerId?: string;
  engineeringMasterKey?: string;
  quantumCredentialsGeneratedAt?: string;
  quantumCredentialsDeliveredAt?: string;
  permissions: {
    tenantOnboarding: boolean;
    tierManagement: boolean;
    policyConfiguration: boolean;
    dispensingOverrides: boolean;
    posSettings: boolean;
    aiSafetyControls: boolean;
    collaboratorManagement: boolean;
    complianceExport: boolean;
  };
}

export interface SecurityIncident {
  id: string;
  title: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  affectedTenantId?: string;
  affectedTenantName?: string;
  detectedAt: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED';
  summary: string;
  mitigationSteps: string;
}

const DEFAULT_GLOBAL_POLICIES: GlobalSystemPolicies = {
  defaultMarkupPercent: 33.3,
  fefoMarkdown30DaysDiscount: 30,
  fefoMarkdown60DaysDiscount: 15,
  autoQuarantineExpiredStock: true,
  quarantineHoldingArea: 'Quarantine Vault Alpha-1',

  emergencyDispensingOverrideEnabled: true,
  ndaControlledDrugsSchedule1Lock: true,
  requireDualPharmacistSignoffForOpiates: true,
  maxDailyDispenseQuotaUnits: 1500,

  vatRatePercent: 18,
  cashierMaxDiscountPercent: 7.5,
  enforceCashDrawerVarianceLock: true,
  receiptHeaderBranding: 'ZENITHRX ENTERPRISE PHARMACY MANAGEMENT SYSTEM',
  receiptFooterComplianceText: 'Licensed by National Drug Authority (NDA) Uganda • All sales recorded in immutable ledger.',

  aiClinicalAssistantEnabled: true,
  aiDrugInteractionStrictness: 'MODERATE_AND_CRITICAL',
  aiHallucinationFilterEnabled: true,
  aiPatientPromptRedaction: true,

  defaultCopayRatioPercent: 20,
  autoBatchClaimsSubmission: true,
  maxClaimDiscrepancyToleranceUgx: 500,
};

let currentGlobalPolicies: GlobalSystemPolicies = { ...DEFAULT_GLOBAL_POLICIES };

export interface CollaboratorEmailContent {
  recipientName: string;
  recipientEmail: string;
  role: string;
  domainScope: string;
  invitedBy: string;
  sentAt: string;
  expiresAt: string;
  subject: string;
  accessRightsDescription: string[];
  controlsBreakdown: { category: string; description: string; granted: boolean }[];
  acceptanceLink: string;
  acceptanceToken: string;
}

export function getCollaboratorAcceptanceUrl(token: string): string {
  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    return `${origin}${pathname}#accept-invite?token=${token}`;
  }
  return `http://localhost:3000/#accept-invite?token=${token}`;
}

export function generateCollaboratorEmailContent(collab: DelegatedCollaborator): CollaboratorEmailContent {
  const token = collab.invitationToken || '';
  const acceptanceLink = getCollaboratorAcceptanceUrl(token);

  const controlsBreakdown: { category: string; description: string; granted: boolean }[] = [
    {
      category: 'Clinical Prescriptions & Dispensing Overrides',
      description: 'Authorize emergency overrides, dual-signoff opiate authorizations, and Schedule 1/2 NDA narcotic verification.',
      granted: !!collab.permissions.dispensingOverrides,
    },
    {
      category: 'Global Safety Policies & FEFO Pricing Engine',
      description: 'Configure standard markup multipliers, FEFO near-expiry markdown schedules, and NDA quarantine holding areas.',
      granted: !!collab.permissions.policyConfiguration,
    },
    {
      category: 'AI Clinical Safety & Prompt De-identification',
      description: 'Manage Gemini Clinical Co-Pilot strictness, BNF formulary hallucination filters, and patient PII prompt stripping.',
      granted: !!collab.permissions.aiSafetyControls,
    },
    {
      category: 'Pharmacy Tenant Onboarding & Provisioning',
      description: 'Register licensed retail pharmacies, review NDA premise certifications, and provision branch databases.',
      granted: !!collab.permissions.tenantOnboarding,
    },
    {
      category: 'SaaS Tier Subscriptions & Payer Tariffs',
      description: 'Set monthly billing tiers, copay ratio baselines, and insurance provider claim submission rules.',
      granted: !!collab.permissions.tierManagement,
    },
    {
      category: 'POS Registers & Cashier Governance',
      description: 'Enforce cashier max discount limits, cash drawer variance lockouts, and NDA compliance receipt footers.',
      granted: !!collab.permissions.posSettings,
    },
    {
      category: 'Delegated Collaborator Management',
      description: 'Issue invitations, review 4-eyes dual control queues, and revoke administrative privileges.',
      granted: !!collab.permissions.collaboratorManagement,
    },
    {
      category: 'NDA Regulatory & Compliance Audit Exports',
      description: 'Export immutable tamper-evident logs, pharmacy dispensing registers, and cloud backup archives.',
      granted: !!collab.permissions.complianceExport,
    },
  ];

  const accessRightsDescription = controlsBreakdown
    .filter((c) => c.granted)
    .map((c) => `[AUTHORIZED] ${c.category}: ${c.description}`);

  return {
    recipientName: collab.fullName,
    recipientEmail: collab.email,
    role: collab.role,
    domainScope: collab.domainScope || 'FULL_PLATFORM',
    invitedBy: collab.grantedBy,
    sentAt: collab.invitationSentAt || new Date().toISOString(),
    expiresAt: collab.expiresAt,
    subject: `[ZenithRx Enterprise] Official Appointment: Delegated ${collab.role} (${collab.domainScope})`,
    accessRightsDescription,
    controlsBreakdown,
    acceptanceLink,
    acceptanceToken: token,
  };
}

const INITIAL_DUAL_APPROVALS: DualControlApprovalRequest[] = [
  {
    id: 'DUAL-REQ-2026-001',
    actionType: 'GLOBAL_PRICE_OVERRIDE',
    targetTenantId: 'ALL',
    targetTenantName: 'All Network Pharmacies',
    targetEntityId: 'PRICE-CAT-ANTIBIOTICS',
    requestedBy: 'Pharm. Evelyn Nabatanzi',
    requestedByRole: 'Domain Admin (Clinical)',
    requestDetails: 'Apply 12% national cost index adjustment on Amoxicillin 500mg batches due to supplier freight tariff.',
    status: 'PENDING_APPROVAL',
    createdAt: '2026-08-05T08:45:00Z',
    riskLevel: 'HIGH',
  },
  {
    id: 'DUAL-REQ-2026-002',
    actionType: 'DISPENSING_QUOTA_OVERRIDE',
    targetTenantId: 'CLIENT-002',
    targetTenantName: 'Kampala Central Pharmacy',
    targetEntityId: 'RX-OPIATE-EMERGENCY',
    requestedBy: 'Pharm. Moses Musoke',
    requestedByRole: 'Supervising Pharmacist',
    requestDetails: 'Emergency post-surgical Morphine 10mg dispensing authorization exceeding standard 50-unit threshold.',
    status: 'PENDING_APPROVAL',
    createdAt: '2026-08-05T11:20:00Z',
    riskLevel: 'CRITICAL',
  },
];

let dualApprovalsList = [...INITIAL_DUAL_APPROVALS];

const INITIAL_SECURITY_INCIDENTS: SecurityIncident[] = [
  {
    id: 'INC-2026-0801',
    title: 'Multiple Failed PIN Attempts on Cash Drawer',
    severity: 'MEDIUM',
    affectedTenantId: 'CLIENT-002',
    affectedTenantName: 'Kampala Central Pharmacy',
    detectedAt: '2026-08-04T18:22:00Z',
    status: 'RESOLVED',
    summary: 'POS register #2 locked after 4 consecutive failed supervisor overrides.',
    mitigationSteps: 'Register unlocked by Supervising Pharmacist Moses Musoke after identity verification.',
  },
  {
    id: 'INC-2026-0802',
    title: 'Anomalous Export Volume Flagged by Cloudflare R2',
    severity: 'LOW',
    affectedTenantId: 'CLIENT-001',
    affectedTenantName: 'Mulago Care Pharmacy',
    detectedAt: '2026-08-05T07:14:00Z',
    status: 'RESOLVED',
    summary: 'Routine monthly full database backup triggered archive export.',
    mitigationSteps: 'Verified legitimate Super Admin scheduled compliance backup job.',
  },
];

let securityIncidentsList = [...INITIAL_SECURITY_INCIDENTS];

// ─── Service Methods ──────────────────────────────────────────────────────────

/** Fetch Global System Policies */
export async function getGlobalSystemPolicies(): Promise<GlobalSystemPolicies> {
  return { ...currentGlobalPolicies };
}

/** Update Global System Policies with Audit Log */
export async function updateGlobalSystemPolicies(
  newPolicies: Partial<GlobalSystemPolicies>,
  actorName: string
): Promise<{ success: boolean; policies: GlobalSystemPolicies }> {
  currentGlobalPolicies = { ...currentGlobalPolicies, ...newPolicies };

  await logAuditEvent({
    tenantId: 'PLATFORM_SUPER_ADMIN',
    performedBy: actorName,
    performedByName: actorName,
    userRole: 'Super Admin',
    action: 'POLICY_UPDATE' as any,
    entityType: 'GlobalGovernanceControlPlane',
    entityId: 'GLOBAL-POLICIES',
    severity: 'WARNING',
    notes: `Global system policies modified by Super Admin ${actorName}. Updated: ${Object.keys(newPolicies).join(', ')}.`,
  });

  return { success: true, policies: currentGlobalPolicies };
}

/** Get Delegated Collaborators */

async function collaboratorApi(path: string, body?: unknown) {
  const response = await fetch('/api/collaborators'+path, {method:body===undefined?'GET':'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
  const data=await response.json();
  if(!response.ok || !data.success) throw new Error(data.error || 'Account management unavailable');
  return data;
}
function collaboratorDto(c:any):DelegatedCollaborator {
  return {...c, phone:'',assignedTenants:c.tenantId?[c.tenantId]:['ALL'],grantedBy:'Verified administrator',grantedAt:'',sessionTokenStatus:c.status==='ACTIVE'?'VALID':'PENDING_INVITE',permissions:{tenantOnboarding:false,tierManagement:false,policyConfiguration:false,dispensingOverrides:false,posSettings:false,aiSafetyControls:false,collaboratorManagement:false,complianceExport:false}};
}
export async function getDelegatedCollaborators():Promise<DelegatedCollaborator[]> {
  return (await collaboratorApi('')).collaborators.map(collaboratorDto);
}
export async function dispatchCollaboratorEmailApi(collab:DelegatedCollaborator,_content:CollaboratorEmailContent):Promise<{success:boolean;delivered:boolean;deliveryMethod?:string;message?:string;error?:string;mailtoLink?:string}> {
  try {await collaboratorApi('/send-invite-email',{id:collab.id,token:collab.invitationToken});return {success:true,delivered:true};}
  catch(e) {return {success:false,delivered:false,error:e instanceof Error?e.message:'Email not sent'};}
}
export async function createDelegatedCollaborator(params:Omit<DelegatedCollaborator,'id'|'grantedAt'|'status'|'sessionTokenStatus'|'invitationToken'|'invitationSentAt'|'invitationAcceptedAt'|'passwordSet'>,_grantedBy:string) {
  if(params.role!=='Super Admin') throw new Error('Scoped platform roles require administrator review; no broader access was granted.');
  const data=await collaboratorApi('/invitations',{email:params.email,fullName:params.fullName,rankRole:params.role,expiresAt:params.expiresAt});
  const collaborator={...collaboratorDto(data.collaborator),invitationToken:data.invitationToken};
  const emailContent=generateCollaboratorEmailContent(collaborator);
  const emailDelivery=await dispatchCollaboratorEmailApi(collaborator,emailContent);
  return {success:true,collaborator,invitationLink:data.invitationLink,emailContent,emailDelivery};
}
export async function getCollaboratorByInviteToken(token:string):Promise<DelegatedCollaborator|null> {
  if(!token) return null;
  try {return collaboratorDto((await collaboratorApi('/invite/'+encodeURIComponent(token))).collaborator);} catch {return null;}
}
export function generateQuantumEngineerCredentials(_c:DelegatedCollaborator):{engineerId:string;engineeringMasterKey:string;algorithm:string;entropyBits:number} {throw new Error('Master keys retired. Use verified account authentication.');}
export async function dispatchQuantumCredentialsEmailApi(_c:DelegatedCollaborator):Promise<{success:boolean;delivered:boolean;deliveryMethod:string;mailtoLink?:string;message?:string}> {return {success:false,delivered:false,deliveryMethod:'RETIRED',message:'Master keys retired. Use verified account authentication.'};}
export async function acceptCollaboratorInvitation(token:string,password:string):Promise<{success:boolean;message:string;collaborator?:DelegatedCollaborator;mailtoLink?:string}> {
  try {
    const invite=await getCollaboratorByInviteToken(token);
    if(!invite || !supabase) throw new Error('Valid invitation and configured identity provider required.');
    const {data,error}=await supabase.auth.signInWithPassword({email:invite.email,password});
    if(error || !data.session) throw new Error('Sign in with your existing verified account. New users must register and verify their email first.');
    const accepted=await collaboratorApi('/accept',{token,accessToken:data.session.access_token});
    return {success:true,message:'Invitation accepted. Sign in to load your verified access.',collaborator:collaboratorDto(accepted.collaborator)};
  } catch(e) {return {success:false,message:e instanceof Error?e.message:'Invitation not accepted'};}
}
export async function resendCollaboratorInvite(id:string,_actor:string):Promise<{success:boolean;message:string;collaborator?:DelegatedCollaborator;emailContent?:CollaboratorEmailContent;invitationLink?:string}> {
  try {
    const data=await collaboratorApi('/'+encodeURIComponent(id)+'/resend',{});
    const collaborator={...collaboratorDto(data.collaborator),invitationToken:data.invitationToken};
    const emailContent=generateCollaboratorEmailContent(collaborator);
    const result=await dispatchCollaboratorEmailApi(collaborator,emailContent);
    return {success:true,message:result.delivered?'Invitation sent.':'Invitation rotated; email not sent. Share the link securely.',collaborator,emailContent,invitationLink:data.invitationLink};
  } catch(e) {return {success:false,message:e instanceof Error?e.message:'Invitation not resent'};}
}
export async function revokeCollaboratorAccess(id:string,_actor:string,_reason:string):Promise<{success:boolean;message:string}> {
  try {await collaboratorApi('/'+encodeURIComponent(id)+'/revoke',{});return {success:true,message:'Access revoked.'};}
  catch(e) {return {success:false,message:e instanceof Error?e.message:'Revocation failed'};}
}

export async function getDualControlApprovals(): Promise<DualControlApprovalRequest[]> {
  return [...dualApprovalsList];
}

/** Process Dual-Control Approval Decision (4-Eyes Principle) */
export async function processDualControlDecision(params: {
  requestId: string;
  decision: 'APPROVED' | 'REJECTED';
  approverName: string;
  rejectionReason?: string;
}): Promise<{ success: boolean; message: string }> {
  const req = dualApprovalsList.find((r) => r.id === params.requestId);
  if (!req) return { success: false, message: 'Approval request not found' };

  if (req.requestedBy === params.approverName) {
    return {
      success: false,
      message: 'Dual-control violation: Requester cannot approve their own high-risk request (4-Eyes Principle §11.17).',
    };
  }

  req.status = params.decision;
  req.approvedBy = params.approverName;
  req.approvedAt = new Date().toISOString();
  if (params.decision === 'REJECTED') {
    req.rejectionReason = params.rejectionReason || 'Declined by Super Admin';
  }

  await logAuditEvent({
    tenantId: req.targetTenantId || 'PLATFORM_SUPER_ADMIN',
    performedBy: params.approverName,
    performedByName: params.approverName,
    userRole: 'Super Admin',
    action: 'DUAL_CONTROL_DECISION' as any,
    entityType: 'DualControlGovernance',
    entityId: req.id,
    severity: params.decision === 'APPROVED' ? 'WARNING' : 'INFO',
    notes: `Dual-control action ${req.actionType} (${req.id}) was ${params.decision} by ${params.approverName}. Details: ${req.requestDetails}`,
  });

  return { success: true, message: `Dual-control request ${req.id} has been ${params.decision}.` };
}

/** Get Security Incidents */
export async function getSecurityIncidents(): Promise<SecurityIncident[]> {
  return [...securityIncidentsList];
}
