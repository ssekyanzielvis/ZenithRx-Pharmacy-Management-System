export function validateEnvironment(env:Record<string,string|undefined>){
 const failures:string[]=[];
 const required=['AUTH_SECRET','SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','APP_URL','VITE_SUPABASE_URL','VITE_SUPABASE_ANON_KEY'];
 for(const key of required)if(!env[key]||/YOUR_|CHANGE.ME/i.test(env[key]!))failures.push(key+': missing or placeholder');
 if((env.AUTH_SECRET?.length||0)<32)failures.push('AUTH_SECRET: insufficient length');
 for(const key of ['APP_URL','SUPABASE_URL','VITE_SUPABASE_URL']){try{const u=new URL(env[key]||'');if(u.protocol!=='https:'||u.username||u.password)throw Error();}catch{failures.push(key+': HTTPS URL required');}}
 if(env.SUPABASE_URL!==env.VITE_SUPABASE_URL)failures.push('Supabase server/browser projects differ');
 if(env.NODE_ENV!=='production')failures.push('NODE_ENV: production required for staging runtime');
 for(const key of Object.keys(env))if(key.startsWith('VITE_')&&!['VITE_SUPABASE_URL','VITE_SUPABASE_ANON_KEY','VITE_API_PROXY_TARGET'].includes(key))failures.push(key+': unexpected browser-exposed configuration');
 const publicKey=env.VITE_SUPABASE_ANON_KEY||'';
 let role='';try{role=JSON.parse(Buffer.from(publicKey.split('.')[1]||'','base64url').toString()).role;}catch{}
 if(publicKey.startsWith('sb_secret_')||role==='service_role')failures.push('VITE_SUPABASE_ANON_KEY: privileged key forbidden');
 if(env.VITE_SUPABASE_ANON_KEY===env.SUPABASE_SERVICE_ROLE_KEY)failures.push('Public key must not equal service role key');
 for(const key of ['ALLOW_DEMO_LOGIN','VITE_ENABLE_DEMO_LOGIN'])if(env[key]==='true')failures.push(key+': forbidden');
 if(env.ZENITHRX_INVITATION_STORE==='local')failures.push('ZENITHRX_INVITATION_STORE: local authority forbidden outside isolated tests');
 if(env.R2_PUBLIC_URL)failures.push('R2_PUBLIC_URL: private clinical objects must not have public access');
 return failures;
}
