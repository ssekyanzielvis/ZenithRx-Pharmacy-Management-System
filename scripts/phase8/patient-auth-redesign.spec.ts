import {test,expect} from './browser-test';
import AxeBuilder from '@axe-core/playwright';

for(const width of [390,1440])test(`patient authentication checkpoint at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.route('**/api/**',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[]})}));
 await page.goto('/patient.html?view=Account%3Alogin',{waitUntil:'commit',timeout:60000});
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

test('patient registration explains when Vercel returns the SPA instead of API JSON',async({page})=>{
	await page.route('**/api/**',route=>{
		const path=new URL(route.request().url()).pathname;
		if(path==='/api/auth/patient/register')return route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Patient app</title>'});
		return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({success:true,data:[]})});
	});
	await page.goto('/patient.html?view=Account%3Aregister',{waitUntil:'commit',timeout:60000});
	await page.getByLabel('Full name').fill('Synthetic Patient');
	await page.getByLabel('Phone number').fill('256700000009');
	await page.getByLabel('Email (optional)').fill('registration-probe@example.invalid');
	await page.getByLabel(/^Create password/).fill('SyntheticPass123');
	await page.getByRole('button',{name:'Create patient account'}).click();
	await expect(page.getByRole('alert')).toContainText('returned a web page instead of JSON');
});
