import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'.',testMatch:'patient-browser.spec.ts',timeout:60000,workers:1,reporter:'list',outputDir:'../../.data/phase6/browser',use:{baseURL:'http://127.0.0.1:5178',channel:'chrome',headless:true,viewport:{width:390,height:844},trace:'retain-on-failure'}});
