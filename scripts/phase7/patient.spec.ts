import AxeBuilder from '@axe-core/playwright';
import {test,expect} from '../phase8/browser-test';
for(const viewport of [{width:390,height:844},{width:768,height:1024},{width:1440,height:1000}])test(`patient workflow at ${viewport.width}px`,async({page},testInfo)=>{await page.setViewportSize(viewport);
 const patient={id:'fixture-patient',fullName:'Synthetic Patient',phone:'256700000001',email:'fixture@example.invalid',allergies:['Synthetic allergy'],chronicConditions:[],district:'Test',registeredAt:'2026-11-18'};
 const tenant='11111111-1111-4111-8111-111111111111',drug='22222222-2222-4222-8222-222222222222';
 const claims={sub:patient.id,role:'patient',exp:Math.floor(Date.now()/1000)+3600};const token=Buffer.from(JSON.stringify(claims)).toString('base64url')+'.synthetic-signature';
 const orders:any[]=[],prescriptions:any[]=[],requests:any[]=[],aiRequests:any[]=[];let failCheckout=true;
 const notifications=[{id:'notice',title:'Fixture update',message:'Synthetic private notification',read_at:null,created_at:new Date().toISOString()}];
 await page.route('**/api/**',async route=>{const request=route.request(),path=new URL(request.url()).pathname,body=request.postDataJSON();let data:any={success:true};let status=200;
  if(path==='/api/medicines/pharmacies')data.data=[{tenant_id:tenant,accepting_requests:true,service_notice:'Pickup requests available',tenants:{name:'Test pharmacy',contact_phone:'Test contact'}}];
  else if(path==='/api/medicines')data.data=[{id:drug,tenant_id:tenant,brand_name:'Fixture medicine',generic_name:'Synthetic medicine',unit:'tablet',selling_price:100,available_quantity:5,prescription_required:false,pharmacy_name:'Test pharmacy'}];
  else if(path==='/api/auth/patient/register'||path==='/api/auth/patient/login')data={success:true,patient,token};
  else if(path==='/api/auth/me')data={success:true,claims};
  else if(path==='/api/auth/patient/profile')data.patient=patient;
  else if(path==='/api/patient/orders/self')data.data=orders;
  else if(path==='/api/patient/notifications')data.data=notifications;
  else if(path==='/api/patient/notifications/read'){notifications[0].read_at=new Date().toISOString() as any;data.committed=true;}
  else if(path==='/api/patient/prescriptions'&&request.method()==='GET')data.data=prescriptions;
  else if(path==='/api/patient/prescriptions'){prescriptions.push({id:'prescription-fixture',status:'submitted'});data.committed=true;}
  else if(path==='/api/files/upload-url')data={uploadUrl:new URL(request.url()).origin+'/synthetic-upload',fileId:'fixture-file'};
  else if(path==='/api/patient/orders'){requests.push(body);if(failCheckout){failCheckout=false;status=503;data={error:'Commit unknown. Retry this request.'};}else{const order={id:'order',order_number:'ORD-fixture',fulfillment_status:'Processing',payment_status:'Pending',total_amount_ugx:100,patient_order_items:[{id:'line',drug_name:'Fixture medicine',quantity:1}]};orders.push(order);data={committed:true,order};}}
  else if(path==='/api/ai/patient-copilot'){aiRequests.push(body);data.data={reply:'Ask a licensed pharmacist to review your medicine questions.'};}
  await route.fulfill({status,contentType:'application/json',body:JSON.stringify(data)});
 });
 await page.route('**/synthetic-upload',route=>route.fulfill({status:200,body:''}));
 await page.goto('/patient.html',{waitUntil:'commit',timeout:60000});
 await expect(page.getByRole('heading',{name:'Less searching. More peace of mind.'})).toBeVisible();
 await page.getByRole('button',{name:'Find a medicine',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Fixture medicine'})).toBeVisible();await page.screenshot({path:testInfo.outputPath(`patient-catalogue-${viewport.width}.png`),fullPage:true});const scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(scan.violations).toEqual([]);
 await page.goto('/patient?view=Account%3Aregister',{waitUntil:'commit',timeout:60000});
 await page.getByLabel('Full name',{exact:true}).fill(patient.fullName);await page.getByLabel('Phone number',{exact:true}).fill(patient.phone);await page.getByLabel('Email (optional)').fill(patient.email);await page.getByLabel(/^Create password/).fill('SyntheticPassword123');await page.getByRole('button',{name:'Create patient account',exact:true}).click();
 await expect(page.getByRole('heading',{name:/Good (morning|afternoon|evening),/})).toBeVisible();await page.evaluate(()=>{history.pushState({},'',location.pathname+'?view=Medicines');window.dispatchEvent(new PopStateEvent('popstate'));});await page.getByRole('button',{name:/Add to pickup/}).click();await page.evaluate(()=>{history.pushState({},'',location.pathname+'?view=Cart');window.dispatchEvent(new PopStateEvent('popstate'));});
 await page.getByRole('button',{name:'Send pickup request'}).click();await expect(page.getByRole('alert')).toContainText('Commit unknown');await expect(page.getByLabel('Quantity for Fixture medicine')).toHaveValue('1');
 await page.getByRole('button',{name:'Send pickup request'}).click();await expect(page.getByRole('status').filter({hasText:'ORD-fixture'})).toContainText('ORD-fixture');expect(requests).toHaveLength(2);expect(requests[0].operationId).toBe(requests[1].operationId);expect(requests[1].paymentMethod).toBe('CASH_ON_DELIVERY');
 await page.evaluate(()=>{history.pushState({},'',location.pathname+'?view=Orders');window.dispatchEvent(new PopStateEvent('popstate'));});await expect(page.getByText('No payment is confirmed for this request.')).toBeVisible();
 await page.evaluate(()=>{history.pushState({},'',location.pathname+'?view=Notifications');window.dispatchEvent(new PopStateEvent('popstate'));});await page.getByRole('button',{name:'Mark as read'}).click();await expect(page.getByText('Synthetic private notification')).toBeVisible();await expect(page.getByRole('button',{name:'Mark as read'})).toHaveCount(0);
 await page.evaluate(()=>{history.pushState({},'',location.pathname+'?view=Prescriptions');window.dispatchEvent(new PopStateEvent('popstate'));});await page.getByLabel('Receiving pharmacy').selectOption(tenant);await page.getByLabel(/Choose a prescription document/).setInputFiles({name:'synthetic.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.7 synthetic fixture')});await page.getByRole('button',{name:'Submit for pharmacy review'}).click();await expect(page.getByText('Prescription PRESCRIP')).toBeVisible();await expect(page.getByText('Under review')).toBeVisible();
 await page.evaluate(()=>{history.pushState({},'',location.pathname+'?view=AI%20assistance');window.dispatchEvent(new PopStateEvent('popstate'));});await page.getByLabel('Your health question').fill('How can I contact my pharmacist?');await expect(page.getByRole('button',{name:'Send question',exact:true})).toBeDisabled();await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Send question',exact:true}).click();await expect(page.getByText('AI-generated information',{exact:true})).toBeVisible();expect(aiRequests[0].consent).toBe(true);expect(aiRequests[0].patientContext).toBeUndefined();
 const scanPrivate=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(scanPrivate.violations).toEqual([]);await page.screenshot({path:testInfo.outputPath(`patient-private-${viewport.width}.png`),fullPage:true});
 const profileStored=await page.evaluate(()=>localStorage.getItem('zenithrx_patient_session_v2'));expect(profileStored).toBeNull();
 await page.evaluate(()=>{history.pushState({},'',location.pathname+'?view=Account');window.dispatchEvent(new PopStateEvent('popstate'));});await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.getByText('You are signed in as Synthetic Patient.')).toHaveCount(0);await expect(page.getByText('AI-generated information',{exact:true})).toHaveCount(0);
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);expect(overflow).toBe(false);
});
test('unavailable catalogue shows an actionable error without seeded medicine fallback',async({page},testInfo)=>{await page.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Medicine availability unavailable. Try again later.'})}));await page.goto('/patient.html',{waitUntil:'commit',timeout:60000});await expect(page.getByRole('alert')).toContainText('unavailable');await expect(page.getByRole('button',{name:/Add to pickup/})).toHaveCount(0);});

test('unavailable proxy response is actionable rather than a JSON parser error',async({page},testInfo)=>{await page.route('**/api/**',r=>r.fulfill({status:502,contentType:'text/html',body:'<h1>Unavailable</h1>'}));await page.goto('/patient.html',{waitUntil:'commit',timeout:60000});await expect(page.getByRole('alert')).toContainText('Service unavailable');await expect(page.getByRole('alert')).not.toContainText('JSON');});
