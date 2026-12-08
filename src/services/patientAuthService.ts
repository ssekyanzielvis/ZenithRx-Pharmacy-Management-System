/**
 * patientAuthService.ts — Patient Identity, Authentication & Profile Management
 * Clean Architecture: Application / Patient Domain Layer
 *
 * Accounts, password hashing and sessions live on the SERVER. The locally stored
 * profile is display-only; access is granted solely by the signed API token.
 */
import { apiUrl, clearAuthToken, getAuthRole, getAuthToken, postJson, setAuthToken, validateAuthSession } from './authSession';

export interface PatientProfile {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  nin?: string;
  district: string;
  address?: string;
  dateOfBirth?: string;
  gender?: 'Female' | 'Male' | 'Other';
  allergies: string[];
  chronicConditions: string[];
  registeredAt: string;
  avatarUrl?: string;
}

const PATIENT_SESSION_STORAGE_KEY = 'zenithrx_patient_session_v2';
if(typeof localStorage!=='undefined')localStorage.removeItem(PATIENT_SESSION_STORAGE_KEY);

// ─── Demo Patients (quick-select list; sign-in itself is validated by the server) ──
export const DEMO_PATIENTS:PatientProfile[]=[];
let currentPatient:PatientProfile|null=null;

// ─── Patient Auth Service (server-backed) ─────────────────────────────────────

type AuthChangeCallback = (patient: PatientProfile | null) => void;
const authListeners: Set<AuthChangeCallback> = new Set();

type AuthResult = { success: boolean; error?: string; patient?: PatientProfile };

async function startSession(data: { token: string; patient: PatientProfile }): Promise<AuthResult> {
  setAuthToken(data.token, 'patient');
  if (!(await validateAuthSession())) return {success:false,error:'Session could not be verified'};
  currentPatient=data.patient;localStorage.removeItem(PATIENT_SESSION_STORAGE_KEY);
  authListeners.forEach((cb) => cb(data.patient));
  return { success: true, patient: data.patient };
}

async function callAuth(
  url: string,
  body: unknown,
  fallbackError: string
): Promise<AuthResult> {
  try {
    const { ok, status, data, contentType } = await postJson(url, body);
    if (ok && data?.token && data?.patient) return await startSession(data);
    if (data?.error) return { success: false, error: data.error };
    if (status === 0) return {success:false,error:'Cannot reach the patient API. Configure the API server URL and try again.'};
    if (!contentType.includes('application/json')) return {success:false,error:'The patient API returned a web page instead of JSON. Configure VITE_API_BASE to point to the Express API, then rebuild the patient app.'};

    return { success: false, error: fallbackError };
  } catch {

    return { success: false, error: 'Cannot reach the ZenithRx server. Check your connection and try again.' };
  }
}

export const patientAuthService = {
  /**
   * The signed-in patient, or null. Requires a valid, unexpired server token —
   * a hand-edited session profile alone is not enough.
   */
  getCurrentPatient(): PatientProfile | null {
    if (!getAuthToken() || getAuthRole() !== 'patient') return null;
    return currentPatient;
  },

  /** Sign in with phone or email and password. */
  login(identifier: string, password: string): Promise<AuthResult> {
    return callAuth('/api/auth/patient/login',{identifier,password},'Invalid phone/email or password.');
  },
  loginAsDemo(_patientId:string):Promise<AuthResult> {return Promise.resolve({success:false,error:'Demo authentication is disabled'});},

  /** Register a new patient account with a password and medical baseline. */
  register(data: {
    fullName: string;
    phone: string;
    email: string;
    password: string;
    district: string;
    address?: string;
    nin?: string;
    gender?: 'Female' | 'Male' | 'Other';
    dateOfBirth?: string;
    allergies?: string[];
    chronicConditions?: string[];
  }): Promise<AuthResult> {
    if (!data.fullName || !data.phone) {
      return Promise.resolve({ success: false, error: 'Full legal name and phone number are required.' });
    }
    return callAuth(
      '/api/auth/patient/register',
      data,
      'Registration failed. Please verify your details.'
    );
  },

  /** Update the active patient's profile (saved on the server, mirrored locally). */
  async refreshProfile():Promise<PatientProfile|null>{
    const token=getAuthToken();if(!token){currentPatient=null;return null;}
    const response=await fetch(apiUrl('/api/auth/patient/profile'),{cache:'no-store'});const data=await response.json();if(getAuthToken()!==token)return null;if(!response.ok){currentPatient=null;if(response.status===401)clearAuthToken();throw new Error(data.error||'Profile unavailable');}currentPatient=data.patient;return currentPatient;
  },
  async updateProfile(updates:Partial<PatientProfile>):Promise<PatientProfile>{
    const token=getAuthToken();
    const response=await fetch(apiUrl('/api/auth/patient/profile'),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(updates)});const data=await response.json();if(getAuthToken()!==token)throw new Error('Account changed while saving. Sign in again.');if(!response.ok)throw new Error(data.error||'Profile update not confirmed');currentPatient=data.patient;authListeners.forEach(cb=>cb(currentPatient));return currentPatient!;
  },

  /** Log out the active patient. */
  async logout():Promise<void>{
    const result=await postJson('/api/auth/logout',{});
    currentPatient=null;clearAuthToken();localStorage.removeItem(PATIENT_SESSION_STORAGE_KEY);authListeners.forEach(cb=>cb(null));
    if(!result.ok)throw new Error('Signed out on this device, but server revocation was not confirmed. Contact support if this account may be compromised.');
  },

  /** Subscribe to authentication state changes. */
  subscribe(callback: AuthChangeCallback): () => void {
    authListeners.add(callback);
    const changed=()=>callback(this.getCurrentPatient());
    window.addEventListener('zenithrx:auth-change',changed);
    return () => {
      authListeners.delete(callback);
      window.removeEventListener('zenithrx:auth-change',changed);
    };
  },

  /** Demo patients shown for quick selection (development only). */
  getDemoPatients(): PatientProfile[] {
    return [];
  },
};
