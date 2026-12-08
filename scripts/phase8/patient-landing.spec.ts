import {test,expect} from './browser-test';
import AxeBuilder from '@axe-core/playwright';
for(const width of [390,768,1440])test(`patient welcome entry paths and accessibility at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.route('**/api/**',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Synthetic unavailable catalogue'})}));
 await page.goto('/patient.html',{waitUntil:'commit',timeout:60000});
 await expect(page.getByRole('heading',{level:1})).toHaveText('Less searching.More peace of mind.');
 await expect(page.getByRole('button',{name:'Orders',exact:true})).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 const scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(scan.violations).toEqual([]);
 await page.screenshot({path:`.data/phase8/patient-welcome-${width}.png`,fullPage:true});
 await page.getByRole('button',{name:'Sign in',exact:true}).click();
 await expect(page.getByLabel('Phone number or email',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Back to patient home'}).click();
 await page.getByRole('button',{name:'Create an account',exact:true}).click();
 await expect(page.getByLabel('Full name',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Back to patient home'}).click();
 await page.getByRole('button',{name:'Find a medicine',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Find medicines near you',exact:true})).toBeVisible();
 await expect(page.getByText('Synthetic unavailable catalogue',{exact:true})).toBeVisible();
});

test('public patient medicine browsing ignores a saved staff session',async({page})=>{
 const staffClaims={sub:'staff-fixture',role:'staff',v:2,exp:Math.floor(Date.now()/1000)+3600,iat:Math.floor(Date.now()/1000),jti:'staff-fixture'};
 const staffToken=Buffer.from(JSON.stringify(staffClaims)).toString('base64url')+'.synthetic-signature';
 const requests:string[]=[];
 await page.addInitScript(token=>{localStorage.setItem('zenithrx__auth_token',token);localStorage.setItem('zenithrx__auth_role','staff');},staffToken);
 await page.route('**/api/**',async route=>{
  const path=new URL(route.request().url()).pathname;requests.push(path);
  if(path==='/api/auth/me')return route.fulfill({contentType:'application/json',body:JSON.stringify({success:true,claims:staffClaims})});
  if(path==='/api/medicines/pharmacies')return route.fulfill({contentType:'application/json',body:JSON.stringify({success:true,data:[]})});
  if(path==='/api/medicines')return route.fulfill({contentType:'application/json',body:JSON.stringify({success:true,data:[]})});
  return route.fulfill({status:403,contentType:'application/json',body:JSON.stringify({error:'Your role is not permitted to perform this action'})});
 });
 await page.goto('/patient.html',{waitUntil:'commit',timeout:60000});
 await expect(page.getByRole('heading',{name:'Less searching. More peace of mind.'})).toBeVisible({timeout:20000});
 await expect(page.getByRole('alert')).toHaveCount(0);
 await page.getByRole('button',{name:'Find a medicine',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Find medicines near you',exact:true})).toBeVisible();
 expect(requests).toContain('/api/medicines');
 expect(requests).toContain('/api/medicines/pharmacies');
 expect(requests).not.toContain('/api/auth/patient/profile');
});

test('patient app offers the browser install prompt when available',async({page})=>{
 await page.goto('/patient.html',{waitUntil:'commit',timeout:60000});
 await expect(page.getByRole('button',{name:'Create an account',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Install app'})).toHaveCount(0);
 await page.evaluate(()=>{
  const promptEvent=new Event('beforeinstallprompt',{cancelable:true});
  Object.defineProperties(promptEvent,{
   prompt:{value:async()=>{(window as any).__installPromptShown=true;}},
   userChoice:{value:Promise.resolve({outcome:'accepted',platform:'web'})},
  });
  window.dispatchEvent(promptEvent);
 });
 await page.getByRole('button',{name:'Install app'}).click();
 expect(await page.evaluate(()=>Boolean((window as any).__installPromptShown))).toBe(true);
});

test('patient app explains Home Screen installation on iOS',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'userAgent',{configurable:true,value:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'}));
 await page.goto('/patient.html',{waitUntil:'commit',timeout:60000});
 await page.getByRole('button',{name:'Add to Home Screen'}).click();
 await expect(page.getByRole('dialog',{name:'Add ZenithRx to your Home Screen'})).toBeVisible();
 await expect(page.getByText('Tap Share in your browser toolbar.')).toBeVisible();
});
