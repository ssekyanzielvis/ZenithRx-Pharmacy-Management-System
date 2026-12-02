import { verifyEmailIdentity } from '../services/verifiedIdentity';
/**
 * useAuth.ts — ZenithRx Authentication & Multi-Tenant Organization Management
 * Supports Certified Pharmacy Entity registration, Supabase Auth with Email Verification OTP,
 * Owner highest-privilege access control, and staff delegated roles.
 * Clean Architecture: Application Layer
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { AUTH_CHANGE_EVENT, clearAuthToken, getAuthRole, getAuthToken, postJson, setAuthToken, validateAuthSession } from '../services/authSession';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { SubscriptionStatus, BillingCycle, UserRoleRank, TierName } from '../types';
import { getDefaultRightsForRole } from '../lib/rolePermissions';
import { requiresEmailConfirmation } from '../lib/authErrors';
import { restoreProviderSession } from '../services/authCallback';
import {
  pharmacyRegistrationService,
  CertifiedPharmacyEntity,
  PharmacyRegistrationInput,
  PharmacyApprovalStatus,
  getStoredCertifiedPharmacies,
} from '../services/pharmacyRegistrationService';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  rankRole: string;
  tenantId: string;
  tenantName: string;
  ndaLicenseNo?: string;
  psuRegNo?: string;
  isOwner: boolean;
  isSuperAdmin: boolean;
  isPlatformAdmin?: boolean;
  domainScope?: string;
  adminPermissions?: string[];
  isEmailVerified: boolean;
  pharmacyApprovalStatus: PharmacyApprovalStatus;
  accessRights: {
    canAccessPOS: boolean;
    canManageInventory: boolean;
    canProcessPrescriptions: boolean;
    canApproveReorders: boolean;
    canViewReports: boolean;
    canSubmitInsurance: boolean;
    canUseAiAssistant: boolean;
    canManageStaffAccounts: boolean;
  };
  subscriptionStatus: SubscriptionStatus;
  billingCycle: BillingCycle | null;
  selectedTier: TierName | string | null;
}

export interface UseAuthReturn {
  session: Session | null;
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
  pendingEmailVerification: string | null;
  setPendingEmailVerification: (email: string | null) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string, phone: string) => Promise<void>;
  registerCertifiedPharmacy: (
    data: PharmacyRegistrationInput,
    password: string
  ) => Promise<{ needsEmailVerification: boolean; email: string; pharmacy: CertifiedPharmacyEntity }>;
  verifyEmailOtp: (email: string, token: string) => Promise<boolean>;
  resendVerificationEmail: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  sendMagicLink: (email: string) => Promise<void>;
  activateSubscription: (
    tier: string,
    cycle: BillingCycle,
    paymentMeta?: { method?: string; ref?: string; amount?: number }
  ) => void;
  loginAsAdminDemo?: () => void;
  switchRoleDemo: (role: UserRoleRank | 'Super Admin') => void;
  clearError: () => void;
}

export const DEMO_LOGIN_ENABLED = false;

const getAuthConfirmationUrl = (): string => {
  if (typeof window === 'undefined') return '/auth/confirm';
  return new URL('/auth/confirm', window.location.origin).toString();
};

export function useAuth(): UseAuthReturn {
  const [session,setSession]=useState<Session|null>(null);
  const [user,setUser]=useState<AuthUser|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [pendingEmailVerification,setPendingEmailVerification]=useState<string|null>(null);
  const generation=useRef(0);
  const establish=useCallback(async(s:Session|null)=>{
    const current=++generation.current;
    setSession(s); setUser(null);
    if(!s?.access_token) { clearAuthToken(); setLoading(false); return; }
    const result=await postJson('/api/auth/staff/exchange',{accessToken:s.access_token});
    if(current!==generation.current) return;
    if(!result.ok || !result.data?.token) { clearAuthToken(); setLoading(false); throw new Error(result.data?.error || 'Account access is unavailable'); }
    setAuthToken(result.data.token,result.data.role);
    const claims=await validateAuthSession();
    if(current!==generation.current) return;
    if(!claims) { setLoading(false); throw new Error('Session verification failed'); }
    // Profile fields from the server are authoritative for privileges. DB fields below are display/billing only.
    let profile:any={};
    let pharmacy:any={};
    if(supabase) { const result=await supabase.from('users').select('*').eq('id',claims.sub).maybeSingle(); profile=result.data || {}; }
    if(supabase && claims.tenantId) {const result=await (supabase as any).from('certified_pharmacies').select('pharmacy_name,approval_status').eq('id',claims.tenantId).maybeSingle();pharmacy=result.data || {};}
    if(current!==generation.current) return;
    setUser({...result.data.profile,phone:profile.phone || '',tenantName:pharmacy.pharmacy_name || profile.tenant_name || 'Pharmacy',pharmacyApprovalStatus:pharmacy.approval_status || 'Pending Admin Verification',accessRights:getDefaultRightsForRole(result.data.profile.rankRole),subscriptionStatus:profile.subscription_status || 'none',billingCycle:profile.billing_cycle || null,selectedTier:profile.selected_tier || null});
    setLoading(false);
  },[]);
  useEffect(()=>{
    let active=true;
    let initialized=false;
    const restore=(s:Session|null)=>{ if(active) void establish(s).catch(e=>{if(active){setError(e.message);setLoading(false);}}); };
    if(!supabase) {setLoading(false);return;}
    void restoreProviderSession(supabase,window.location.href).then(s=>{
      if(!active)return;
      initialized=true;
      if(s?.user.email_confirmed_at)setPendingEmailVerification(null);
      // Remove credentials from the address bar only after provider verification.
      if(s && window.location.pathname==='/auth/confirm')window.history.replaceState(window.history.state,'','/auth/confirm');
      restore(s);
    }).catch(()=>{
      if(!active)return;
      initialized=true;
      setError('The identity service could not complete the email callback. Sign in with your email and password to check your verification and account access.');
      setLoading(false);
    });
    // Defer SDK work outside the auth callback to avoid locking the Supabase session mutex.
    const {data}=supabase.auth.onAuthStateChange((_event,s)=>{if(initialized)setTimeout(()=>restore(s),0);});
    const timer=setInterval(()=>{void supabase!.auth.getSession().then(({data})=>restore(data.session));},5*60*1000);
    const changed=()=>{if(!getAuthToken())setUser(null);};
    window.addEventListener(AUTH_CHANGE_EVENT,changed);
    return()=>{active=false;++generation.current;data.subscription.unsubscribe();clearInterval(timer);window.removeEventListener(AUTH_CHANGE_EVENT,changed);};
  },[establish]);
  const signIn=useCallback(async(email:string,password:string)=>{
    setError(null);
    try {
      if(!supabase)throw new Error('Identity service is not configured');
      const normalizedEmail=email.trim().toLowerCase();
      const {data,error}=await supabase.auth.signInWithPassword({email:normalizedEmail,password});
      if(requiresEmailConfirmation(error)){
        setPendingEmailVerification(normalizedEmail);
        const resent=await supabase.auth.resend({type:'signup',email:normalizedEmail,options:{emailRedirectTo:getAuthConfirmationUrl()}});
        if(resent.error)setError('Your email still requires verification, but a new message could not be sent. Use Resend Email on the verification page.');
        return;
      }
      if(error || !data.session)throw new Error('Invalid email or password');
      await establish(data.session);
    } catch(e:any) {setError(e.message);throw e;}
  },[establish]);
  const registerCertifiedPharmacy=useCallback(async(data:PharmacyRegistrationInput,password:string)=>{
    if(!supabase)throw new Error('Identity service is not configured');
    const pharmacy=await pharmacyRegistrationService.registerPharmacy(data);
    const {error}=await supabase.auth.signUp({email:data.contactEmail,password,options:{emailRedirectTo:getAuthConfirmationUrl(),data:{full_name:data.supervisingPharmacistName,phone:data.contactPhone,requested_pharmacy_id:pharmacy.id}}});
    if(error)throw error;
    setPendingEmailVerification(data.contactEmail);
    return {needsEmailVerification:true,email:data.contactEmail,pharmacy};
  },[]);
  const signUp=useCallback(async(email:string,password:string,fullName:string,phone:string)=>{
    if(!supabase)throw new Error('Identity service is not configured');
    const {error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:getAuthConfirmationUrl(),data:{full_name:fullName,phone}}});
    if(error)throw error;
    setPendingEmailVerification(email);
  },[]);
  const verifyEmailOtp=useCallback(async(email:string,token:string)=>{
    const verified=await verifyEmailIdentity(supabase?.auth || null,email,token);
    if(!verified){setError('That verification code is invalid, expired, or could not be verified.');return false;}
    setPendingEmailVerification(null);
    try {await establish(verified);}catch(e:any){setError(e.message);}
    return true; // Email verified by provider; access still requires an approved server grant.
  },[establish]);
  const resendVerificationEmail=useCallback(async(email:string)=>{
    if(!supabase)throw new Error('Identity service is not configured');
    const {error}=await supabase.auth.resend({type:'signup',email,options:{emailRedirectTo:getAuthConfirmationUrl()}});if(error)throw error;
  },[]);
  const sendMagicLink=useCallback(async(email:string)=>{
    if(!supabase)throw new Error('Identity service is not configured');
    const {error}=await supabase.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:getAuthConfirmationUrl()}});if(error)throw error;
  },[]);
  const signOut=useCallback(async()=>{
    ++generation.current;
    await postJson('/api/auth/logout',{});
    clearAuthToken();setUser(null);setSession(null);setPendingEmailVerification(null);
    if(supabase)await supabase.auth.signOut();
  },[]);
  return {session,user,loading,error,isConfigured:isSupabaseConfigured,pendingEmailVerification,setPendingEmailVerification,signIn,signUp,registerCertifiedPharmacy,verifyEmailOtp,resendVerificationEmail,signOut,sendMagicLink,activateSubscription:()=>{void supabase?.auth.getSession().then(({data})=>establish(data.session)).catch(e=>setError(e.message));},switchRoleDemo:()=>{},clearError:()=>setError(null)};
}
