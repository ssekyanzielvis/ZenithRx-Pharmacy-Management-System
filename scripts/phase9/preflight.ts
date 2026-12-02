import 'dotenv/config';import {validateEnvironment} from './environment';
const failures=validateEnvironment(process.env);
// Only names and validation reasons; never print configuration values.
console.log(JSON.stringify({check:'deployment_environment',passed:failures.length===0,failures},null,2));
process.exitCode=failures.length?1:0;
