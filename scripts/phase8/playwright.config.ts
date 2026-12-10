import {fileURLToPath} from 'node:url';
import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'..', testMatch:['**/phase7/*.spec.ts','**/phase8/*.spec.ts'],
  timeout:90000, workers:1, retries:0, forbidOnly:!!process.env.CI,
  outputDir:'../../.data/phase8/browser',
  reporter:[['list'],['junit',{outputFile:fileURLToPath(new URL('../../.data/phase8/browser.xml',import.meta.url))}],['html',{outputFolder:fileURLToPath(new URL('../../.data/phase8/html/',import.meta.url)),open:'never'}]],
  use:{baseURL:'http://127.0.0.1:5188',channel:process.env.CI?undefined:'chrome',headless:true,serviceWorkers:'block',trace:'retain-on-failure',screenshot:'only-on-failure'},
  webServer:{command:'node node_modules/vite/bin/vite.js --config vite.config.ts --host 127.0.0.1 --port 5188 --strictPort',cwd:'../..',url:'http://127.0.0.1:5188/scripts/phase7/workspace.html',reuseExistingServer:true,timeout:180000},
  globalSetup:'./browser-setup.ts',
});
