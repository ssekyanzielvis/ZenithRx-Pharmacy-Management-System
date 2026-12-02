import {generateAIContent,getAIProviderConfig,isAIConfigured} from '../../aiProvider';

if(!isAIConfigured())throw new Error('AI provider is not configured.');
const config=getAIProviderConfig();
const response=await generateAIContent({capability:'chat',contents:'Return exactly the word READY.'});
if(typeof response.text!=='string'||!response.text.trim())throw new Error('AI provider returned no text.');
console.log(JSON.stringify({event:'ai_live_smoke_passed',model:config.chatModel,responseReceived:true}));
