import {test,expect} from './browser-test';
test('10,000 medicine catalogue bounds DOM work and preserves search reachability',async({page},info)=>{
 const started=Date.now();let requests=0;page.on('request',r=>{if(r.url().includes('/api/'))requests++});
 await page.goto('/scripts/phase7/workspace.html?screen=pos&large=1');
 const cards=page.getByRole('button',{name:/^Add Synthetic medicine .* to basket$/});
 await expect(cards).toHaveCount(40);
 const readyMs=Date.now()-started;
 await page.getByRole('button',{name:'Next medicines',exact:true}).click();
 await expect(page.getByRole('button',{name:'Add Synthetic medicine 40 to basket',exact:true})).toBeVisible();
 const search=page.getByRole('textbox',{name:/Search brand, generic/i});
 const searchStarted=Date.now();await search.fill('SCAN9999');
 await expect(cards).toHaveCount(1);
 await expect(page.getByRole('button',{name:'Add Synthetic medicine 9999 to basket',exact:true})).toBeVisible();
 const searchMs=Date.now()-searchStarted;
 const before=requests;
 for(const value of ['SCAN100','SCAN200','SCAN9999']){await search.fill(value);await expect(cards).not.toHaveCount(0);}
 expect(requests-before).toBe(0);
 await info.attach('catalogue-measurements',{body:JSON.stringify({records:10000,maxRendered:40,readyMs,searchMs,searchApiRequests:requests-before}),contentType:'application/json'});
 console.log('CATALOGUE_PERFORMANCE',JSON.stringify({records:10000,maxRendered:40,readyMs,searchMs,searchApiRequests:requests-before}));
});
