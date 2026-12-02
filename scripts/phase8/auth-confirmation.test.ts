import assert from 'node:assert/strict';
import {requiresEmailConfirmation} from '../../src/lib/authErrors';

assert.equal(requiresEmailConfirmation({code:'email_not_confirmed',message:'Email not confirmed'}),true);
assert.equal(requiresEmailConfirmation({message:'Email address not confirmed'}),true);
assert.equal(requiresEmailConfirmation({code:'invalid_credentials',message:'Invalid login credentials'}),false);
assert.equal(requiresEmailConfirmation(null),false);

console.log('PASS unverified identities are distinguished from invalid credentials');
