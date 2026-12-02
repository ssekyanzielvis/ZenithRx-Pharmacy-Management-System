import {chromium,type FullConfig} from '@playwright/test';
// HTML readiness does not mean Vite has compiled the large pharmacy module graph.
// Account for that once as a bounded setup step, not as retries of failing tests.
export default async function setup(config:FullConfig){
 const use=config.projects[0].use;
 const browser=await chromium.launch({channel:use.channel});
 const started=Date.now();
 try{
  const context=await browser.newContext({serviceWorkers:'block'});
  const origin=new URL(use.baseURL!).origin;
  await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  const page=await context.newPage();
  await page.goto(origin+'/scripts/phase7/workspace.html?screen=dashboard',{waitUntil:'domcontentloaded',timeout:180000});
  await page.getByRole('region',{name:'Your priority tasks'}).waitFor({timeout:180000});
  console.log(`QA module setup completed in ${Date.now()-started} ms`);
 }finally{await browser.close();}
}
