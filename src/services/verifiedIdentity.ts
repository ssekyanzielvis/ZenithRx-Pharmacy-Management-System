/** Provider errors and absent sessions never establish a verified email identity. */
export async function verifyEmailIdentity(auth: {verifyOtp: (input:any)=>Promise<any>} | null, email:string, token:string) {
  if(!auth || !/^\d{6}$/.test(token.trim())) return null;
  try {
    const {data,error}=await auth.verifyOtp({email:email.trim(),token:token.trim(),type:'signup'});
    if(error || !data?.session?.access_token || !data.user?.email_confirmed_at || data.user.email?.toLowerCase()!==email.trim().toLowerCase()) return null;
    return data.session;
  } catch { return null; }
}
