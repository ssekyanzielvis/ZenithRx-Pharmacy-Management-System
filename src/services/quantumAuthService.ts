/**
 * quantumAuthService.ts — Quantum Networks Ltd System Engineering Authorization Service
 * Governs Super Administrator access strictly for Quantum Networks technical personnel.
 */

import { AuthUser } from '../hooks/useAuth';
import { logSecurityAudit } from './auditLogger';
import { clearAuthToken, getAuthRole, postJson, setAuthToken, validateAuthSession } from './authSession';

const STORAGE_KEY_QUANTUM_AUTH = 'zenithrx_quantum_engineer_session';

export interface QuantumEngineerProfile {
  employeeId: string;
  fullName: string;
  company: 'QUANTUM NETWORKS LTD';
  role: 'Principal Systems Architect & Lead Software Engineer';
  clearanceLevel: 'LEVEL_5_ROOT_ADMIN';
  email: string;
  phone: string;
  technicalSpecialization: string;
  verifiedAt?: string;
}

export const QUANTUM_NETWORKS_LEAD_ENGINEER: QuantumEngineerProfile = {
  employeeId: 'QN-ENG-8801',
  fullName: 'Dr. Arthur Ssenabulya (Lead Systems Architect)',
  company: 'QUANTUM NETWORKS LTD',
  role: 'Principal Systems Architect & Lead Software Engineer',
  clearanceLevel: 'LEVEL_5_ROOT_ADMIN',
  email: 'arthur.ssenabulya@quantumnetworks.ug',
  phone: '+256 755 091826',
  technicalSpecialization: 'Distributed Multi-Tenant Pharmacy Architecture & Full-Stack Systems Engineering',
};

// Legacy keys no longer authenticate. The existing Supabase account is authoritative.
export const isQuantumEngineerAuthenticated=()=>getAuthRole()==='quantum_admin';
export const verifyQuantumEngineerAccess=async(_accessKey:string,_employeeId?:string)=>{
  const claims=await validateAuthSession();
  return claims?.role==='quantum_admin'?{success:true,message:'Verified administrator session.'}:{success:false,message:'Sign in with your verified administrator account. Engineering keys are retired.'};
};
export const terminateQuantumEngineerSession=()=>{void postJson('/api/auth/logout',{});clearAuthToken();};
