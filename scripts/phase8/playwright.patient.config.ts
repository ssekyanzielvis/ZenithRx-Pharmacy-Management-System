import {fileURLToPath} from 'node:url';
import {defineConfig} from '@playwright/test';

export default defineConfig({
 testDir:'..',testMatch:['**/phase8/patient-*.spec.ts'],timeout:420000,workers:1,retries:0,forbidOnly:!!process.env.CI,
 outputDir:'../../.data/phase8/patient-browser',
 reporter:[['list'],['junit',{outputFile:fileURLToPath(new URL('../../.data/phase8/patient-browser.xml',import.meta.url))}]],
 use:{baseURL:'http://127.0.0.1:5188',channel:process.env.CI?undefined:'chrome',headless:true,serviceWorkers:'block',trace:'retain-on-failure',screenshot:'only-on-failure'},
 webServer:{command:'npm run dev:patient -- --host 127.0.0.1 --port 5188 --strictPort --open false',env:{ZENITHRX_QA:'true',VITE_API_PROXY_TARGET:'http://127.0.0.1:9'},url:'http://127.0.0.1:5188/patient.html',reuseExistingServer:false,timeout:180000},
});
