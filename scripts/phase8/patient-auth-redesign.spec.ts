import {test,expect} from './browser-test';
import AxeBuilder from '@axe-core/playwright';

for(const width of [390,1440])test(`patient authentication checkpoint at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.route('**/api/medicines/pharmacies',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[]})}));
 await page.route('**/api/medicines?**',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[]})}));
 await page.goto('/patient?view=Account%3Alogin');
 await expect(page.getByRole('heading',{name:'Sign in to your patient account'})).toBeVisible();
 await expect(page.getByLabel('Phone number or email')).toBeEnabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 let scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(scan.violations).toEqual([]);
 await page.screenshot({path:`docs/audit/patient-auth-evidence/login-${width}.png`,fullPage:true});

 await page.getByRole('button',{name:'Create an account'}).click();
 await expect(page.getByRole('heading',{name:'Your care journey starts here'})).toBeVisible();
 await expect(page.getByLabel('Full name')).toBeVisible();
 scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(scan.violations).toEqual([]);
 await page.screenshot({path:`docs/audit/patient-auth-evidence/register-${width}.png`,fullPage:true});

 await page.getByRole('button',{name:'Return to sign in'}).click();
 await page.getByRole('button',{name:'Forgot your password?'}).click();
 await expect(page.getByRole('heading',{name:'Recover access safely'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Request recovery'})).toBeVisible();
 scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 expect(scan.violations).toEqual([]);
 await page.screenshot({path:`docs/audit/patient-auth-evidence/recovery-${width}.png`,fullPage:true});
});
