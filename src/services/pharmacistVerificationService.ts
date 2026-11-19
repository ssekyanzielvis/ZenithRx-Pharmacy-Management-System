import {supabase} from '../lib/supabase';
import {requireTenant} from './durableOperations';
export async function getCurrentClinicalAuthorization(){
 const tenant=await requireTenant();
 const {data,error}=await supabase!.from('clinical_authorizations').select('*').eq('tenant_id',tenant).maybeSingle();
 if(error)throw new Error(error.message);
 return data as {license_reference:string;status:string;expires_on:string}|null;
}
// Credentials are provisioned only after documented human verification through the restricted operator procedure.
