import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import {test,expect} from './browser-test';

const evidenceDir=resolve(process.cwd(),'docs/audit/patient-platform-checkpoint2');

async function installPatientFixture(page:any){
  const patient={
    id:'fixture-patient',fullName:'Abigail NakyanzI',phone:'256700000001',
    email:'fixture@example.invalid',district:'Kampala',allergies:['Synthetic allergy'],
    chronicConditions:[],registeredAt:'2026-11-18T08:00:00.000Z',
  };
  const claims={sub:patient.id,role:'patient',exp:Math.floor(Date.now()/1000)+3600};
  const token=Buffer.from(JSON.stringify(claims)).toString('base64url')+'.synthetic-signature';
  await page.addInitScript(({sessionToken}:any)=>{
    localStorage.setItem('zenithrx__auth_token',sessionToken);
    localStorage.setItem('zenithrx__auth_role','patient');
  },{sessionToken:token});
  await page.route('**/api/**',async(route:any)=>{
    const request=route.request();
    const pathname=new URL(request.url()).pathname;
    let data:any={success:true};
    if(pathname==='/api/auth/me')data={success:true,claims};
    else if(pathname==='/api/auth/patient/profile')data={success:true,patient};
    else if(pathname==='/api/patient/orders/self')data={data:[{id:'order-1',order_number:'ZR-10482',fulfillment_status:'Verified',payment_status:'Pending',total_amount_ugx:24500,patient_order_items:[]}]};
    else if(pathname==='/api/patient/prescriptions')data={data:[{id:'rx-1',status:'submitted',created_at:'2026-11-29T08:00:00.000Z'}]};
    else if(pathname==='/api/patient/notifications')data={data:[{id:'notice-1',title:'Pharmacy update',message:'Your request is being reviewed.',read_at:null,created_at:'2026-11-29T09:00:00.000Z'}]};
    else if(pathname==='/api/medicines/pharmacies'||pathname==='/api/medicines')data={data:[]};
    await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(data)});
  });
}

for(const viewport of [{width:390,height:844,label:'mobile'},{width:1440,height:1000,label:'desktop'}]){
  test(`authenticated patient home shell is responsive and accessible on ${viewport.label}`,async({page})=>{
    mkdirSync(evidenceDir,{recursive:true});
    await page.setViewportSize(viewport);
    await installPatientFixture(page);
    await page.goto('/patient?view=Home');
    await expect(page.getByRole('heading',{name:/Good (morning|afternoon|evening),/})).toBeVisible();
    await expect(page.getByText('Abigail',{exact:true})).toBeVisible();
    await expect(page.getByRole('heading',{name:'Quick actions'})).toBeVisible();
    await expect(page.getByRole('heading',{name:'My health summary'})).toBeVisible();
    await expect(page.getByText('ZR-10482')).toBeVisible();
    await expect(page.getByText('Prescription submission')).toBeVisible();
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
    expect(overflow).toBe(false);
    const scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    expect(scan.violations).toEqual([]);
    await page.screenshot({path:resolve(evidenceDir,`patient-home-${viewport.width}.png`),fullPage:true});
    if(viewport.width<600){
      await expect(page.getByRole('navigation',{name:'Primary mobile navigation'})).toBeVisible();
      await page.getByRole('button',{name:'More',exact:true}).click();
      await expect(page.getByRole('dialog',{name:'Patient navigation'})).toBeVisible();
      await page.getByRole('button',{name:'Close navigation'}).click();
    }else{
      await expect(page.getByRole('complementary',{name:'Patient navigation'})).toBeVisible();
      await expect(page.getByRole('search').first()).toBeVisible();
    }
  });
}

