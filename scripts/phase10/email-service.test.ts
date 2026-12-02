import assert from 'node:assert/strict';
import { normalizeEmailError, readEmailConfig, renderInvitationEmail } from '../../emailService';

const missing=readEmailConfig({});
assert.equal(missing.config,undefined);
assert.equal(missing.diagnostics.status,'NOT_CONFIGURED');

const incomplete=readEmailConfig({SMTP_HOST:'smtp.test',SMTP_USER:'user'});
assert.equal(incomplete.config,undefined);
assert.equal(incomplete.diagnostics.status,'CONFIGURATION_INCOMPLETE');

const configured=readEmailConfig({SMTP_HOST:'smtp.test',SMTP_PORT:'465',SMTP_USER:'user@test.invalid',SMTP_PASS:'secret',SMTP_SECURE:'true',EMAIL_FROM_NAME:'ZenithRx',EMAIL_FROM_ADDRESS:'no-reply@test.invalid',APP_PUBLIC_URL:'https://staging.test.invalid'});
assert.equal(configured.config?.secure,true);
assert.equal(configured.config?.password,'secret');
assert.equal(configured.diagnostics.configured,true);

assert.equal(normalizeEmailError({code:'EAUTH',responseCode:535}).status,'AUTHENTICATION_FAILED');
assert.equal(normalizeEmailError({code:'ETIMEDOUT'}).status,'CONNECTION_FAILED');
assert.equal(normalizeEmailError({code:'ETIMEDOUT'}).retryable,true);
assert.equal(normalizeEmailError({code:'EENVELOPE'}).status,'PROVIDER_UNAVAILABLE');

const rendered=renderInvitationEmail({to:'invitee@test.invalid',recipientName:'A <B>',role:'Domain Admin',domainScope:'CLINICAL_OVERSIGHT',tenantScope:'Selected tenants',invitedBy:'Verified Admin',expiresAt:'2027-01-01T00:00:00.000Z',invitationUrl:'https://staging.test.invalid/#accept-invite?token=synthetic',idempotencyKey:'synthetic'});
assert.match(rendered.html,/A &lt;B&gt;/);
assert.doesNotMatch(rendered.html,/secret|password=/i);
assert.match(rendered.text,/never email you a password/i);
assert.match(rendered.subject,/ZenithRx invitation/);

console.log('Email configuration, error normalization and invitation template tests passed.');
