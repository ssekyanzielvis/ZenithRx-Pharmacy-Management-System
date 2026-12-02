import 'dotenv/config';
import {createClient} from '@supabase/supabase-js';
if(process.env.ZENITHRX_INVITATION_STORE==='local')throw new Error('Local collaborator authority is forbidden for staging and production');
if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)throw new Error('Authoritative collaborator database configuration missing');
const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const {error}=await db.from('collaborator_invitations').select('id,revision').limit(0);
if(error)throw new Error(`Collaborator schema preflight failed (${error.code}); apply and verify migration 053 before deployment`);
console.log(JSON.stringify({check:'collaborator_authority_storage',passed:true,table:'collaborator_invitations'}));
