import {test as base,expect} from '@playwright/test';
// Fixtures never contact external fonts, hosted patient systems or providers.
export const test=base.extend<{isolateNetwork:void}>({
 isolateNetwork:[async({context,baseURL},use)=>{
  const origin=new URL(baseURL!).origin;
  await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   return url.origin===origin?route.continue():route.abort('blockedbyclient');
  });
  await use();
 },{auto:true}],
});
export {expect};
