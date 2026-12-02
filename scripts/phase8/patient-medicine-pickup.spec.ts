import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import {test,expect} from './browser-test';

const evidenceDir=resolve(process.cwd(),'docs/audit/patient-platform-checkpoint3');

async function fixture(page:any,{failFirst=false}={}){
 const tenant='11111111-1111-4111-8111-111111111111';
 const patient={id:'fixture-patient',fullName:'Abigail NakyanzI',phone:'256700000001',email:'fixture@example.invalid',district:'Kampala',allergies:[],chronicConditions:[],registeredAt:'2026-11-18'};
 const claims={sub:patient.id,role:'patient',exp:Math.floor(Date.now()/1000)+3600};
 const token=Buffer.from(JSON.stringify(claims)).toString('base64url')+'.synthetic-signature';
 const medicines=[
  {id:'22222222-2222-4222-8222-222222222222',tenant_id:tenant,brand_name:'Panadol 500',generic_name:'Paracetamol',unit:'tablet',selling_price:500,available_quantity:20,prescription_required:false,pharmacy_name:'Kampala Care Pharmacy'},
  {id:'33333333-3333-4333-8333-333333333333',tenant_id:tenant,brand_name:'Amoxil 500',generic_name:'Amoxicillin',unit:'capsule',selling_price:1200,available_quantity:8,prescription_required:true,pharmacy_name:'Kampala Care Pharmacy'},
 ];
 const prescriptions=[{id:'44444444-4444-4444-8444-444444444444',patient_id:patient.id,pharmacy_id:tenant,status:'reviewed',created_at:'2026-11-29T08:00:00Z'}];
 const requests:any[]=[];let fail=failFirst;
 await page.addInitScript(({sessionToken}:any)=>{localStorage.setItem('zenithrx__auth_token',sessionToken);localStorage.setItem('zenithrx__auth_role','patient');},{sessionToken:token});
 await page.route('**/api/**',async(route:any)=>{const request=route.request(),url=new URL(request.url()),path=url.pathname;let status=200,data:any={success:true};
  if(path==='/api/auth/me')data={success:true,claims};
  else if(path==='/api/auth/patient/profile')data={success:true,patient};
  else if(path==='/api/medicines/pharmacies')data={data:[{tenant_id:tenant,accepting_requests:true,service_notice:'Pickup requests available',tenants:{name:'Kampala Care Pharmacy',location:'Kampala',contact_phone:'+256 700 000 001'}}]};
  else if(path==='/api/medicines')data={data:medicines.filter(item=>{const q=(url.searchParams.get('q')||'').toLowerCase();return !q||item.brand_name.toLowerCase().includes(q)||item.generic_name.toLowerCase().includes(q);})};
  else if(path==='/api/patient/prescriptions')data={data:prescriptions};
  else if(path==='/api/patient/orders/self')data={data:[]};
  else if(path==='/api/patient/notifications')data={data:[]};
  else if(path==='/api/patient/orders'){requests.push(request.postDataJSON());if(fail){fail=false;status=503;data={error:'Commit status is unknown. Retry safely.'};}else data={committed:true,order:{id:'order-1',order_number:'ORD-10482'}};}
  await route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
 });
 return {requests};
}

for(const viewport of [{width:390,height:844,label:'mobile'},{width:1440,height:1000,label:'desktop'}])test(`medicine catalogue and details at ${viewport.label}`,async({page})=>{
 mkdirSync(evidenceDir,{recursive:true});await page.setViewportSize(viewport);await fixture(page);await page.goto('/patient?view=Medicines',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:'Find medicines near you'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Panadol 500'})).toBeVisible();
 await page.getByRole('button',{name:/View details/}).first().click();
 await expect(page.getByRole('heading',{name:'Panadol 500'})).toBeVisible();
 await expect(page.getByText('It does not provide dosage, diagnosis, suitability, or permission')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth)).toBe(false);
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
 await page.getByRole('button',{name:'Back to medicine results'}).click();
 await page.screenshot({path:resolve(evidenceDir,`medicines-${viewport.width}.png`),fullPage:true});
});

test('pickup request preserves idempotency and requires reviewed prescription',async({page})=>{
 mkdirSync(evidenceDir,{recursive:true});await page.setViewportSize({width:1440,height:1000});const state=await fixture(page,{failFirst:true});await page.goto('/patient?view=Medicines',{waitUntil:'domcontentloaded'});
 await page.getByRole('article').filter({has:page.getByRole('heading',{name:'Panadol 500'})}).getByRole('button',{name:/Add to pickup/}).click();
 await page.getByRole('article').filter({has:page.getByRole('heading',{name:'Amoxil 500'})}).getByRole('button',{name:/Add to pickup/}).click();
 await page.getByRole('button',{name:/Pickup list/}).first().click();await expect(page.getByRole('heading',{name:'Review your pickup list'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Send pickup request'})).toBeDisabled();
 await page.getByLabel('Reviewed prescription').selectOption('44444444-4444-4444-8444-444444444444');
 await expect(page.getByRole('button',{name:'Send pickup request'})).toBeEnabled();
 await page.getByRole('button',{name:'Increase Panadol 500 quantity'}).click();
 await page.getByRole('button',{name:'Send pickup request'}).click();await expect(page.getByRole('alert')).toContainText('Commit status is unknown');
 await expect(page.getByText('Panadol 500',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Send pickup request'}).click();
 await expect(page.getByText(/Request ORD-10482 was recorded/)).toBeVisible();
 expect(state.requests).toHaveLength(2);expect(state.requests[0].operationId).toBe(state.requests[1].operationId);expect(state.requests[1].paymentMethod).toBe('CASH_ON_DELIVERY');expect(state.requests[1].submissionId).toBe('44444444-4444-4444-8444-444444444444');
 await page.screenshot({path:resolve(evidenceDir,'pickup-confirmed-1440.png'),fullPage:true});
});
